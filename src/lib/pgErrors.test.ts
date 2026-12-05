import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { isUniqueViolation } from './pgErrors';

/**
 * Next test target in the repo (see docs/ROADMAP.md, Phase 15): the
 * Postgres unique-violation check the live-chat modules use to turn a
 * lost uniqueness race into a handled branch instead of a 500 — e.g.
 * `live_block_patterns_unique` in block-patterns.ts and
 * `live_streams_one_live_per_host` in streams.ts.
 *
 * Extracted from `src/server/live/pg-errors.ts` (which imports
 * `server-only`, unresolvable by the tsx test runner) into
 * `src/lib/pgErrors.ts`; the server module re-exports it, so the
 * behaviour tested here is the behaviour shipped. The tricky part is the
 * cause chain: Drizzle re-throws driver failures wrapped in
 * DrizzleQueryError, so the Postgres `code` / `constraint_name` fields
 * live somewhere down the chain, not on the error the caller catches.
 */

const UNIQUE = { code: '23505' };

describe('isUniqueViolation', () => {
  it('matches a bare error carrying code 23505', () => {
    assert.equal(isUniqueViolation(UNIQUE), true);
  });

  it('matches when the constraint name is given and matches', () => {
    assert.equal(
      isUniqueViolation({ ...UNIQUE, constraint_name: 'live_streams_one_live_per_host' }, 'live_streams_one_live_per_host'),
      true,
    );
  });

  it('does not match when the constraint name differs', () => {
    assert.equal(
      isUniqueViolation({ ...UNIQUE, constraint_name: 'some_other_index' }, 'live_streams_one_live_per_host'),
      false,
    );
  });

  it('matches any 23505 when no constraint is given, even with a name present', () => {
    assert.equal(
      isUniqueViolation({ ...UNIQUE, constraint_name: 'live_block_patterns_unique' }),
      true,
    );
  });

  it('does not match a different Postgres code', () => {
    assert.equal(isUniqueViolation({ code: '23503' }), false);
    assert.equal(isUniqueViolation({ code: '42P01' }), false);
  });

  it('does not match an error with no code at all', () => {
    assert.equal(isUniqueViolation(new Error('boom')), false);
    assert.equal(isUniqueViolation({}), false);
  });

  it('finds the code one level down the cause chain (DrizzleQueryError wrap)', () => {
    const wrapped = new Error('drizzle failed');
    (wrapped as { cause?: unknown }).cause = UNIQUE;
    assert.equal(isUniqueViolation(wrapped), true);
  });

  it('finds the code two levels down the cause chain', () => {
    const inner = new Error('driver failed');
    (inner as { cause?: unknown }).cause = { ...UNIQUE, constraint_name: 'live_block_patterns_unique' };
    const outer = new Error('query failed');
    (outer as { cause?: unknown }).cause = inner;
    assert.equal(isUniqueViolation(outer, 'live_block_patterns_unique'), true);
  });

  it('does not match when only a deeper cause has the code but the constraint differs', () => {
    const inner = new Error('driver failed');
    (inner as { cause?: unknown }).cause = { ...UNIQUE, constraint_name: 'other_index' };
    const outer = new Error('query failed');
    (outer as { cause?: unknown }).cause = inner;
    assert.equal(isUniqueViolation(outer, 'live_streams_one_live_per_host'), false);
  });

  it('stops at a non-object cause instead of throwing', () => {
    const error = new Error('weird');
    (error as { cause?: unknown }).cause = '23505';
    assert.equal(isUniqueViolation(error), false);
  });

  it('returns false for null, undefined, and primitive inputs', () => {
    assert.equal(isUniqueViolation(null), false);
    assert.equal(isUniqueViolation(undefined), false);
    assert.equal(isUniqueViolation('23505'), false);
    assert.equal(isUniqueViolation(23505), false);
  });

  it('matches a 23505 with a constraint name but no constraint filter, and ignores a missing name', () => {
    // A bare 23505 with no constraint_name still counts when the caller
    // does not narrow by constraint — the code alone is the signal.
    assert.equal(isUniqueViolation({ code: '23505' }, 'live_streams_one_live_per_host'), false);
    assert.equal(isUniqueViolation({ code: '23505' }), true);
  });
});
