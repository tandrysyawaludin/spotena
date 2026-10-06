import 'server-only';

import { and, desc, eq, sql } from 'drizzle-orm';

import { db } from '@/db';
import { liveStreams, users, type LiveStreamRow } from '@/db/schema';
import { badRequest, conflict, forbidden, notFound } from '@/server/http';
import { extractYouTubeId, newStreamId } from '@/server/live/moderation';
import { isUniqueViolation } from '@/server/live/pg-errors';
import { toAllowPolicy, toStream } from '@/server/serialize';
import type { AllowPolicy, Stream } from '@/types';

/**
 * Stream lookup, replacing live.Manager's in-memory map of rooms.
 *
 * The Go Manager only ever held *live* streams — EndStream deleted the entry,
 * so every lookup after that returned ErrStreamNotFound. The table keeps the
 * row for history, so each query here filters on status 'live' to reproduce
 * that: an ended stream is a 404 for every endpoint, exactly as before.
 */

export interface StreamHost {
  username: string;
  avatarUrl: string;
}

export interface StreamWithHost {
  row: LiveStreamRow;
  host: StreamHost;
}

/**
 * Viewer counts came from the size of a room's WebSocket client set. Nothing
 * server-side holds that connection any more — the browser derives the count
 * from Realtime Presence — so every server response reports 0 and the client
 * overwrites it from presenceState().
 */
const VIEWER_COUNT_UNAVAILABLE = 0;

const liveColumns = {
  row: liveStreams,
  username: users.username,
  avatarUrl: users.avatarUrl,
};

export async function findLiveStream(id: string): Promise<StreamWithHost | null> {
  if (!id) return null;
  const [found] = await db
    .select(liveColumns)
    .from(liveStreams)
    .innerJoin(users, eq(users.id, liveStreams.hostId))
    .where(and(eq(liveStreams.id, id), eq(liveStreams.status, 'live')))
    .limit(1);

  if (!found) return null;
  return { row: found.row, host: { username: found.username, avatarUrl: found.avatarUrl } };
}

/** Port of the ErrStreamNotFound branch shared by every live endpoint. */
export async function requireLiveStream(id: string): Promise<StreamWithHost> {
  const found = await findLiveStream(id);
  if (!found) throw notFound('stream not found');
  return found;
}

/** Port of Manager.lookupAsHost: 404 when absent, 403 when not the host. */
export async function requireHostedStream(
  id: string,
  userId: string,
  forbiddenMessage: string,
): Promise<StreamWithHost> {
  const found = await requireLiveStream(id);
  if (found.row.hostId !== userId) throw forbidden(forbiddenMessage);
  return found;
}

export function serializeStream(found: StreamWithHost): Stream {
  return toStream(found.row, found.host, VIEWER_COUNT_UNAVAILABLE);
}

/** Port of Manager.ListLive — newest first. */
export async function listLiveStreams(): Promise<Stream[]> {
  const rows = await db
    .select(liveColumns)
    .from(liveStreams)
    .innerJoin(users, eq(users.id, liveStreams.hostId))
    .where(eq(liveStreams.status, 'live'))
    .orderBy(desc(liveStreams.startedAt));

  return rows.map((r) =>
    toStream(r.row, { username: r.username, avatarUrl: r.avatarUrl }, VIEWER_COUNT_UNAVAILABLE),
  );
}

/**
 * Port of Manager.GetStreamByHostUsername. Matching is case-insensitive so a
 * channel link shared with mixed case still resolves; the users table has a
 * lower(username) index for it.
 */
export async function findLiveStreamByUsername(username: string): Promise<Stream | null> {
  const needle = username.trim().toLowerCase();
  if (!needle) return null;

  const [found] = await db
    .select(liveColumns)
    .from(liveStreams)
    .innerJoin(users, eq(users.id, liveStreams.hostId))
    .where(and(eq(liveStreams.status, 'live'), sql`lower(${users.username}) = ${needle}`))
    .orderBy(desc(liveStreams.startedAt))
    .limit(1);

  if (!found) return null;
  return toStream(
    found.row,
    { username: found.username, avatarUrl: found.avatarUrl },
    VIEWER_COUNT_UNAVAILABLE,
  );
}

/**
 * Port of Manager.CreateStream. The "one live stream per host" rule was a scan
 * of the manager's map under its write lock; it is now the partial unique
 * index live_streams_one_live_per_host, so the race is settled by Postgres and
 * the loser is translated back into the 409 the SPA expects.
 */
export async function createLiveStream(
  host: { id: string; username: string; avatarUrl: string },
  input: { title: string; description: string; youtubeUrl: string },
): Promise<Stream> {
  const youtubeVideoId = extractYouTubeId(input.youtubeUrl);
  if (!youtubeVideoId) {
    throw badRequest('please provide a valid YouTube video URL or 11-char id');
  }

  try {
    const [row] = await db
      .insert(liveStreams)
      .values({
        id: newStreamId(),
        hostId: host.id,
        title: input.title.trim(),
        description: input.description.trim(),
        youtubeVideoId,
        status: 'live',
      })
      .returning();

    return toStream(row, { username: host.username, avatarUrl: host.avatarUrl }, 0);
  } catch (error) {
    if (isUniqueViolation(error, 'live_streams_one_live_per_host')) {
      throw conflict('you already have a live stream running — end it first');
    }
    throw error;
  }
}

/** Port of Manager.EndStream, minus the room teardown that no longer exists. */
export async function endLiveStream(id: string, hostId: string): Promise<void> {
  const updated = await db
    .update(liveStreams)
    .set({ status: 'ended', endedAt: new Date(), updatedAt: new Date() })
    .where(and(eq(liveStreams.id, id), eq(liveStreams.status, 'live'), eq(liveStreams.hostId, hostId)))
    .returning({ id: liveStreams.id });

  if (updated.length > 0) return;

  // Nothing matched: either no such live stream, or the caller isn't the host.
  // Re-read to answer 404 vs 403 the way Manager.EndStream did.
  await requireHostedStream(id, hostId, 'only the host can end this stream');
  throw notFound('stream not found');
}

/**
 * Port of Manager.UpdateAllowPolicy. The patch is partial — an omitted flag
 * keeps its current value, matching the Gin DTO's pointer fields, so the host
 * panel can toggle one checkbox without resetting the other three.
 */
export async function updateAllowPolicy(
  id: string,
  patch: Partial<AllowPolicy>,
): Promise<AllowPolicy> {
  const next: Partial<LiveStreamRow> = { updatedAt: new Date() };
  if (patch.allow_alphabet !== undefined) next.allowAlphabet = patch.allow_alphabet;
  if (patch.allow_numeric !== undefined) next.allowNumeric = patch.allow_numeric;
  if (patch.allow_symbol !== undefined) next.allowSymbol = patch.allow_symbol;
  if (patch.allow_emoji !== undefined) next.allowEmoji = patch.allow_emoji;

  const [updated] = await db
    .update(liveStreams)
    .set(next)
    .where(and(eq(liveStreams.id, id), eq(liveStreams.status, 'live')))
    .returning();

  if (!updated) throw notFound('stream not found');
  return toAllowPolicy(updated);
}
