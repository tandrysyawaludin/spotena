import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  canSaveProfile,
  profileUsernameChange,
  shouldCheckProfileUsername,
} from './profileUsernameState';

const current = 'aisha_creates';

describe('profileUsernameChange', () => {
  it('treats the current name as unchanged, never taken by oneself', () => {
    assert.equal(
      profileUsernameChange({ currentUsername: current, candidate: current, availability: 'taken' }),
      'unchanged',
    );
    assert.equal(
      profileUsernameChange({ currentUsername: current, candidate: ' Aisha_Creates ', availability: null }),
      'unchanged',
    );
  });

  it('rejects empty, short, and overlong names before save', () => {
    for (const candidate of ['', 'ab', 'a'.repeat(33)]) {
      assert.equal(
        profileUsernameChange({ currentUsername: current, candidate, availability: 'available' }),
        'invalid',
      );
    }
  });

  it('rejects reserved app routes before save', () => {
    assert.equal(
      profileUsernameChange({ currentUsername: current, candidate: 'demo', availability: 'available' }),
      'reserved',
    );
  });

  it('is checking until a trusted answer arrives', () => {
    assert.equal(
      profileUsernameChange({ currentUsername: current, candidate: 'aisha_id', availability: null }),
      'checking',
    );
  });

  it('passes through taken / available / unknown for a valid new name', () => {
    for (const availability of ['taken', 'available', 'unknown'] as const) {
      assert.equal(
        profileUsernameChange({ currentUsername: current, candidate: 'aisha_id', availability }),
        availability,
      );
    }
  });
});

describe('shouldCheckProfileUsername', () => {
  it('checks only while editing a valid, changed name', () => {
    assert.equal(
      shouldCheckProfileUsername({ editing: true, currentUsername: current, candidate: 'aisha_id' }),
      true,
    );
    assert.equal(
      shouldCheckProfileUsername({ editing: false, currentUsername: current, candidate: 'aisha_id' }),
      false,
    );
    assert.equal(
      shouldCheckProfileUsername({ editing: true, currentUsername: current, candidate: current }),
      false,
    );
    assert.equal(
      shouldCheckProfileUsername({ editing: true, currentUsername: current, candidate: 'demo' }),
      false,
    );
    assert.equal(
      shouldCheckProfileUsername({ editing: true, currentUsername: current, candidate: '' }),
      false,
    );
  });
});

describe('canSaveProfile', () => {
  it('allows unchanged, available, and unknown (server decides)', () => {
    for (const change of ['unchanged', 'available', 'unknown'] as const) {
      assert.equal(canSaveProfile({ change, saving: false, uploading: false }), true);
    }
  });

  it('blocks invalid, reserved, taken, and still-checking names', () => {
    for (const change of ['invalid', 'reserved', 'taken', 'checking'] as const) {
      assert.equal(canSaveProfile({ change, saving: false, uploading: false }), false);
    }
  });

  it('blocks double-saves and saving mid-avatar-upload', () => {
    assert.equal(canSaveProfile({ change: 'unchanged', saving: true, uploading: false }), false);
    assert.equal(canSaveProfile({ change: 'available', saving: false, uploading: true }), false);
  });
});
