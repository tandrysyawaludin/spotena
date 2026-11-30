import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { RATE_CAPACITY, RATE_REFILL_PER_SECOND } from '../server/live/moderation';
import { rateLimitWindowMs, remainingTokens, wouldBeRateLimited } from './rateLimit';

/**
 * Tenth test target in the repo (see docs/ROADMAP.md, Phase 10): the
 * live-chat rate-limit token-bucket replay in ./rateLimit — the pure half of
 * src/server/live/rate-limit.ts, extracted so it runs on Node's built-in
 * runner via tsx (`npm test`) with no database, same as the moderation,
 * calculator, and account-role tests. A wrong replay lets a spam flood
 * through (bucket too generous) or mutes a normal chatter (bucket too
 * strict) — and the server only ever sees the boolean, so the replay is
 * where the decision actually lives.
 *
 * Production bucket: capacity 5, one token per 1.5s (RATE_CAPACITY /
 * RATE_REFILL_PER_SECOND from ../server/live/moderation), so the window is
 * 7.5s. `now` is fixed at 10_000ms in the burst tests; `at(s)` converts
 * seconds to ms. The exact 1.5s refill boundary is float-sensitive
 * (1.5 * (1/1.5) rounds to 0.9999999999999999), so the refill tests sit at
 * 1.4s and 1.6s instead of on it.
 */

const NOW = 10_000;
const at = (seconds: number) => seconds * 1000;

function assertApprox(actual: number, expected: number) {
  assert.ok(
    Math.abs(actual - expected) < 1e-9,
    `expected ${actual} to be within 1e-9 of ${expected}`,
  );
}

describe('rateLimitWindowMs', () => {
  it('is 7.5s for the production bucket (5 tokens, 1 per 1.5s)', () => {
    assert.equal(RATE_CAPACITY, 5);
    assert.equal(RATE_REFILL_PER_SECOND, 1 / 1.5);
    assert.equal(rateLimitWindowMs(RATE_CAPACITY, RATE_REFILL_PER_SECOND), 7500);
  });

  it('scales with capacity and refill rate', () => {
    assert.equal(rateLimitWindowMs(10, 2), 5000);
    assert.equal(rateLimitWindowMs(1, 1), 1000);
  });
});

describe('remainingTokens / wouldBeRateLimited', () => {
  it('no messages: full bucket, not limited', () => {
    assert.equal(remainingTokens([], NOW, RATE_CAPACITY, RATE_REFILL_PER_SECOND), 5);
    assert.equal(wouldBeRateLimited([], NOW, RATE_CAPACITY, RATE_REFILL_PER_SECOND), false);
  });

  it('one message just now: 4 tokens left, not limited', () => {
    assert.equal(
      remainingTokens([NOW], NOW, RATE_CAPACITY, RATE_REFILL_PER_SECOND),
      4,
    );
    assert.equal(
      wouldBeRateLimited([NOW], NOW, RATE_CAPACITY, RATE_REFILL_PER_SECOND),
      false,
    );
  });

  it('four messages in one burst: exactly 1 token left, not limited', () => {
    assert.equal(
      remainingTokens([NOW, NOW, NOW, NOW], NOW, RATE_CAPACITY, RATE_REFILL_PER_SECOND),
      1,
    );
    assert.equal(
      wouldBeRateLimited([NOW, NOW, NOW, NOW], NOW, RATE_CAPACITY, RATE_REFILL_PER_SECOND),
      false,
    );
  });

  it('five messages in one burst: bucket empty, limited', () => {
    assert.equal(
      remainingTokens([NOW, NOW, NOW, NOW, NOW], NOW, RATE_CAPACITY, RATE_REFILL_PER_SECOND),
      0,
    );
    assert.equal(
      wouldBeRateLimited(
        [NOW, NOW, NOW, NOW, NOW],
        NOW,
        RATE_CAPACITY,
        RATE_REFILL_PER_SECOND,
      ),
      true,
    );
  });

  it('six messages in one burst: tokens clamp at 0, still just limited', () => {
    // A row only exists because the bucket allowed it, so each row spends a
    // token even after the replay has drifted below one — but the clamp keeps
    // the count at 0 instead of going negative and poisoning the refill.
    assert.equal(
      remainingTokens(
        [NOW, NOW, NOW, NOW, NOW, NOW],
        NOW,
        RATE_CAPACITY,
        RATE_REFILL_PER_SECOND,
      ),
      0,
    );
  });

  it('five-message burst 1.4s ago: 0.93 tokens, still limited', () => {
    assertApprox(
      remainingTokens(
        [at(8.6), at(8.6), at(8.6), at(8.6), at(8.6)],
        NOW,
        RATE_CAPACITY,
        RATE_REFILL_PER_SECOND,
      ),
      1.4 / 1.5,
    );
    assert.equal(
      wouldBeRateLimited(
        [at(8.6), at(8.6), at(8.6), at(8.6), at(8.6)],
        NOW,
        RATE_CAPACITY,
        RATE_REFILL_PER_SECOND,
      ),
      true,
    );
  });

  it('five-message burst 1.6s ago: 1.07 tokens, one token has refilled', () => {
    assertApprox(
      remainingTokens(
        [at(8.4), at(8.4), at(8.4), at(8.4), at(8.4)],
        NOW,
        RATE_CAPACITY,
        RATE_REFILL_PER_SECOND,
      ),
      1.6 / 1.5,
    );
    assert.equal(
      wouldBeRateLimited(
        [at(8.4), at(8.4), at(8.4), at(8.4), at(8.4)],
        NOW,
        RATE_CAPACITY,
        RATE_REFILL_PER_SECOND,
      ),
      false,
    );
  });

  it('five messages 0.1s ago: only 1/15 of a token refilled, limited', () => {
    assertApprox(
      remainingTokens(
        [at(9.9), at(9.9), at(9.9), at(9.9), at(9.9)],
        NOW,
        RATE_CAPACITY,
        RATE_REFILL_PER_SECOND,
      ),
      0.1 / 1.5,
    );
    assert.equal(
      wouldBeRateLimited(
        [at(9.9), at(9.9), at(9.9), at(9.9), at(9.9)],
        NOW,
        RATE_CAPACITY,
        RATE_REFILL_PER_SECOND,
      ),
      true,
    );
  });

  it('five messages spread 1s apart: refill between sends leaves 14/3 tokens', () => {
    // Start full at the 2.5s window start; each send refills 2/3 of a token
    // first (capped at 5 on the first), then spends one: 5 -> 4 -> 11/3 ->
    // 10/3 -> 3 -> 8/3, then 3s of refill to now adds 2: 14/3.
    assertApprox(
      remainingTokens(
        [at(3), at(4), at(5), at(6), at(7)],
        NOW,
        RATE_CAPACITY,
        RATE_REFILL_PER_SECOND,
      ),
      14 / 3,
    );
    assert.equal(
      wouldBeRateLimited(
        [at(3), at(4), at(5), at(6), at(7)],
        NOW,
        RATE_CAPACITY,
        RATE_REFILL_PER_SECOND,
      ),
      false,
    );
  });

  it('unsorted input replays the same as sorted input', () => {
    assertApprox(
      remainingTokens(
        [at(7), at(3), at(5), at(4), at(6)],
        NOW,
        RATE_CAPACITY,
        RATE_REFILL_PER_SECOND,
      ),
      14 / 3,
    );
  });

  it('messages older than the 7.5s window are ignored: full bucket', () => {
    // Five messages at 1s are before the 2.5s window start — a full bucket
    // after 7.5s of silence, so they cannot influence the decision.
    assert.equal(
      remainingTokens(
        [at(1), at(1), at(1), at(1), at(1)],
        NOW,
        RATE_CAPACITY,
        RATE_REFILL_PER_SECOND,
      ),
      5,
    );
    assert.equal(
      wouldBeRateLimited(
        [at(1), at(1), at(1), at(1), at(1)],
        NOW,
        RATE_CAPACITY,
        RATE_REFILL_PER_SECOND,
      ),
      false,
    );
  });

  it('four stale messages plus one recent one: only the recent one counts', () => {
    assertApprox(
      remainingTokens(
        [at(1), at(1), at(1), at(1), at(9)],
        NOW,
        RATE_CAPACITY,
        RATE_REFILL_PER_SECOND,
      ),
      14 / 3,
    );
  });

  it('five messages exactly at the window start: a full window of silence refills', () => {
    // Each spends one (no refill between them, all at 2.5s), leaving 0 —
    // then 7.5s of refill to now restores the full bucket.
    assert.equal(
      remainingTokens(
        [at(2.5), at(2.5), at(2.5), at(2.5), at(2.5)],
        NOW,
        RATE_CAPACITY,
        RATE_REFILL_PER_SECOND,
      ),
      5,
    );
  });

  it('a future-dated message still spends its token (clock-skew quirk)', () => {
    // The replay does not clamp timestamps to now: a row dated 1s in the
    // future spends one token and the final refill runs backwards by 2/3,
    // leaving 10/3. Matches the server replay exactly; the error is toward
    // limiting, which is the safe direction for a skew that should not happen.
    assertApprox(
      remainingTokens([at(11)], NOW, RATE_CAPACITY, RATE_REFILL_PER_SECOND),
      10 / 3,
    );
    assert.equal(
      wouldBeRateLimited([at(11)], NOW, RATE_CAPACITY, RATE_REFILL_PER_SECOND),
      false,
    );
  });
});
