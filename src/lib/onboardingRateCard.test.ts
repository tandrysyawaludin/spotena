import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { rateCardStepState } from './onboardingRateCard';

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
