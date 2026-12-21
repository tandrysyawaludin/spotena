import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { publishFirstWarning, requestsPageState } from './requestsPageState';

describe('requestsPageState', () => {
  it('shows loading, not empty, before the first load finishes', () => {
    assert.equal(
      requestsPageState({ loading: true, loadFailed: false, requestCount: 0 }),
      'loading',
    );
  });

  it('shows the load error, not empty, when the load failed with no requests', () => {
    assert.equal(
      requestsPageState({ loading: false, loadFailed: true, requestCount: 0 }),
      'load-error',
    );
  });

  it('shows empty only after a successful load returned zero requests', () => {
    assert.equal(
      requestsPageState({ loading: false, loadFailed: false, requestCount: 0 }),
      'empty',
    );
  });

  it('keeps the list visible during a reload and after a reload failure', () => {
    assert.equal(
      requestsPageState({ loading: true, loadFailed: false, requestCount: 2 }),
      'list',
    );
    assert.equal(
      requestsPageState({ loading: false, loadFailed: true, requestCount: 1 }),
      'list',
    );
  });
});

describe('publishFirstWarning', () => {
  it('does not warn while the card list is still loading', () => {
    assert.equal(
      publishFirstWarning({ cardsLoading: true, cardsLoadFailed: false, publishedCount: 0 }),
      false,
    );
  });

  it('does not warn when the card load failed (unknown, not zero)', () => {
    assert.equal(
      publishFirstWarning({ cardsLoading: false, cardsLoadFailed: true, publishedCount: 0 }),
      false,
    );
  });

  it('warns only after a successful load with no published card', () => {
    assert.equal(
      publishFirstWarning({ cardsLoading: false, cardsLoadFailed: false, publishedCount: 0 }),
      true,
    );
    assert.equal(
      publishFirstWarning({ cardsLoading: false, cardsLoadFailed: false, publishedCount: 1 }),
      false,
    );
  });
});
