import 'server-only';

import { and, asc, eq, gte } from 'drizzle-orm';

import { db } from '@/db';
import { liveMessages } from '@/db/schema';
import { RATE_CAPACITY, RATE_REFILL_PER_SECOND } from '@/server/live/moderation';

/**
 * Per-user chat rate limit, ported from internal/live/ratelimit.go.
 *
 * Go kept a token bucket per user in the room's memory. A serverless
 * invocation keeps nothing, so the bucket is *reconstructed* on each request
 * by replaying the user's own recent rows in live_messages.
 *
 * The replay is exact rather than a heuristic: a bucket of capacity C refilling
 * at R tokens/second is guaranteed full after C/R seconds of silence, so state
 * older than that window cannot influence the decision. Starting the replay
 * full at `now - window` therefore lands on the same token count the Go bucket
 * would hold.
 *
 * Where it diverges from the in-memory original:
 *
 *   - Go consumed a token before moderation ran, so a message rejected for
 *     profanity still cost the sender a token. Only accepted messages become
 *     rows, so rejected attempts are now free.
 *   - A message the AI stage later deletes refunds its token.
 *   - Two requests racing inside the same window can both read a pre-insert
 *     state and both be allowed.
 *
 * All three err toward letting a message through, which is the right direction
 * for a false positive here.
 */
const WINDOW_MS = (RATE_CAPACITY / RATE_REFILL_PER_SECOND) * 1000;

export async function isRateLimited(
  streamId: string,
  userId: string,
  now: Date = new Date(),
): Promise<boolean> {
  const windowStart = new Date(now.getTime() - WINDOW_MS);

  const rows = await db
    .select({ createdAt: liveMessages.createdAt })
    .from(liveMessages)
    .where(
      and(
        eq(liveMessages.streamId, streamId),
        eq(liveMessages.userId, userId),
        gte(liveMessages.createdAt, windowStart),
      ),
    )
    .orderBy(asc(liveMessages.createdAt));

  if (rows.length === 0) return false;

  let tokens = RATE_CAPACITY;
  let last = windowStart.getTime();

  for (const row of rows) {
    const at = row.createdAt.getTime();
    tokens = Math.min(RATE_CAPACITY, tokens + ((at - last) / 1000) * RATE_REFILL_PER_SECOND);
    last = at;
    // A row only exists because the bucket allowed it, so it always spends a
    // token even if the replay has drifted below one.
    tokens = Math.max(0, tokens - 1);
  }

  tokens = Math.min(
    RATE_CAPACITY,
    tokens + ((now.getTime() - last) / 1000) * RATE_REFILL_PER_SECOND,
  );

  return tokens < 1;
}
