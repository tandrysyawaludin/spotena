import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  markChannelShared,
  onboardingDismissedKey,
  onboardingSharedKey,
} from './onboardingShared';

describe('onboarding keys', () => {
  it('keeps the original shared-key format so progress carries over', () => {
    assert.equal(
      onboardingSharedKey('aisha_creates'),
      'spotena:onboarding:shared:aisha_creates',
    );
  });

  it('keeps the original dismissed-key format', () => {
    assert.equal(
      onboardingDismissedKey('aisha_creates'),
      'spotena:onboarding:dismissed:aisha_creates',
    );
  });
});

describe('markChannelShared', () => {
  it('writes the shared flag and broadcasts the change', () => {
    const writes: Array<[string, string]> = [];
    let dispatched = 0;
    const ok = markChannelShared(
      'aisha_creates',
      { setItem: (key, value) => writes.push([key, value]) },
      () => {
        dispatched += 1;
      },
    );
    assert.equal(ok, true);
    assert.deepEqual(writes, [['spotena:onboarding:shared:aisha_creates', '1']]);
    assert.equal(dispatched, 1);
  });

  it('is a no-op for a missing username', () => {
    let wrote = false;
    const storage = {
      setItem: () => {
        wrote = true;
      },
    };
    assert.equal(markChannelShared(undefined, storage), false);
    assert.equal(markChannelShared(null, storage), false);
    assert.equal(markChannelShared('', storage), false);
    assert.equal(wrote, false);
  });

  it('is a no-op for a malformed username', () => {
    let wrote = false;
    const ok = markChannelShared('Not A Username!', {
      setItem: () => {
        wrote = true;
      },
    });
    assert.equal(ok, false);
    assert.equal(wrote, false);
  });

  it('never throws when storage is unavailable', () => {
    const ok = markChannelShared('aisha_creates', {
      setItem: () => {
        throw new Error('quota');
      },
    });
    assert.equal(ok, false);
  });
});
