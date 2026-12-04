import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { ApiError } from '@/server/http';

import { parseId } from './ids';

/**
 * Next test target in the repo (see docs/ROADMAP.md, Phase 14): the UUID
 * guard in ./ids. Every rate-card and rate-card-request route runs path and
 * body ids through parseId before they reach Postgres — without it a
 * malformed value fails as a 500 instead of the 400 the Go handlers
 * returned. The key invariants: any well-formed UUID passes through
 * unchanged, anything else throws an ApiError with status 400.
 *
 * The contracts module (src/server/contracts/access.ts) has a second
 * parseId that lowercases the id; this one returns it unchanged. That
 * divergence is pinned here, not resolved — Postgres uuid comparison is
 * case-insensitive, so both work, but the two copies should one day be
 * one function.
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

  it('accepts an uppercase UUID and returns it unchanged (case preserved)', () => {
    // Pinned divergence: contracts/access.ts lowercases the id, this one
    // does not. Both are safe — Postgres compares uuids case-insensitively.
    const upper = 'AAAAAAAA-1111-4111-8111-111111111111';
    assert.equal(parseId(upper), upper);
  });

  it('accepts a mixed-case UUID and returns it unchanged', () => {
    const mixed = '123E4567-e89B-12D3-A456-426614174000';
    assert.equal(parseId(mixed), mixed);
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
