import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  USERNAME_REGEX,
  canonicalizeUsernameCandidate,
  isValidUsernameCandidate,
  sanitizeUsernameCandidate,
  parseUsernameAvailability,
  usernameCandidateError,
  usernameSuggestions,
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

describe('canonicalizeUsernameCandidate / usernameCandidateError', () => {
  it('canonicalizes the way the server stores usernames', () => {
    assert.equal(canonicalizeUsernameCandidate('  Aisha_Creates '), 'aisha_creates');
    assert.equal(canonicalizeUsernameCandidate(''), '');
  });

  it('accepts an ordinary claimable name', () => {
    assert.equal(usernameCandidateError('aisha_creates'), null);
    assert.equal(usernameCandidateError('user-1'), null);
  });

  it('rejects reserved app routes before signup starts', () => {
    for (const reserved of ['demo', 'live', 'register', 'rate-calculator']) {
      assert.equal(usernameCandidateError(reserved), 'reserved');
    }
  });

  it('rejects invalid shapes instead of silently allocating another name', () => {
    for (const invalid of ['', 'ab', 'a'.repeat(33), 'Aisha', 'creator.one']) {
      assert.equal(usernameCandidateError(invalid), 'invalid');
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

describe('parseUsernameAvailability', () => {
  it('accepts an available/taken answer for the asked candidate', () => {
    assert.equal(
      parseUsernameAvailability({ username: 'aisha_creates', available: true }, 'aisha_creates'),
      'available',
    );
    assert.equal(
      parseUsernameAvailability({ username: 'aisha_creates', available: false }, 'aisha_creates'),
      'taken',
    );
  });

  it('ignores a stale answer for a name already edited away from', () => {
    assert.equal(
      parseUsernameAvailability({ username: 'old_name', available: false }, 'new_name'),
      null,
    );
  });

  it('treats malformed and error payloads as unknown, never as taken', () => {
    for (const payload of [null, undefined, 'taken', 42, {}, { error: 'boom' },
      { username: 'aisha_creates' }, { username: 'aisha_creates', available: 'yes' }]) {
      assert.equal(parseUsernameAvailability(payload, 'aisha_creates'), null);
    }
  });
});

describe('usernameSuggestions', () => {
  it('offers creator-style variants of a taken name', () => {
    assert.deepEqual(usernameSuggestions('aisha'), [
      'aisha_id',
      'aishaofficial',
      'getaisha',
      'aisha_official',
      'itsaisha',
      'aisha_real',
    ]);
  });

  it('never suggests the taken name itself, a duplicate, or a reserved route', () => {
    for (const candidate of ['aisha', 'demo_id', 'getaisha', 'a'.repeat(32)]) {
      const suggestions = usernameSuggestions(candidate);
      assert.equal(suggestions.includes(candidate), false);
      assert.equal(new Set(suggestions).size, suggestions.length);
      for (const suggestion of suggestions) {
        assert.equal(usernameCandidateError(suggestion), null);
      }
    }
  });

  it('truncates the base so long names stay within 32 chars', () => {
    const suggestions = usernameSuggestions('a'.repeat(32));
    assert.ok(suggestions.length > 0);
    for (const suggestion of suggestions) {
      assert.ok(suggestion.length <= 32, suggestion);
    }
  });

  it('returns nothing for an invalid candidate', () => {
    assert.deepEqual(usernameSuggestions(''), []);
    assert.deepEqual(usernameSuggestions('ab'), []);
    assert.deepEqual(usernameSuggestions('Aisha'), []);
  });
});
