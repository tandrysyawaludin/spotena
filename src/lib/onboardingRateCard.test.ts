import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  parseRateCardStatuses,
  rateCardStepDisplay,
  rateCardStepState,
  shareKitDisplay,
} from './onboardingRateCard';

describe('rateCardStepState', () => {
  it('is none with no cards', () => {
    assert.equal(rateCardStepState([]), 'none');
  });

  it('is draft when only a draft exists — a draft is not done', () => {
    assert.equal(rateCardStepState([{ status: 'draft' }]), 'draft');
  });

  it('is published when a published card exists', () => {
    assert.equal(rateCardStepState([{ status: 'published' }]), 'published');
  });

  it('published wins over draft regardless of order', () => {
    assert.equal(
      rateCardStepState([{ status: 'draft' }, { status: 'published' }]),
      'published',
    );
    assert.equal(
      rateCardStepState([{ status: 'published' }, { status: 'draft' }]),
      'published',
    );
  });

  it('archived-only counts as none, so the creator is prompted again', () => {
    assert.equal(rateCardStepState([{ status: 'archived' }]), 'none');
    assert.equal(
      rateCardStepState([{ status: 'archived' }, { status: 'draft' }]),
      'draft',
    );
  });

  it('missing or unrecognised statuses never count as done', () => {
    assert.equal(rateCardStepState([{}, { status: null }, { status: 'weird' }]), 'none');
  });
});

describe('parseRateCardStatuses', () => {
  it('keeps string statuses and nulls the rest', () => {
    assert.deepEqual(
      parseRateCardStatuses({ rate_cards: [{ status: 'published' }, {}, { status: 3 }] }),
      [{ status: 'published' }, { status: null }, { status: null }],
    );
    assert.deepEqual(parseRateCardStatuses({ rate_cards: [] }), []);
  });

  it('treats a malformed payload as a failed load, not zero cards', () => {
    assert.equal(parseRateCardStatuses(null), null);
    assert.equal(parseRateCardStatuses([]), null);
    assert.equal(parseRateCardStatuses({}), null);
    assert.equal(parseRateCardStatuses({ rate_cards: 'published' }), null);
    assert.equal(parseRateCardStatuses({ rate_cards: [null] }), null);
  });
});

describe('rateCardStepDisplay / shareKitDisplay', () => {
  it('a failed load is unknown, never none', () => {
    assert.equal(rateCardStepDisplay(null), 'unknown');
    assert.equal(rateCardStepDisplay([]), 'none');
    assert.equal(rateCardStepDisplay([{ status: 'published' }]), 'published');
  });

  it('share kit shows only when published, unknowns get a retry state', () => {
    assert.equal(shareKitDisplay('published'), 'shown');
    assert.equal(shareKitDisplay('unknown'), 'unknown');
    assert.equal(shareKitDisplay('loading'), 'hidden');
    assert.equal(shareKitDisplay('none'), 'hidden');
    assert.equal(shareKitDisplay('draft'), 'hidden');
  });
});
