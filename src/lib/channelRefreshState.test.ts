import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { parseChannelProfile, parseChannelStream } from './channelRefreshState';

describe('parseChannelProfile', () => {
  it('keeps a well-formed user', () => {
    const user = { id: 'u1', username: 'aisha', bio: 'hi' };
    assert.deepEqual(parseChannelProfile({ user }), user);
  });

  it('treats a malformed payload as a failed load, not a missing profile', () => {
    assert.equal(parseChannelProfile(null), null);
    assert.equal(parseChannelProfile([]), null);
    assert.equal(parseChannelProfile({}), null);
    assert.equal(parseChannelProfile({ user: null }), null);
    assert.equal(parseChannelProfile({ user: { username: 'aisha' } }), null);
    assert.equal(parseChannelProfile({ user: { id: 'u1', username: '' } }), null);
    assert.equal(parseChannelProfile({ user: { id: 3, username: 'aisha' } }), null);
  });
});

describe('parseChannelStream', () => {
  it('accepts stream: null as a real not-live answer', () => {
    assert.deepEqual(parseChannelStream({ stream: null }), { ok: true, stream: null });
  });

  it('keeps a well-formed stream', () => {
    const stream = {
      id: 's1',
      host_username: 'aisha',
      youtube_video_id: 'abc',
      title: 'Live now',
    };
    assert.deepEqual(parseChannelStream({ stream }), { ok: true, stream });
  });

  it('treats a missing or malformed stream as a failed load', () => {
    assert.deepEqual(parseChannelStream(null), { ok: false });
    assert.deepEqual(parseChannelStream({}), { ok: false });
    assert.deepEqual(parseChannelStream({ stream: 'live' }), { ok: false });
    assert.deepEqual(
      parseChannelStream({ stream: { id: 's1', host_username: 'aisha' } }),
      { ok: false },
    );
  });
});
