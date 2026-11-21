import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  USERNAME_REGEX,
  isValidUsernameCandidate,
  sanitizeUsernameCandidate,
} from './username';

/**
 * Third test target in the repo (see docs/ROADMAP.md, Phase 4): the
 * username claim flow in ./username — the wedge's front door
 * (ClaimUsernameBox on the homepage, /register?username= pre-fill).
 * The key user-facing invariants: what a creator types is sanitized to a
 * usable username instead of erroring, and the client shape stays in sync
 * with the server regex (see the sync comment in ./username).
 */

describe('sanitizeUsernameCandidate', () => {
  it('lowercases and strips characters that cannot be in a username', () => {
    assert.equal(sanitizeUsernameCandidate('Aisha Rahma'), 'aisharahma');
    assert.equal(sanitizeUsernameCandidate('Creator.One'), 'creatorone');
    assert.equal(sanitizeUsernameCandidate('@brand_handle!'), 'brand_handle');
  });

  it('keeps letters, digits, underscores, and hyphens', () => {
    assert.equal(sanitizeUsernameCandidate('user-1_name'), 'user-1_name');
    assert.equal(sanitizeUsernameCandidate('a_b-c9'), 'a_b-c9');
  });

  it('trims surrounding whitespace', () => {
    assert.equal(sanitizeUsernameCandidate('  tandry  '), 'tandry');
  });

  it('caps the result at 32 characters', () => {
    const long = sanitizeUsernameCandidate('a'.repeat(40));
    assert.equal(long.length, 32);
    assert.equal(long, 'a'.repeat(32));
  });

  it('returns an empty string for empty or fully-invalid input', () => {
    assert.equal(sanitizeUsernameCandidate(''), '');
    assert.equal(sanitizeUsernameCandidate('   '), '');
    assert.equal(sanitizeUsernameCandidate('!!!'), '');
  });
});

describe('isValidUsernameCandidate', () => {
  it('accepts 3–32 chars of [a-z0-9_-]', () => {
    assert.equal(isValidUsernameCandidate('abc'), true);
    assert.equal(isValidUsernameCandidate('aisha_creates'), true);
    assert.equal(isValidUsernameCandidate('user-1'), true);
    assert.equal(isValidUsernameCandidate('a'.repeat(32)), true);
  });

  it('rejects too-short, too-long, and out-of-charset candidates', () => {
    assert.equal(isValidUsernameCandidate(''), false);
    assert.equal(isValidUsernameCandidate('ab'), false);
    assert.equal(isValidUsernameCandidate('a'.repeat(33)), false);
    assert.equal(isValidUsernameCandidate('Aisha'), false);
    assert.equal(isValidUsernameCandidate('aisha rahma'), false);
    assert.equal(isValidUsernameCandidate('creator.one'), false);
    assert.equal(isValidUsernameCandidate('@brand'), false);
  });

  it('agrees with sanitizeUsernameCandidate on real claim-box input', () => {
    // What the claim box actually does: sanitize first, then validate.
    for (const raw of ['Aisha Rahma', 'tandry_syawaludin', 'ab', '!!!']) {
      const sanitized = sanitizeUsernameCandidate(raw);
      assert.equal(isValidUsernameCandidate(sanitized), sanitized.length >= 3);
    }
  });
});

describe('USERNAME_REGEX', () => {
  it('matches the documented server shape: lowercase, 3–32 chars, [a-z0-9_-]', () => {
    // Mirrors USERNAME_REGEX in src/server/auth/username.ts — keep both in
    // sync. The server module imports the DB client, so it cannot be
    // imported by this test; the source string is the guard instead.
    assert.equal(USERNAME_REGEX.source, '^[a-z0-9_-]+$');
    assert.equal(USERNAME_REGEX.test('aisha_creates'), true);
    assert.equal(USERNAME_REGEX.test('Aisha'), false);
  });
});
