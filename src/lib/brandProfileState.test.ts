import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  brandProfileFormState,
  canSaveBrandProfile,
  completionDisplay,
} from './brandProfileState';

describe('brandProfileFormState', () => {
  it('is loading before the first load settles', () => {
    assert.equal(
      brandProfileFormState({ loading: true, loadFailed: false, hasLoaded: false }),
      'loading',
    );
  });

  it('is failed after a failed first load — never an editable blank form', () => {
    assert.equal(
      brandProfileFormState({ loading: false, loadFailed: true, hasLoaded: false }),
      'failed',
    );
  });

  it('is ready once a load has succeeded', () => {
    assert.equal(
      brandProfileFormState({ loading: false, loadFailed: false, hasLoaded: true }),
      'ready',
    );
  });

  it('stays ready through a reload failure so edits are not blanked', () => {
    assert.equal(
      brandProfileFormState({ loading: false, loadFailed: true, hasLoaded: true }),
      'ready',
    );
  });
});

describe('canSaveBrandProfile', () => {
  it('blocks saving while loading or after a failed load', () => {
    assert.equal(canSaveBrandProfile({ formState: 'loading', saving: false }), false);
    assert.equal(canSaveBrandProfile({ formState: 'failed', saving: false }), false);
  });

  it('allows saving a loaded form, but not twice at once', () => {
    assert.equal(canSaveBrandProfile({ formState: 'ready', saving: false }), true);
    assert.equal(canSaveBrandProfile({ formState: 'ready', saving: true }), false);
  });
});

describe('completionDisplay', () => {
  it('reads loading, not blank, before the load settles', () => {
    assert.deepEqual(completionDisplay({ formState: 'loading', completion: '' }), {
      kind: 'loading',
    });
  });

  it('reads unknown after a failed load', () => {
    assert.deepEqual(completionDisplay({ formState: 'failed', completion: '' }), {
      kind: 'unknown',
    });
  });

  it('shows the loaded completion value', () => {
    assert.deepEqual(completionDisplay({ formState: 'ready', completion: 'complete' }), {
      kind: 'known',
      completion: 'complete',
    });
  });
});
