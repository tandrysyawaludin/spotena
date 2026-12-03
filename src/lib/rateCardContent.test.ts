import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { parseRateCardContent } from './rateCardContent';

/**
 * Next test target in the repo (see docs/ROADMAP.md, Phase 13): the
 * client-side parse of a rate card's stored content in ./rateCardContent.
 * Both the editor (RateCardEditor's initial state) and the read-only
 * snapshot display render from this parse, so a parse that drops services
 * shows a creator an empty card, and a parse that throws crashes the page.
 * The key invariants: anything that is not a usable card becomes the empty
 * card { services: [] }, a usable card passes through untouched, and the
 * function never throws.
 */

describe('parseRateCardContent', () => {
  it('returns the empty card for null and undefined', () => {
    assert.deepEqual(parseRateCardContent(null), { services: [] });
    assert.deepEqual(parseRateCardContent(undefined), { services: [] });
  });

  it('returns an empty services list for numbers and booleans', () => {
    assert.deepEqual(parseRateCardContent(42), { services: [] });
    assert.deepEqual(parseRateCardContent(true), { services: [] });
  });

  it('returns an empty services list for array input (spread quirk pinned)', () => {
    // An array spreads its elements into indexed keys, like the JSON
    // string-scalar case below — but services is still the empty card.
    const result = parseRateCardContent([{ name: 'Reel' }]);
    assert.deepEqual(result.services, []);
    assert.deepEqual((result as unknown as Record<string, unknown>)[0], { name: 'Reel' });
  });

  it('passes an object card through and keeps its other fields', () => {
    const card = {
      introduction: 'Hi, brands!',
      services: [{ name: 'Instagram Reel', price: 2500000 }],
      terms: { payment_terms: '50% upfront' },
    };
    assert.deepEqual(parseRateCardContent(card), card);
  });

  it('returns an empty services list when services is not an array', () => {
    assert.deepEqual(parseRateCardContent({ services: 'Reel' }), { services: [] });
    assert.deepEqual(parseRateCardContent({ services: { name: 'Reel' } }), {
      services: [],
    });
  });

  it('fills in an empty services list for an object without one', () => {
    assert.deepEqual(parseRateCardContent({ introduction: 'Hi' }), {
      introduction: 'Hi',
      services: [],
    });
  });

  it('parses a JSON string card the same as the object form', () => {
    const card = { services: [{ name: 'TikTok Video', price: 2500000 }] };
    assert.deepEqual(parseRateCardContent(JSON.stringify(card)), card);
  });

  it('returns an empty services list for invalid JSON, JSON null, and JSON scalars', () => {
    assert.deepEqual(parseRateCardContent('not json'), { services: [] });
    assert.deepEqual(parseRateCardContent('null'), { services: [] });
    assert.deepEqual(parseRateCardContent('123'), { services: [] });
    // A JSON string scalar spreads its characters into indexed keys
    // (normalizeContent spreads whatever JSON.parse returns), but the
    // services list — the part the editor and snapshot display read — is
    // still the empty card. Pinned, not fixed: no service is ever invented.
    const scalar = parseRateCardContent('"hello"');
    assert.deepEqual(scalar.services, []);
    assert.equal((scalar as unknown as Record<string, unknown>)[0], 'h');
  });

  it('returns the empty card for a JSON string whose services is not an array', () => {
    assert.deepEqual(parseRateCardContent('{"services":"Reel"}'), { services: [] });
  });

  it('never throws, including on the JSON-null string the parser catches', () => {
    // 'null' parses to null, and reading .services off null throws inside
    // normalizeContent — but the string branch's try/catch swallows it and
    // returns the empty card, so the render never crashes. Pinned, not
    // fixed: the empty card is the safe answer for a null blob.
    assert.doesNotThrow(() => parseRateCardContent('null'));
    assert.deepEqual(parseRateCardContent('null'), { services: [] });
  });

  it('does not mutate its input', () => {
    const card = { services: [{ name: 'Reel', price: 2500000 }] };
    const snapshot = structuredClone(card);
    parseRateCardContent(card);
    assert.deepEqual(card, snapshot);
  });
});
