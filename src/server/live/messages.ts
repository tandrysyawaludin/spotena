import 'server-only';

import { after } from 'next/server';
import { and, desc, eq, or } from 'drizzle-orm';

import { db } from '@/db';
import { blockedWords, liveMessages, type LiveMessageRow, type LiveStreamRow } from '@/db/schema';
import { env } from '@/lib/env';
import { badRequest, tooManyRequests } from '@/server/http';
import { listNormalizedPatterns } from '@/server/live/block-patterns';
import {
  compileWordRegex,
  disallowedCategory,
  matchAnyBlockPattern,
  preflightCheck,
  toxicCheck,
  type Reason,
} from '@/server/live/moderation';
import { isRateLimited } from '@/server/live/rate-limit';
import { toAllowPolicy } from '@/server/serialize';
import type { ChatMessage } from '@/types';

/**
 * The chat send path, ported from Room.handleIncoming.
 *
 * Go broadcast an accepted message to the room's WebSocket client set. Fan-out
 * is now the INSERT itself: browsers subscribe to Postgres Changes on
 * public.live_messages. RLS grants select but deliberately no insert, so a
 * client cannot forge a message by writing the table directly — reaching this
 * function is the only way a row appears.
 */

const HISTORY_LIMIT = 50;

export function toChatMessage(row: LiveMessageRow): ChatMessage {
  return {
    id: String(row.id),
    stream_id: row.streamId,
    user_id: row.userId ?? '',
    username: row.username,
    avatar: row.avatarUrl || undefined,
    text: row.text,
    created_at: row.createdAt.toISOString(),
    is_host: row.isHost,
  };
}

/**
 * Replay for a client that just joined, replacing the room's history ring.
 * Newest HISTORY_LIMIT rows, returned oldest-first so the caller can render
 * them in order.
 */
export async function listRecentMessages(streamId: string): Promise<ChatMessage[]> {
  const rows = await db
    .select()
    .from(liveMessages)
    .where(eq(liveMessages.streamId, streamId))
    .orderBy(desc(liveMessages.id))
    .limit(HISTORY_LIMIT);

  return rows.reverse().map(toChatMessage);
}

/** Port of Moderator.SetBlockedWords, scoped to one host per request. */
async function loadWordRegexes(hostId: string) {
  const rows = await db
    .select({ word: blockedWords.word, scope: blockedWords.scope })
    .from(blockedWords)
    .where(
      or(
        eq(blockedWords.scope, 'global'),
        and(eq(blockedWords.scope, 'influencer'), eq(blockedWords.influencerId, hostId)),
      ),
    );

  return {
    globalWords: compileWordRegex(rows.filter((r) => r.scope === 'global').map((r) => r.word)),
    hostWords: compileWordRegex(rows.filter((r) => r.scope === 'influencer').map((r) => r.word)),
  };
}

export interface MessageAuthor {
  id: string;
  username: string;
  avatarUrl: string;
}

export async function postMessage(
  stream: LiveStreamRow,
  author: MessageAuthor,
  input: string,
): Promise<ChatMessage> {
  if (await isRateLimited(stream.id, author.id)) {
    throw tooManyRequests("you're sending messages too fast", 'rate_limited');
  }

  const isHost = author.id === stream.hostId;

  const { globalWords, hostWords } = await loadWordRegexes(stream.hostId);
  const { text, reason } = preflightCheck(input, { globalWords, hostWords });
  if (reason) throw badRequest(moderationMessage(reason), reason);

  // The host is exempt from both of their own filters so they can't lock
  // themselves out of their own chat. Policy is checked before patterns to
  // keep the error code the Go room would have sent.
  if (!isHost) {
    const category = disallowedCategory(text, toAllowPolicy(stream));
    if (category) {
      throw badRequest(policyDisallowMessage(category), `host_disallowed_${category}`);
    }
    if (matchAnyBlockPattern(text, await listNormalizedPatterns(stream.id))) {
      throw badRequest('your message was blocked by the host', 'host_blocked');
    }
  }

  const [row] = await db
    .insert(liveMessages)
    .values({
      streamId: stream.id,
      userId: author.id,
      username: author.username,
      avatarUrl: author.avatarUrl,
      isHost,
      text,
    })
    .returning();

  scheduleToxicReview(row.id, row.text);

  return toChatMessage(row);
}

/**
 * Port of Room.asyncAIReview. Go broadcast a chat.remove event and dropped the
 * message from its history ring; deleting the row does both at once, because
 * subscribers receive a Realtime DELETE and a late joiner's history no longer
 * contains it.
 *
 * `after` rather than a detached promise: the function freezes once the
 * response is sent, which would kill an un-awaited fetch mid-flight.
 */
function scheduleToxicReview(id: number, text: string): void {
  if (!env.moderation.aiEnabled) return;

  after(async () => {
    try {
      if (!(await toxicCheck(text, env.moderation.hfApiToken))) return;
      await db.delete(liveMessages).where(eq(liveMessages.id, id));
    } catch (error) {
      console.error('[live] toxic review failed', error);
    }
  });
}

/** Port of moderationMessage (room.go). */
function moderationMessage(reason: Reason): string {
  switch (reason) {
    case 'profanity':
      return 'your message was blocked for offensive language';
    case 'empty':
      return "message can't be empty";
    case 'too_long':
      return 'message is too long (max 500 chars)';
    case 'all_caps':
      return "please don't shout — drop the all-caps";
    case 'repeat':
      return "please don't repeat the same message";
    case 'toxic':
      return 'your message was flagged as toxic';
    default:
      return 'your message could not be sent';
  }
}

/** Port of policyDisallowMessage (room.go). */
function policyDisallowMessage(category: string): string {
  switch (category) {
    case 'alphabet':
      return 'the host has disabled letters in chat';
    case 'numeric':
      return 'the host has disabled numbers in chat';
    case 'emoji':
      return 'the host has disabled emoji in chat';
    case 'symbol':
      return 'the host has disabled symbols in chat';
    default:
      return "your message was blocked by the host's chat policy";
  }
}
