import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { rateCardsPageState } from './rateCardsPageState';

describe('rateCardsPageState', () => {
  it('shows loading, not empty, before the first load finishes', () => {
    assert.equal(
      rateCardsPageState({ loading: true, loadFailed: false, cardCount: 0 }),
      'loading',
    );
  });

  it('shows the load error, not empty, when the load failed with no cards', () => {
    assert.equal(
      rateCardsPageState({ loading: false, loadFailed: true, cardCount: 0 }),
      'load-error',
    );
  });

  it('shows empty only after a successful load returned zero cards', () => {
    assert.equal(
      rateCardsPageState({ loading: false, loadFailed: false, cardCount: 0 }),
      'empty',
    );
  });

  it('keeps the list visible during a reload', () => {
    assert.equal(
      rateCardsPageState({ loading: true, loadFailed: false, cardCount: 2 }),
      'list',
    );
  });

  it('keeps the list visible when a reload fails', () => {
    assert.equal(
      rateCardsPageState({ loading: false, loadFailed: true, cardCount: 1 }),
      'list',
    );
  });
});
