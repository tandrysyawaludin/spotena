import 'server-only';

import { asc, desc, eq, inArray } from 'drizzle-orm';

import { db } from '@/db';
import { liveBlockPatterns, liveMessages, type LiveBlockPatternRow } from '@/db/schema';
import { badRequest, conflict, tooManyRequests } from '@/server/http';
import { isUniqueViolation } from '@/server/live/pg-errors';
import {
  MAX_BLOCK_PATTERNS,
  MAX_BLOCK_PATTERN_NORM_LEN,
  MAX_BLOCK_PATTERN_RAW_LEN,
  MAX_BLOCK_PER_VIEWER,
  MIN_BLOCK_PATTERN_NORM_LEN,
  matchAnyBlockPattern,
  normalizeForBlock,
} from '@/server/live/moderation';
import type { BlockPattern } from '@/types';

/**
 * The room's block list, ported from Room.applyBlockUpdate /
 * Room.applyBlockContribution. The list lived in the room goroutine's own
 * memory; it is now rows in live_block_patterns keyed by stream.
 *
 * The unique index on (stream_id, normalized) enforces the dedupe rule that
 * the Go loop got for free from being single-threaded.
 */

export interface Contributor {
  userId: string;
  username: string;
  isHost: boolean;
}

type DbOrTx = typeof db | Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Reads back in insertion order. Within one host PUT the new entries are
 * written with monotonically increasing created_at so their submitted order
 * survives; preserved entries keep their original timestamp, which is what
 * the host UI renders as "added at".
 */
async function selectPatterns(streamId: string, tx: DbOrTx = db): Promise<LiveBlockPatternRow[]> {
  return tx
    .select()
    .from(liveBlockPatterns)
    .where(eq(liveBlockPatterns.streamId, streamId))
    .orderBy(asc(liveBlockPatterns.createdAt), asc(liveBlockPatterns.id));
}

function toBlockPattern(row: LiveBlockPatternRow): BlockPattern {
  return {
    pattern: row.pattern,
    by_user_id: row.contributorId ?? '',
    by_username: row.contributorUsername,
    is_host_added: row.isHost,
    added_at: row.createdAt.toISOString(),
  };
}

export async function listBlockPatterns(streamId: string): Promise<BlockPattern[]> {
  return (await selectPatterns(streamId)).map(toBlockPattern);
}

/** The matcher only needs the normalised forms. */
export async function listNormalizedPatterns(streamId: string): Promise<string[]> {
  const rows = await db
    .select({ normalized: liveBlockPatterns.normalized })
    .from(liveBlockPatterns)
    .where(eq(liveBlockPatterns.streamId, streamId));
  return rows.map((r) => r.normalized);
}

/**
 * Mirrors the replay window in messages.ts: Go scrubbed its 50-message history
 * ring, and anything older is unreachable by any client anyway.
 */
const SCRUB_WINDOW = 50;

/**
 * Port of Room.scrubHistoryAgainst. A pattern that just became effective
 * retroactively removes matching messages; Go broadcast chat.remove for each
 * and trimmed its ring, and deleting the rows does both at once, since
 * subscribers receive a Realtime DELETE and a late joiner's replay no longer
 * contains them. Matches regardless of author, as the Go walk did.
 */
async function scrubMessages(
  streamId: string,
  normalized: string[],
  tx: DbOrTx,
): Promise<void> {
  if (normalized.length === 0) return;

  const recent = await tx
    .select({ id: liveMessages.id, text: liveMessages.text })
    .from(liveMessages)
    .where(eq(liveMessages.streamId, streamId))
    .orderBy(desc(liveMessages.id))
    .limit(SCRUB_WINDOW);

  const matched = recent
    .filter((row) => matchAnyBlockPattern(row.text, normalized))
    .map((row) => row.id);

  if (matched.length === 0) return;
  await tx.delete(liveMessages).where(inArray(liveMessages.id, matched));
}

interface PendingPattern {
  pattern: string;
  normalized: string;
  contributorId: string | null;
  contributorUsername: string;
  isHost: boolean;
  createdAt: Date;
}

/**
 * Port of buildBlockListPreserving (room.go).
 *
 * Empty, too-short, and duplicate inputs are dropped silently, and the list is
 * capped at MAX_BLOCK_PATTERNS. When a submitted pattern normalises to a key
 * that already exists, the existing row is carried over untouched: re-saving
 * the list must not let the host claim authorship of a viewer's contribution.
 */
function buildBlockListPreserving(
  raw: string[],
  previous: Map<string, LiveBlockPatternRow>,
  host: Contributor,
  now: Date,
): PendingPattern[] {
  const out: PendingPattern[] = [];
  const seen = new Set<string>();

  for (const input of raw) {
    // Truncate before trimming, as in Go, so a long input padded with spaces
    // produces the same result either way.
    const capped =
      input.length > MAX_BLOCK_PATTERN_RAW_LEN ? input.slice(0, MAX_BLOCK_PATTERN_RAW_LEN) : input;
    const trimmed = capped.trim();
    if (!trimmed) continue;

    let normalized = normalizeForBlock(trimmed);
    if (normalized.length < MIN_BLOCK_PATTERN_NORM_LEN) continue;
    if (normalized.length > MAX_BLOCK_PATTERN_NORM_LEN) {
      normalized = normalized.slice(0, MAX_BLOCK_PATTERN_NORM_LEN);
    }
    if (seen.has(normalized)) continue;
    seen.add(normalized);

    const existing = previous.get(normalized);
    if (existing) {
      out.push({
        pattern: existing.pattern,
        normalized: existing.normalized,
        contributorId: existing.contributorId,
        contributorUsername: existing.contributorUsername,
        isHost: existing.isHost,
        createdAt: existing.createdAt,
      });
    } else {
      out.push({
        pattern: trimmed,
        normalized,
        contributorId: host.userId,
        contributorUsername: host.username,
        isHost: true,
        // Spread by index so the host's submitted order is recoverable from
        // created_at on the next read.
        createdAt: new Date(now.getTime() + out.length),
      });
    }

    if (out.length >= MAX_BLOCK_PATTERNS) break;
  }

  return out;
}

/**
 * Host PUT: wholesale replace. Returns the post-validation list so the host UI
 * shows exactly what the stream is enforcing.
 */
export async function replaceBlockPatterns(
  streamId: string,
  host: Contributor,
  raw: string[],
): Promise<BlockPattern[]> {
  const now = new Date();

  return db.transaction(async (tx) => {
    const existing = await selectPatterns(streamId, tx);
    const previous = new Map(existing.map((row) => [row.normalized, row]));
    const next = buildBlockListPreserving(raw, previous, host, now);

    await tx.delete(liveBlockPatterns).where(eq(liveBlockPatterns.streamId, streamId));
    if (next.length === 0) return [];

    const inserted = await tx
      .insert(liveBlockPatterns)
      .values(next.map((p) => ({ ...p, streamId })))
      .returning();

    await scrubMessages(streamId, next.map((p) => p.normalized), tx);

    // Return in submitted order rather than the order Postgres happened to
    // hand back.
    const byNorm = new Map(inserted.map((row) => [row.normalized, row]));
    return next.flatMap((p) => {
      const row = byNorm.get(p.normalized);
      return row ? [toBlockPattern(row)] : [];
    });
  });
}

export interface ContributeResult {
  added: boolean;
  patterns: BlockPattern[];
}

/**
 * Port of Room.applyBlockContribution: any authenticated user may append one
 * pattern. Rejection codes map to the statuses web/src/api/live.ts expects —
 * 400 too_short, 409 room_full, 429 viewer_quota — and an already-present
 * pattern is a silent no-op that still returns 200 with added:false.
 */
export async function contributeBlockPattern(
  streamId: string,
  contributor: Contributor,
  rawPattern: string,
): Promise<ContributeResult> {
  let raw = rawPattern.trim();
  if (raw.length > MAX_BLOCK_PATTERN_RAW_LEN) raw = raw.slice(0, MAX_BLOCK_PATTERN_RAW_LEN);
  if (!raw) throw badRequest('pattern is empty', 'empty');

  let normalized = normalizeForBlock(raw);
  if (normalized.length < MIN_BLOCK_PATTERN_NORM_LEN) {
    throw badRequest('pattern is too short', 'too_short');
  }
  if (normalized.length > MAX_BLOCK_PATTERN_NORM_LEN) {
    normalized = normalized.slice(0, MAX_BLOCK_PATTERN_NORM_LEN);
  }

  try {
    return await insertContribution(streamId, contributor, raw, normalized);
  } catch (error) {
    // Two viewers submitting the same phrase at once: the index decides, and
    // the loser is the same silent no-op the Go room's dedupe branch produced.
    if (!isUniqueViolation(error, 'live_block_patterns_unique')) throw error;
    return { added: false, patterns: await listBlockPatterns(streamId) };
  }
}

async function insertContribution(
  streamId: string,
  contributor: Contributor,
  raw: string,
  normalized: string,
): Promise<ContributeResult> {
  return db.transaction(async (tx) => {
    const existing = await selectPatterns(streamId, tx);

    if (existing.some((p) => p.normalized === normalized)) {
      return { added: false, patterns: existing.map(toBlockPattern) };
    }
    if (existing.length >= MAX_BLOCK_PATTERNS) {
      throw conflict("the host's block list is full", 'room_full');
    }
    // The host has no per-user cap: the global cap is already theirs to manage.
    if (!contributor.isHost) {
      const mine = existing.filter((p) => p.contributorId === contributor.userId).length;
      if (mine >= MAX_BLOCK_PER_VIEWER) {
        throw tooManyRequests(
          'you have already contributed your maximum number of block phrases for this stream',
          'viewer_quota',
        );
      }
    }

    await tx.insert(liveBlockPatterns).values({
      streamId,
      pattern: raw,
      normalized,
      contributorId: contributor.userId,
      contributorUsername: contributor.username,
      isHost: contributor.isHost,
    });

    const patterns = await selectPatterns(streamId, tx);
    await scrubMessages(streamId, patterns.map((p) => p.normalized), tx);

    return { added: true, patterns: patterns.map(toBlockPattern) };
  });
}
