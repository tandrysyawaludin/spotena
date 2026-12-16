import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { publishReadiness, updateLeavesCardPublished } from './publishReadiness';
import { rateCardTemplateContent } from './rateCardTemplate';

describe('publishReadiness', () => {
  it('is ready when every package is named and priced', () => {
    assert.deepEqual(
      publishReadiness([
        { name: 'Instagram Reel', price: 2_500_000 },
        { name: 'TikTok Video', price: 2_500_000 },
      ]),
      { ready: true, packageCount: 2, missingNameCount: 0, missingPriceCount: 0 },
    );
  });

  it('the one-click template is ready as-is', () => {
    assert.equal(publishReadiness(rateCardTemplateContent().services).ready, true);
  });

  it('an empty or missing package list is not ready', () => {
    for (const services of [[], null, undefined]) {
      assert.deepEqual(publishReadiness(services), {
        ready: false,
        packageCount: 0,
        missingNameCount: 0,
        missingPriceCount: 0,
      });
    }
  });

  it('counts packages missing a name, whitespace included', () => {
    const result = publishReadiness([
      { name: '', price: 100 },
      { name: '   ', price: 100 },
      { name: null, price: 100 },
      { price: 100 },
      { name: 'Story', price: 100 },
    ]);
    assert.equal(result.ready, false);
    assert.equal(result.missingNameCount, 4);
    assert.equal(result.missingPriceCount, 0);
  });

  it('counts packages missing a price above zero', () => {
    const result = publishReadiness([
      { name: 'Reel', price: 0 },
      { name: 'Story', price: -5 },
      { name: 'Live', price: Number.NaN },
      { name: 'Post', price: null },
      { name: 'Video' },
      { name: 'Short', price: 1 },
    ]);
    assert.equal(result.ready, false);
    assert.equal(result.missingPriceCount, 5);
    assert.equal(result.missingNameCount, 0);
  });

  it('a package missing both counts in both, and one bad package blocks all', () => {
    const result = publishReadiness([
      { name: 'Reel', price: 100 },
      { name: '', price: 0 },
    ]);
    assert.deepEqual(result, {
      ready: false,
      packageCount: 2,
      missingNameCount: 1,
      missingPriceCount: 1,
    });
  });
});

describe('updateLeavesCardPublished', () => {
  it('publishing a draft leaves it live', () => {
    assert.equal(updateLeavesCardPublished('draft', 'published'), true);
  });

  it('saving an already-published card (no status in the request) leaves it live', () => {
    assert.equal(updateLeavesCardPublished('published', undefined), true);
    assert.equal(updateLeavesCardPublished('published', null), true);
    assert.equal(updateLeavesCardPublished('published', 'published'), true);
  });

  it('archiving a published card takes it offline, so the gate lifts', () => {
    assert.equal(updateLeavesCardPublished('published', 'archived'), false);
  });

  it('draft and archived edits are not live', () => {
    assert.equal(updateLeavesCardPublished('draft', undefined), false);
    assert.equal(updateLeavesCardPublished('draft', 'draft'), false);
    assert.equal(updateLeavesCardPublished('archived', undefined), false);
    assert.equal(updateLeavesCardPublished(null, undefined), false);
    assert.equal(updateLeavesCardPublished(undefined, undefined), false);
  });
});
