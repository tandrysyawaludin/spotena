import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  brandVerificationFormState,
  canSubmitBrandVerification,
  verificationStatusDisplay,
} from './brandVerificationState';

describe('brandVerificationFormState', () => {
  it('is loading before the first load settles', () => {
    assert.equal(
      brandVerificationFormState({ loading: true, loadFailed: false, hasLoaded: false }),
      'loading',
    );
  });

  it('is failed after a failed first load — never an editable blank form', () => {
    assert.equal(
      brandVerificationFormState({ loading: false, loadFailed: true, hasLoaded: false }),
      'failed',
    );
  });

  it('is ready once a load has succeeded', () => {
    assert.equal(
      brandVerificationFormState({ loading: false, loadFailed: false, hasLoaded: true }),
      'ready',
    );
  });

  it('stays ready through a reload failure so edits are not blanked', () => {
    assert.equal(
      brandVerificationFormState({ loading: false, loadFailed: true, hasLoaded: true }),
      'ready',
    );
  });
});

describe('canSubmitBrandVerification', () => {
  it('blocks submitting while loading or after a failed load', () => {
    assert.equal(canSubmitBrandVerification({ formState: 'loading', submitting: false }), false);
    assert.equal(canSubmitBrandVerification({ formState: 'failed', submitting: false }), false);
  });

  it('allows submitting a loaded form, but not twice at once', () => {
    assert.equal(canSubmitBrandVerification({ formState: 'ready', submitting: false }), true);
    assert.equal(canSubmitBrandVerification({ formState: 'ready', submitting: true }), false);
  });
});

describe('verificationStatusDisplay', () => {
  it('reads loading, not unverified, before the load settles', () => {
    assert.deepEqual(verificationStatusDisplay({ formState: 'loading', status: '' }), {
      kind: 'loading',
    });
  });

  it('reads unknown after a failed load', () => {
    assert.deepEqual(verificationStatusDisplay({ formState: 'failed', status: '' }), {
      kind: 'unknown',
    });
  });

  it('shows the loaded status', () => {
    assert.deepEqual(verificationStatusDisplay({ formState: 'ready', status: 'verified' }), {
      kind: 'known',
      status: 'verified',
    });
  });
});
