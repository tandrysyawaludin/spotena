import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { signerRoleFor } from './signerRole';

/**
 * Next test target in the repo (see docs/ROADMAP.md, Phase 15): which
 * side of a contract a user is on. `loadAuthorizedContract` in
 * `src/server/contracts/access.ts` gates every contract read, sign, and
 * delivery step on this — a wrong answer lets the wrong side sign, or
 * locks the right side out with a 403.
 *
 * Extracted from access.ts (which imports `server-only`, unresolvable by
 * the tsx test runner) into `src/lib/signerRole.ts`; the server module
 * re-exports it, so the behaviour tested here is the behaviour shipped.
 */

const BRAND = 'ab111111-1111-4111-8111-111111111111';
const INFLUENCER = '22222222-2222-4222-8222-222222222222';
const STRANGER = '33333333-3333-4333-8333-333333333333';

const CONTEXT = { brandId: BRAND, influencerId: INFLUENCER };

describe('signerRoleFor', () => {
  it('returns brand for the brand id', () => {
    assert.equal(signerRoleFor(CONTEXT, BRAND), 'brand');
  });

  it('returns influencer for the influencer id', () => {
    assert.equal(signerRoleFor(CONTEXT, INFLUENCER), 'influencer');
  });

  it('returns null for a user on neither side', () => {
    assert.equal(signerRoleFor(CONTEXT, STRANGER), null);
  });

  it('returns null for an empty user id', () => {
    assert.equal(signerRoleFor(CONTEXT, ''), null);
  });

  it('brand wins when both sides somehow carry the same id', () => {
    // A contract row should never have brandId === influencerId, but if
    // it does, the brand check runs first — pinned so a future reorder
    // does not silently flip which side the user lands on.
    const same = { brandId: BRAND, influencerId: BRAND };
    assert.equal(signerRoleFor(same, BRAND), 'brand');
  });

  it('does not match on a substring or a differently-cased id', () => {
    assert.equal(signerRoleFor(CONTEXT, BRAND.slice(0, 8)), null);
    assert.equal(signerRoleFor(CONTEXT, BRAND.toUpperCase()), null);
  });
});
