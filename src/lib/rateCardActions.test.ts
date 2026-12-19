import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { rateCardActionConfirmKey } from './rateCardActions';

describe('rateCardActionConfirmKey', () => {
  it('always asks before deleting a card', () => {
    assert.equal(rateCardActionConfirmKey('delete', false), 'rateCards.deleteConfirm');
    assert.equal(rateCardActionConfirmKey('delete', true), 'rateCards.deleteConfirm');
  });

  it('always asks before archiving a card', () => {
    assert.equal(rateCardActionConfirmKey('archive', false), 'rateCards.archiveConfirm');
    assert.equal(rateCardActionConfirmKey('archive', true), 'rateCards.archiveConfirm');
  });

  it('asks before duplicating only when unsaved edits would be left behind', () => {
    assert.equal(
      rateCardActionConfirmKey('duplicate', true),
      'rateCards.duplicateDirtyConfirm',
    );
    assert.equal(rateCardActionConfirmKey('duplicate', false), null);
  });
});
