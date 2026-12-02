import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { rateCardContentSchema, validForPublish } from '../server/rate-cards/content';
import { DEMO_PROFILE, DEMO_USERNAME, demoRateCardContent } from './demoChannel';
import { rateCardTemplateContent } from './rateCardTemplate';
import { isValidUsernameCandidate } from './username';

/**
 * Next test target in the repo (see docs/ROADMAP.md, Phase 12): the demo
 * channel in ./demoChannel — the seeded example creator page a brand can
 * open without an account. The key user-facing invariants: the demo persona
 * looks like a real channel (a valid username, a bio with a place and
 * platforms), and the demo rate card matches the one-click template exactly
 * (same packages, same prices) so the template page, the calculator, and
 * the demo all tell one consistent pricing story.
 */

describe('DEMO_PROFILE', () => {
  it('uses the documented demo username and keeps profile + constant in sync', () => {
    assert.equal(DEMO_USERNAME, 'aisha_creates');
    assert.equal(DEMO_PROFILE.username, DEMO_USERNAME);
  });

  it('is a valid username shape, so the demo looks like a real channel', () => {
    assert.equal(isValidUsernameCandidate(DEMO_USERNAME), true);
  });

  it('names the creator and places her in Jakarta with real platforms', () => {
    assert.equal(DEMO_PROFILE.displayName, 'Aisha Rahma');
    assert.ok(DEMO_PROFILE.bio.includes('Jakarta'));
    assert.ok(DEMO_PROFILE.bio.includes('52K'));
    assert.ok(DEMO_PROFILE.bio.includes('38K'));
    for (const platform of ['Instagram', 'TikTok', 'YouTube']) {
      assert.ok(DEMO_PROFILE.followers.includes(platform));
    }
  });
});

describe('demoRateCardContent', () => {
  it('matches the one-click template package for package, name/platform/price', () => {
    const demo = demoRateCardContent();
    const template = rateCardTemplateContent();
    assert.equal(demo.services.length, template.services.length);
    assert.deepEqual(
      demo.services.map((s) => [s.name, s.platform, s.price]),
      template.services.map((s) => [s.name, s.platform, s.price]),
    );
    assert.deepEqual(
      demo.services.map((s) => s.price),
      [2500000, 2500000, 8000000],
    );
  });

  it('passes the publish gate and the content schema — it renders as a real card', () => {
    const content = demoRateCardContent();
    assert.equal(validForPublish(content), true);
    assert.doesNotThrow(() => rateCardContentSchema.parse(content));
  });

  it('carries intro, terms, and a note that these are example prices', () => {
    const content = demoRateCardContent();
    assert.ok((content.introduction ?? '').length > 0);
    assert.ok((content.terms?.payment_terms ?? '').length > 0);
    assert.ok((content.terms?.usage_rights ?? '').length > 0);
    assert.ok((content.additional_notes ?? '').includes('Example prices'));
  });

  it('returns a fresh object per call so edits do not leak between renders', () => {
    const a = demoRateCardContent();
    const b = demoRateCardContent();
    a.services[0].price = 1;
    assert.equal(b.services[0].price, 2500000);
    assert.notEqual(a, b);
  });
});
