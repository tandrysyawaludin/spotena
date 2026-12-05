import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { ApiError } from '@/server/http';

import { parseId } from './parseId';

/**
 * Next test target in the repo (see docs/ROADMAP.md, Phase 15): the one
 * shared UUID guard every /api/v1 route runs path and body ids through
 * before they reach Postgres — without it a malformed value fails as a
 * 500 instead of the 400 the Go handlers returned.
 *
 * This replaces the old `src/server/rate-cards/ids.test.ts`: the two
 * parseId copies (rate-cards, which preserved case, and contracts, which
 * lowercased) are now one function, and the canonical form is lowercase.
 * Postgres compares uuids case-insensitively, so the rate-cards callers
 * see no behaviour change at the database — they just get the same
 * string back for the same id as the contracts callers always did.
 */

const VALID = '123e4567-e89b-12d3-a456-426614174000';

function assertBadId(value: string, message = 'invalid id'): void {
  assert.throws(
    () => parseId(value),
    (error: unknown) => {
      assert.ok(error instanceof ApiError);
      assert.equal(error.status, 400);
      assert.equal(error.message, message);
      return true;
    },
  );
}

describe('parseId', () => {
  it('accepts a valid lowercase UUID and returns it unchanged', () => {
    assert.equal(parseId(VALID), VALID);
  });

  it('lowercases an uppercase UUID (canonical form, was the contracts behaviour)', () => {
    // Resolves the Phase 14 divergence: the rate-cards copy used to return
    // an uppercase id unchanged. Lowercase is now the one canonical form.
    const upper = 'AAAAAAAA-1111-4111-8111-111111111111';
    assert.equal(parseId(upper), 'aaaaaaaa-1111-4111-8111-111111111111');
  });

  it('lowercases a mixed-case UUID', () => {
    const mixed = '123E4567-e89B-12D3-A456-426614174000';
    assert.equal(parseId(mixed), VALID);
  });

  it('is idempotent: a lowercase id comes back identical on a second call', () => {
    assert.equal(parseId(parseId(VALID)), VALID);
  });

  it('rejects an empty string', () => {
    assertBadId('');
  });

  it('rejects a plain non-UUID string', () => {
    assertBadId('not-a-uuid');
  });

  it('rejects a UUID wrapped in braces', () => {
    assertBadId(`{${VALID}}`);
  });

  it('rejects a UUID that is too short or too long', () => {
    assertBadId('123e4567-e89b-12d3-a456-42661417400');
    assertBadId(`${VALID}0`);
  });

  it('rejects wrong segment lengths and missing dashes', () => {
    assertBadId('123e4567e89b-12d3-a456-426614174000');
    assertBadId('123e4567-e89b12d3-a456-426614174000');
    assertBadId(VALID.replaceAll('-', ''));
  });

  it('rejects non-hex characters in any position', () => {
    assertBadId('g23e4567-e89b-12d3-a456-426614174000');
    assertBadId('123e4567-e89b-12d3-a456-42661417400z');
  });

  it('does not enforce the version or variant nibbles (regex accepts any hex)', () => {
    // The regex only checks the 8-4-4-4-12 hex shape, so a version digit of
    // 9 or a variant nibble of 0 still passes. Postgres accepts these as
    // uuids too, so the guard and the database agree.
    assert.equal(parseId('123e4567-e89b-92d3-0456-426614174000'), '123e4567-e89b-92d3-0456-426614174000');
  });

  it('uses the caller-supplied message for the 400', () => {
    for (const message of ['invalid rate card id', 'invalid request id']) {
      assert.throws(
        () => parseId('bad', message),
        (error: unknown) => {
          assert.ok(error instanceof ApiError);
          assert.equal(error.status, 400);
          assert.equal(error.message, message);
          return true;
        },
      );
    }
  });

  it('throws an ApiError (not a plain Error) so handle() maps it to a 400', () => {
    assert.throws(
      () => parseId('bad'),
      (error: unknown) => error instanceof ApiError && error.status === 400,
    );
  });
});
