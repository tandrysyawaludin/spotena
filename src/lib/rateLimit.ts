/**
 * Pure token-bucket replay for the live-chat rate limit.
 *
 * The server module (src/server/live/rate-limit.ts) reconstructs a user's
 * in-memory token bucket on each request by replaying their accepted-message
 * rows from live_messages — a serverless invocation keeps no state. This file
 * holds the replay itself so it can be unit-tested without a database; the
 * server module only fetches the rows and passes them in.
 *
 * Bucket: capacity C, refilling at R tokens/second. A bucket is guaranteed
 * full after C/R seconds of silence, so state older than that window cannot
 * influence the decision and the replay starts full at `now - window`.
 *
 * Production constants live in src/server/live/moderation.ts
 * (RATE_CAPACITY = 5, RATE_REFILL_PER_SECOND = 1/1.5) and are passed in here
 * so this module stays free of server imports.
 */

/** How far back the replay looks: a full bucket after this long of silence. */
export function rateLimitWindowMs(capacity: number, refillPerSecond: number): number {
  return (capacity / refillPerSecond) * 1000;
}

/**
 * Replay accepted-message timestamps through the bucket and return the
 * tokens left at `nowMs`.
 *
 * @param messageTimesMs accepted-message timestamps, ms since epoch. The
 *   server passes only rows inside the window, already ascending; the replay
 *   sorts a copy and ignores anything older than the window, so callers
 *   cannot break it with unsorted or stale input.
 * @param nowMs the moment the new message would be sent, ms since epoch.
 */
export function remainingTokens(
  messageTimesMs: number[],
  nowMs: number,
  capacity: number,
  refillPerSecond: number,
): number {
  const windowStartMs = nowMs - rateLimitWindowMs(capacity, refillPerSecond);
  let tokens = capacity;
  let lastMs = windowStartMs;

  for (const atMs of [...messageTimesMs].sort((a, b) => a - b)) {
    if (atMs < windowStartMs) continue;
    tokens = Math.min(capacity, tokens + ((atMs - lastMs) / 1000) * refillPerSecond);
    lastMs = atMs;
    // A row only exists because the bucket allowed it, so it always spends a
    // token even if the replay has drifted below one.
    tokens = Math.max(0, tokens - 1);
  }

  tokens = Math.min(
    capacity,
    tokens + ((nowMs - lastMs) / 1000) * refillPerSecond,
  );

  return tokens;
}

/** True when a new message at `nowMs` would be refused: fewer than 1 token left. */
export function wouldBeRateLimited(
  messageTimesMs: number[],
  nowMs: number,
  capacity: number,
  refillPerSecond: number,
): boolean {
  return (
    remainingTokens(messageTimesMs, nowMs, capacity, refillPerSecond) < 1
  );
}
