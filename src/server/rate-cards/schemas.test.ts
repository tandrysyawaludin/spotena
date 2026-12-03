import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  approveRateCardRequestSchema,
  createRateCardRequestSchema,
  rateCardBodySchema,
  updateRateCardRequestSchema,
} from './schemas';

/**
 * Next test target in the repo (see docs/ROADMAP.md, Phase 13): the
 * request-body schemas for the rate-card and rate-card-request endpoints in
 * ./schemas. These are the publish path's server-side gate: every create /
 * update / approve call is parsed here first. A schema that lets a bad body
 * through breaks the publish gate; one that rejects a good body blocks
 * publishing. The key invariants: only the three real statuses pass, a
 * string price is rejected (never coerced), the validity date is accepted
 * for compatibility but never trusted as a publish input, and the request
 * schemas require a real brief / card id while defaulting the optional
 * message fields to ''.
 */

describe('rateCardBodySchema', () => {
  it('accepts an empty body — every field is optional', () => {
    const result = rateCardBodySchema.safeParse({});
    assert.equal(result.success, true);
    assert.deepEqual(result.data, {});
  });

  it('passes a full valid body through unchanged', () => {
    const body = {
      title: 'My rates',
      currency: 'IDR',
      status: 'published',
      content: { services: [{ name: 'Instagram Reel', price: 2500000 }] },
      validity_date: '2026-06-01',
      use_template: true,
    };
    const result = rateCardBodySchema.safeParse(body);
    assert.equal(result.success, true);
    assert.deepEqual(result.data, body);
  });

  it('accepts each of the three real statuses and rejects anything else', () => {
    for (const status of ['draft', 'published', 'archived'] as const) {
      assert.equal(rateCardBodySchema.safeParse({ status }).success, true);
    }
    const bad = rateCardBodySchema.safeParse({ status: 'live' });
    assert.equal(bad.success, false);
  });

  it('accepts a validity date string or null, and missing is fine', () => {
    assert.equal(
      rateCardBodySchema.safeParse({ validity_date: '2026-06-01' }).success,
      true,
    );
    const nulled = rateCardBodySchema.safeParse({ validity_date: null });
    assert.equal(nulled.success, true);
    assert.equal(nulled.data?.validity_date, null);
    assert.equal(rateCardBodySchema.safeParse({}).success, true);
  });

  it('rejects a string price instead of coercing it', () => {
    const result = rateCardBodySchema.safeParse({
      content: { services: [{ name: 'Reel', price: '2500000' }] },
    });
    assert.equal(result.success, false);
  });

  it('defaults an empty content object to an empty services list', () => {
    const result = rateCardBodySchema.safeParse({ content: {} });
    assert.equal(result.success, true);
    assert.deepEqual(result.data?.content, { services: [] });
  });

  it('keeps unknown content keys (the old Go JSON-blob pass-through)', () => {
    const result = rateCardBodySchema.safeParse({
      content: { services: [], legacy_field: 'kept' },
    });
    assert.equal(result.success, true);
    assert.equal(
      (result.data?.content as Record<string, unknown>).legacy_field,
      'kept',
    );
  });

  it('strips unknown top-level keys and rejects a non-boolean use_template', () => {
    const result = rateCardBodySchema.safeParse({ surprise: 1, title: 'T' });
    assert.equal(result.success, true);
    assert.deepEqual(result.data, { title: 'T' });
    assert.equal(rateCardBodySchema.safeParse({ use_template: 'yes' }).success, false);
  });
});

describe('createRateCardRequestSchema', () => {
  it('requires a non-empty campaign brief', () => {
    assert.equal(
      createRateCardRequestSchema.safeParse({ campaign_brief: 'Launch our serum' })
        .success,
      true,
    );
    assert.equal(createRateCardRequestSchema.safeParse({ campaign_brief: '' }).success, false);
    assert.equal(createRateCardRequestSchema.safeParse({}).success, false);
  });
});

describe('updateRateCardRequestSchema', () => {
  it('defaults an absent brief to an empty string', () => {
    const result = updateRateCardRequestSchema.safeParse({});
    assert.equal(result.success, true);
    assert.deepEqual(result.data, { campaign_brief: '' });
  });

  it('keeps a supplied brief', () => {
    const result = updateRateCardRequestSchema.safeParse({ campaign_brief: 'New angle' });
    assert.equal(result.success, true);
    assert.deepEqual(result.data, { campaign_brief: 'New angle' });
  });
});

describe('approveRateCardRequestSchema', () => {
  it('requires a non-empty rate card id', () => {
    assert.equal(approveRateCardRequestSchema.safeParse({}).success, false);
    assert.equal(
      approveRateCardRequestSchema.safeParse({ rate_card_id: '' }).success,
      false,
    );
  });

  it('defaults the influencer message to an empty string', () => {
    const result = approveRateCardRequestSchema.safeParse({ rate_card_id: 'abc-123' });
    assert.equal(result.success, true);
    assert.deepEqual(result.data, { rate_card_id: 'abc-123', influencer_message: '' });
  });

  it('keeps a supplied influencer message', () => {
    const result = approveRateCardRequestSchema.safeParse({
      rate_card_id: 'abc-123',
      influencer_message: 'Happy to work together!',
    });
    assert.equal(result.success, true);
    assert.deepEqual(result.data, {
      rate_card_id: 'abc-123',
      influencer_message: 'Happy to work together!',
    });
  });
});
