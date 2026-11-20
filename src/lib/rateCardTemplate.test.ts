import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { validForPublish } from '../server/rate-cards/content';
import { emptyRateCardContent, rateCardTemplateContent } from './rateCardTemplate';

/**
 * Second test target in the repo (see docs/ROADMAP.md, Phase 4): the
 * one-click rate-card template in ./rateCardTemplate — the 3 example
 * packages a creator starts from instead of a blank card. The key
 * user-facing invariant: a templated card must be publishable as-is
 * (every service named and priced above zero), while a genuinely blank
 * card must not be.
 */

describe('rateCardTemplateContent', () => {
  it('has the three documented example packages', () => {
    const content = rateCardTemplateContent();
    assert.equal(content.services.length, 3);
    assert.deepEqual(
      content.services.map((s) => s.name),
      ['Instagram Reel', 'TikTok Video', 'YouTube Dedicated Video'],
    );
    assert.deepEqual(
      content.services.map((s) => s.platform),
      ['Instagram', 'TikTok', 'YouTube'],
    );
  });

  it('prices every package above zero, matching the documented example rates', () => {
    const content = rateCardTemplateContent();
    assert.deepEqual(
      content.services.map((s) => s.price),
      [2500000, 2500000, 8000000],
    );
    for (const service of content.services) {
      assert.ok(service.price > 0);
      assert.equal(service.quantity, 1);
      assert.ok((service.estimated_days ?? 0) > 0);
      assert.ok(service.name.length > 0);
      assert.ok((service.description ?? '').length > 0);
      assert.ok((service.deliverables ?? '').length > 0);
    }
  });

  it('carries intro, terms, and a replace-the-prices note', () => {
    const content = rateCardTemplateContent();
    assert.ok((content.introduction ?? '').length > 0);
    assert.ok((content.terms?.payment_terms ?? '').length > 0);
    assert.ok((content.terms?.usage_rights ?? '').length > 0);
    assert.ok((content.additional_notes ?? '').includes('Replace the example prices'));
  });

  it('passes validForPublish — a templated card can publish as-is', () => {
    assert.equal(validForPublish(rateCardTemplateContent()), true);
  });

  it('returns a fresh object per call so edits do not leak between cards', () => {
    const a = rateCardTemplateContent();
    const b = rateCardTemplateContent();
    a.services[0].price = 1;
    assert.equal(b.services[0].price, 2500000);
    assert.notEqual(a, b);
  });
});

describe('emptyRateCardContent', () => {
  it('is genuinely blank and cannot publish', () => {
    const content = emptyRateCardContent();
    assert.deepEqual(content.services, []);
    assert.equal(validForPublish(content), false);
  });
});

describe('validForPublish', () => {
  it('rejects a service with no name or a zero price', () => {
    const template = rateCardTemplateContent();
    assert.equal(
      validForPublish({
        ...template,
        services: [{ ...template.services[0], name: '' }],
      }),
      false,
    );
    assert.equal(
      validForPublish({
        ...template,
        services: [{ ...template.services[0], price: 0 }],
      }),
      false,
    );
  });
});
