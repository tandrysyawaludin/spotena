import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { canRestoreRateCard } from './rateCardRestore';

describe('canRestoreRateCard', () => {
  it('allows restoring an archived card', () => {
    assert.equal(canRestoreRateCard('archived'), true);
  });

  it('does not offer restore on a draft or published card', () => {
    assert.equal(canRestoreRateCard('draft'), false);
    assert.equal(canRestoreRateCard('published'), false);
  });

  it('treats missing or unknown statuses as not restorable', () => {
    assert.equal(canRestoreRateCard(null), false);
    assert.equal(canRestoreRateCard(undefined), false);
    assert.equal(canRestoreRateCard(''), false);
    assert.equal(canRestoreRateCard('ARCHIVED'), false);
  });
});
