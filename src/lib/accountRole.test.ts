import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  defaultHomeForRole,
  getActiveRole,
  homeForUser,
  loginPath,
  parseAccountRole,
  setActiveRole,
  userHasRole,
  userRoles,
} from './accountRole';

/**
 * Ninth test target in the repo (see docs/ROADMAP.md, Phase 9): the
 * account-role logic in ./accountRole — the wedge's front door for brands
 * vs creators. The role decides which dashboard a user lands on
 * (homeForUser), which role-gated UI they see (userHasRole / userRoles),
 * and where the login flow sends them (loginPath). A wrong default would
 * send a brand to the creator profile, or a creator into brand flows.
 *
 * getActiveRole reads localStorage on the client; the tests run in Node
 * (no window), so the server path is tested directly and the client path
 * through a minimal window stub installed per test.
 */

describe('parseAccountRole', () => {
  it("returns 'brand' only for the exact string 'brand'", () => {
    assert.equal(parseAccountRole('brand'), 'brand');
  });

  it("defaults everything else to 'influencer'", () => {
    assert.equal(parseAccountRole('influencer'), 'influencer');
    assert.equal(parseAccountRole(null), 'influencer');
    assert.equal(parseAccountRole(undefined), 'influencer');
    assert.equal(parseAccountRole(''), 'influencer');
  });

  it('is case-sensitive and exact — near-misses fall back to influencer', () => {
    // Pinned quirk: the check is `value === 'brand'`, so 'BRAND', 'Brand'
    // and 'brand ' all land on the creator default, not the brand flow.
    assert.equal(parseAccountRole('BRAND'), 'influencer');
    assert.equal(parseAccountRole('Brand'), 'influencer');
    assert.equal(parseAccountRole('brand '), 'influencer');
  });
});

describe('defaultHomeForRole', () => {
  it('sends brands to the brand dashboard and creators to their profile', () => {
    assert.equal(defaultHomeForRole('brand'), '/brand/dashboard');
    assert.equal(defaultHomeForRole('influencer'), '/profile');
  });
});

describe('userHasRole', () => {
  it('returns false with no user', () => {
    assert.equal(userHasRole(null, 'brand'), false);
    assert.equal(userHasRole(undefined, 'influencer'), false);
  });

  it('reads the roles array when present', () => {
    const user = { roles: ['brand'] };
    assert.equal(userHasRole(user, 'brand'), true);
    assert.equal(userHasRole(user, 'influencer'), false);
    assert.equal(userHasRole({ roles: ['brand', 'influencer'] }, 'influencer'), true);
  });

  it('lets the roles array win over account_type', () => {
    // A user whose roles list says influencer is not a brand even if the
    // legacy account_type column still says brand.
    assert.equal(userHasRole({ roles: ['influencer'], account_type: 'brand' }, 'brand'), false);
    assert.equal(userHasRole({ roles: ['influencer'], account_type: 'brand' }, 'influencer'), true);
  });

  it('falls back to account_type when the roles array is empty or absent', () => {
    assert.equal(userHasRole({ roles: [], account_type: 'brand' }, 'brand'), true);
    assert.equal(userHasRole({ account_type: 'influencer' }, 'influencer'), true);
    assert.equal(userHasRole({ account_type: 'influencer' }, 'brand'), false);
    assert.equal(userHasRole({}, 'brand'), false);
  });
});

describe('userRoles', () => {
  it('returns an empty list with no user', () => {
    assert.deepEqual(userRoles(null), []);
    assert.deepEqual(userRoles(undefined), []);
  });

  it('returns the roles array as-is when present', () => {
    assert.deepEqual(userRoles({ roles: ['brand', 'influencer'] }), ['brand', 'influencer']);
    assert.deepEqual(userRoles({ roles: ['influencer'] }), ['influencer']);
  });

  it('drops unknown roles instead of passing them through', () => {
    assert.deepEqual(userRoles({ roles: ['brand', 'admin', 'influencer'] }), ['brand', 'influencer']);
    assert.deepEqual(userRoles({ roles: ['admin'] }), []);
  });

  it('falls back to account_type when the roles array is empty or absent', () => {
    assert.deepEqual(userRoles({ roles: [], account_type: 'brand' }), ['brand']);
    assert.deepEqual(userRoles({ account_type: 'influencer' }), ['influencer']);
    assert.deepEqual(userRoles({ account_type: 'admin' }), []);
    assert.deepEqual(userRoles({}), []);
  });
});

describe('getActiveRole', () => {
  it('defaults to influencer with no user (server path, no window)', () => {
    assert.equal(getActiveRole(null), 'influencer');
  });

  it('uses account_type on the server path', () => {
    assert.equal(getActiveRole({ account_type: 'brand' }), 'brand');
    assert.equal(getActiveRole({ account_type: 'influencer' }), 'influencer');
  });

  it('uses the first role when account_type is absent (server path)', () => {
    assert.equal(getActiveRole({ roles: ['brand', 'influencer'] }), 'brand');
    assert.equal(getActiveRole({ roles: ['influencer', 'brand'] }), 'influencer');
  });
});

describe('getActiveRole with a stored role', () => {
  function installWindowStub(stored: string | null) {
    const store = new Map<string, string>();
    if (stored !== null) store.set('spotena_active_role', stored);
    const fakeWindow = {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => {
          store.set(key, value);
        },
      },
    };
    (globalThis as unknown as { window: unknown }).window = fakeWindow;
    return store;
  }

  function removeWindowStub() {
    delete (globalThis as unknown as { window?: unknown }).window;
  }

  it('honours a stored role the user actually has', () => {
    const store = installWindowStub('brand');
    try {
      assert.equal(
        getActiveRole({ roles: ['influencer', 'brand'], account_type: 'influencer' }),
        'brand',
      );
    } finally {
      removeWindowStub();
    }
    assert.equal(store.get('spotena_active_role'), 'brand');
  });

  it('ignores a stored role the user does not have', () => {
    installWindowStub('brand');
    try {
      // Stored 'brand' but the user only has the influencer role: fall back
      // to account_type instead of switching them into brand flows.
      assert.equal(
        getActiveRole({ roles: ['influencer'], account_type: 'influencer' }),
        'influencer',
      );
    } finally {
      removeWindowStub();
    }
  });

  it('honours a stored role when the user has no roles at all', () => {
    // Pinned quirk: with an empty roles list the stored role wins
    // unconditionally (`roles.length === 0 || roles.includes(stored)`),
    // so a signed-in user with no roles yet keeps their last choice.
    installWindowStub('brand');
    try {
      assert.equal(getActiveRole({ roles: [] }), 'brand');
    } finally {
      removeWindowStub();
    }
  });

  it('ignores a stored value that is not a role', () => {
    installWindowStub('admin');
    try {
      assert.equal(getActiveRole({ account_type: 'influencer' }), 'influencer');
    } finally {
      removeWindowStub();
    }
  });

  it('setActiveRole persists the role for the next render', () => {
    const store = installWindowStub(null);
    try {
      setActiveRole('brand');
      assert.equal(store.get('spotena_active_role'), 'brand');
      assert.equal(getActiveRole({ roles: ['brand', 'influencer'] }), 'brand');
    } finally {
      removeWindowStub();
    }
  });
});

describe('loginPath', () => {
  it('returns the plain login path with no role or next', () => {
    assert.equal(loginPath(''), '/login');
  });

  it('adds the role param when given', () => {
    assert.equal(loginPath('', 'brand'), '/login?role=brand');
    assert.equal(loginPath('', 'influencer'), '/login?role=influencer');
  });

  it('adds the next param when given', () => {
    assert.equal(loginPath('/profile'), '/login?next=%2Fprofile');
  });

  it('combines role and next', () => {
    assert.equal(loginPath('/brand/dashboard', 'brand'), '/login?role=brand&next=%2Fbrand%2Fdashboard');
  });
});

describe('homeForUser', () => {
  it('sends a signed-out user to the creator profile default', () => {
    assert.equal(homeForUser(null), '/profile');
  });

  it('sends brands to the brand dashboard and creators to their profile', () => {
    assert.equal(homeForUser({ account_type: 'brand' }), '/brand/dashboard');
    assert.equal(homeForUser({ account_type: 'influencer' }), '/profile');
    assert.equal(homeForUser({ roles: ['brand'] }), '/brand/dashboard');
  });
});
