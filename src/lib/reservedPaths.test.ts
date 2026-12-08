import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  RESERVED_REDIRECTS,
  RESERVED_USERNAMES,
  isReservedUsername as isClientReservedUsername,
} from './reservedPaths';
import {
  RESERVED_REDIRECTS as SERVER_RESERVED_REDIRECTS,
  RESERVED_USERNAMES as SERVER_RESERVED_USERNAMES,
  isReservedUsername,
} from '../server/users/reserved-paths';

/**
 * Third test target in the repo (see docs/ROADMAP.md, Phase 4), second
 * file: the reserved-username guard. The client list in ./reservedPaths
 * and the server list in ../server/users/reserved-paths are hand-duplicated
 * — and drift already happened once (2026-11-16: the server list was
 * missing `how-much-to-charge`). These tests pin the invariant: both lists
 * identical, every app route and SEO page reserved, so no creator can ever
 * claim a name that collides with a route.
 */

const SEO_TOOL_AND_GUIDE_SLUGS = [
  'rate-card-template',
  'rate-calculator',
  'rate-card-guide',
  'how-much-to-charge',
  'rate-card-screenshot',
  'live-chat-moderation',
  'demo',
];

describe('reserved username lists', () => {
  it('client and server lists are identical — no drift', () => {
    assert.deepEqual(
      [...RESERVED_USERNAMES].sort(),
      [...SERVER_RESERVED_USERNAMES].sort(),
    );
    assert.deepEqual(RESERVED_REDIRECTS, SERVER_RESERVED_REDIRECTS);
  });

  it('reserves every SEO tool/guide slug and the demo channel', () => {
    for (const slug of SEO_TOOL_AND_GUIDE_SLUGS) {
      assert.ok(RESERVED_USERNAMES.has(slug), `${slug} must be reserved`);
      assert.ok(
        SERVER_RESERVED_USERNAMES.has(slug),
        `${slug} must be reserved server-side`,
      );
    }
  });

  it('reserves the auth and account routes a creator must never claim', () => {
    for (const slug of ['login', 'register', 'profile', 'admin', 'brand', 'api']) {
      assert.ok(RESERVED_USERNAMES.has(slug), `${slug} must be reserved`);
    }
  });

  it('every redirect key is itself a reserved username', () => {
    for (const key of Object.keys(RESERVED_REDIRECTS)) {
      assert.ok(
        RESERVED_USERNAMES.has(key),
        `redirect key ${key} must be reserved`,
      );
    }
  });

  it('every redirect target is a non-empty internal path', () => {
    for (const [key, target] of Object.entries(RESERVED_REDIRECTS)) {
      assert.ok(target.length > 0, `${key} redirect must not be empty`);
      assert.ok(target.startsWith('/'), `${key} redirect must be internal`);
    }
    assert.equal(RESERVED_REDIRECTS.live, '/');
  });
});

describe('isReservedUsername', () => {
  it('matches reserved names exactly', () => {
    assert.equal(isReservedUsername('admin'), true);
    assert.equal(isReservedUsername('rate-calculator'), true);
    assert.equal(isReservedUsername('demo'), true);
  });

  it('is case-insensitive and trims whitespace', () => {
    assert.equal(isReservedUsername('Admin'), true);
    assert.equal(isReservedUsername('  LOGIN '), true);
  });

  it('does not reserve ordinary creator names', () => {
    assert.equal(isReservedUsername('aisha_creates'), false);
    assert.equal(isReservedUsername('tandry_syawaludin'), false);
    assert.equal(isReservedUsername(''), false);
  });

  it('client helper agrees with the server helper', () => {
    for (const name of ['demo', ' Admin ', 'aisha_creates', '']) {
      assert.equal(isClientReservedUsername(name), isReservedUsername(name));
    }
  });
});
