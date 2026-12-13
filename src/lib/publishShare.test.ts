import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { channelSharePath, channelShareUrl } from './publishShare';

describe('channelSharePath', () => {
  it('builds the channel path for a valid username', () => {
    assert.equal(channelSharePath('aisha_creates'), '/aisha_creates');
    assert.equal(channelSharePath('tandry-syawaludin'), '/tandry-syawaludin');
  });

  it('is null while auth state has no username yet', () => {
    assert.equal(channelSharePath(undefined), null);
    assert.equal(channelSharePath(null), null);
    assert.equal(channelSharePath(''), null);
  });

  it('is null for malformed usernames instead of a broken link', () => {
    assert.equal(channelSharePath('ab'), null); // below the 3-char floor
    assert.equal(channelSharePath('Has Caps'), null);
    assert.equal(channelSharePath('a/b'), null);
    assert.equal(channelSharePath('a'.repeat(33)), null); // above the 32-char cap
  });
});

describe('channelShareUrl', () => {
  it('joins origin and path into the copyable page link', () => {
    assert.equal(
      channelShareUrl('https://spotena.com', 'aisha_creates'),
      'https://spotena.com/aisha_creates',
    );
  });

  it('does not double the slash when the origin ends with one', () => {
    assert.equal(
      channelShareUrl('https://spotena.com/', 'aisha_creates'),
      'https://spotena.com/aisha_creates',
    );
  });

  it('is null without an origin or a valid username', () => {
    assert.equal(channelShareUrl('', 'aisha_creates'), null);
    assert.equal(channelShareUrl('https://spotena.com', undefined), null);
    assert.equal(channelShareUrl('https://spotena.com', 'Has Caps'), null);
  });
});
