import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import type { RateCardContent } from '@/types';
import {
  RATE_CARD_STATUSES,
  defaultRateCardContent,
  rateCardContentSchema,
  validForPublish,
} from './content';

/**
 * Eighth test target in the repo (see docs/ROADMAP.md, Phase 8): the
 * server-side rate-card content rules in ./content — the zod schema that
 * gives the jsonb column its shape, and validForPublish, the gate that
 * decides whether a creator's card can go live. A schema that silently
 * drops a service name or zeroes a price blocks publishing; a gate that
 * lets a nameless or free service through publishes a broken card.
 * The DB layer itself is excluded: it needs a live database.
 */

describe('RATE_CARD_STATUSES', () => {
  it('is exactly the three lifecycle states', () => {
    assert.deepEqual([...RATE_CARD_STATUSES], ['draft', 'published', 'archived']);
  });
});

describe('rateCardContentSchema', () => {
  it('defaults an empty card to no services', () => {
    const parsed = rateCardContentSchema.parse({});
    assert.deepEqual(parsed.services, []);
    assert.equal(parsed.description, undefined);
    assert.equal(parsed.terms, undefined);
  });

  it('fills service defaults: empty name and zero price', () => {
    const parsed = rateCardContentSchema.parse({ services: [{}] });
    assert.equal(parsed.services.length, 1);
    assert.equal(parsed.services[0].name, '');
    assert.equal(parsed.services[0].price, 0);
    assert.equal(parsed.services[0].platform, undefined);
  });

  it('keeps every documented service field', () => {
    const parsed = rateCardContentSchema.parse({
      services: [
        {
          name: 'Instagram Reel',
          platform: 'Instagram',
          description: 'One 30s reel',
          deliverables: 'Reel + story',
          quantity: 2,
          price: 2500000,
          estimated_days: 7,
        },
      ],
    });
    assert.deepEqual(parsed.services[0], {
      name: 'Instagram Reel',
      platform: 'Instagram',
      description: 'One 30s reel',
      deliverables: 'Reel + story',
      quantity: 2,
      price: 2500000,
      estimated_days: 7,
    });
  });

  it('passes unknown keys through, like the old Go JSON blob did', () => {
    const parsed = rateCardContentSchema.parse({
      services: [{ name: 'Reel', price: 100, legacy_field: 'kept' }],
      custom_section: { anything: true },
    });
    assert.equal(
      (parsed.services[0] as unknown as Record<string, unknown>).legacy_field,
      'kept',
    );
    assert.deepEqual(
      (parsed as unknown as Record<string, unknown>).custom_section,
      { anything: true },
    );
  });

  it('fills addon defaults and keeps terms, links, and notes', () => {
    const parsed = rateCardContentSchema.parse({
      addons: [{}],
      terms: { payment_terms: '50% upfront', usage_rights: '30 days' },
      portfolio_links: ['https://example.com/work'],
      audience_insights: 'Mostly 18–24 in Jakarta',
      introduction: 'Hi, brands!',
      description: 'My rates',
      additional_notes: 'Replace the example prices',
    });
    assert.equal(parsed.addons?.length, 1);
    assert.equal(parsed.addons?.[0].name, '');
    assert.equal(parsed.addons?.[0].price, 0);
    assert.equal(parsed.terms?.payment_terms, '50% upfront');
    assert.equal(parsed.terms?.usage_rights, '30 days');
    assert.deepEqual(parsed.portfolio_links, ['https://example.com/work']);
    assert.equal(parsed.audience_insights, 'Mostly 18–24 in Jakarta');
    assert.equal(parsed.introduction, 'Hi, brands!');
    assert.equal(parsed.description, 'My rates');
    assert.equal(parsed.additional_notes, 'Replace the example prices');
  });

  it('rejects a non-array services value and a string price', () => {
    assert.throws(() => rateCardContentSchema.parse({ services: 'not-an-array' }));
    assert.throws(() =>
      rateCardContentSchema.parse({ services: [{ name: 'Reel', price: '2500000' }] }),
    );
    assert.throws(() => rateCardContentSchema.parse({ services: null }));
  });
});

describe('validForPublish', () => {
  const goodService = { name: 'Instagram Reel', price: 2500000 };

  it('accepts a card whose services are all named and priced above zero', () => {
    assert.equal(validForPublish({ services: [goodService] }), true);
    assert.equal(
      validForPublish({
        services: [goodService, { name: 'TikTok Video', price: 1 }],
      }),
      true,
    );
  });

  it('rejects an empty card and a missing services list', () => {
    assert.equal(validForPublish({ services: [] }), false);
    assert.equal(
      validForPublish({} as unknown as RateCardContent),
      false,
    );
  });

  it('rejects a negative price, like a zero price', () => {
    assert.equal(
      validForPublish({ services: [{ ...goodService, price: -100 }] }),
      false,
    );
  });

  it('rejects the whole card when any one service is unnamed or free', () => {
    assert.equal(
      validForPublish({
        services: [goodService, { name: '', price: 500000 }],
      }),
      false,
    );
    assert.equal(
      validForPublish({
        services: [goodService, { name: 'TikTok Video', price: 0 }],
      }),
      false,
    );
  });
});

describe('defaultRateCardContent', () => {
  it('is the one-click template: three named packages, publishable as-is', () => {
    const content = defaultRateCardContent();
    assert.equal(content.services.length, 3);
    assert.equal(validForPublish(content), true);
  });

  it('returns a fresh object per call so edits do not leak between cards', () => {
    const a = defaultRateCardContent();
    const b = defaultRateCardContent();
    a.services[0].price = 1;
    assert.equal(b.services[0].price, 2500000);
    assert.notEqual(a, b);
  });
});
