import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  showCompleteProfileBanner,
  verificationStatusDisplay,
} from './brandDashboardState';

describe('showCompleteProfileBanner', () => {
  it('stays hidden while the profile is still loading', () => {
    assert.equal(
      showCompleteProfileBanner({ loading: true, loadFailed: false, completion: '' }),
      false,
    );
  });

  it('stays hidden when the load failed — unknown is not incomplete', () => {
    assert.equal(
      showCompleteProfileBanner({ loading: false, loadFailed: true, completion: '' }),
      false,
    );
  });

  it('shows after a successful load says the profile is incomplete', () => {
    assert.equal(
      showCompleteProfileBanner({ loading: false, loadFailed: false, completion: 'incomplete' }),
      true,
    );
  });

  it('stays hidden for a complete profile', () => {
    assert.equal(
      showCompleteProfileBanner({ loading: false, loadFailed: false, completion: 'complete' }),
      false,
    );
  });

  it('stays hidden when a successful load returned no completion value', () => {
    assert.equal(
      showCompleteProfileBanner({ loading: false, loadFailed: false, completion: '' }),
      false,
    );
  });
});

describe('verificationStatusDisplay', () => {
  it('reports loading, not unverified, before the load finishes', () => {
    assert.deepEqual(
      verificationStatusDisplay({ loading: true, loadFailed: false, verificationStatus: '' }),
      { kind: 'loading' },
    );
  });

  it('reports unknown after a failed load', () => {
    assert.deepEqual(
      verificationStatusDisplay({ loading: false, loadFailed: true, verificationStatus: '' }),
      { kind: 'unknown' },
    );
  });

  it('reports unknown when a successful load returned no status', () => {
    assert.deepEqual(
      verificationStatusDisplay({ loading: false, loadFailed: false, verificationStatus: '' }),
      { kind: 'unknown' },
    );
  });

  it('passes a known status through, even during a reload', () => {
    assert.deepEqual(
      verificationStatusDisplay({ loading: true, loadFailed: false, verificationStatus: 'verified' }),
      { kind: 'known', status: 'verified' },
    );
  });
});
