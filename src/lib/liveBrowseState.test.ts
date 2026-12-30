import { test } from 'node:test';
import assert from 'node:assert/strict';
import { liveBrowseState, parseLiveStreams } from './liveBrowseState';

const stream = {
  id: 's1',
  host_username: 'aisha_creates',
  youtube_video_id: 'abc123XYZ09',
  title: 'Friday Q&A',
};

test('loading until the first load settles with nobody loaded', () => {
  assert.equal(liveBrowseState({ outcome: 'pending', streamCount: 0 }), 'loading');
});
test('empty only after a successful load found nobody', () => {
  assert.equal(liveBrowseState({ outcome: 'loaded', streamCount: 0 }), 'empty');
});
test('a failed load with nothing loaded is an error, never empty', () => {
  assert.equal(liveBrowseState({ outcome: 'error', streamCount: 0 }), 'load-error');
});
test('loaded streams stay on screen through a failed refresh', () => {
  assert.equal(liveBrowseState({ outcome: 'loaded', streamCount: 2 }), 'list');
  assert.equal(liveBrowseState({ outcome: 'error', streamCount: 2 }), 'list');
  assert.equal(liveBrowseState({ outcome: 'pending', streamCount: 2 }), 'list');
});
test('parse accepts a well-formed list, including a genuinely empty one', () => {
  assert.deepEqual(parseLiveStreams({ streams: [stream] }), [stream]);
  assert.deepEqual(parseLiveStreams({ streams: [] }), []);
});
test('parse rejects malformed payloads instead of calling the room empty', () => {
  assert.equal(parseLiveStreams(null), null);
  assert.equal(parseLiveStreams('x'), null);
  assert.equal(parseLiveStreams({}), null);
  assert.equal(parseLiveStreams({ streams: null }), null);
  assert.equal(parseLiveStreams({ streams: 'none' }), null);
  assert.equal(parseLiveStreams({ streams: [null] }), null);
  assert.equal(parseLiveStreams({ streams: [{ ...stream, id: '' }] }), null);
  assert.equal(parseLiveStreams({ streams: [{ ...stream, host_username: undefined }] }), null);
  assert.equal(parseLiveStreams({ streams: [{ ...stream, youtube_video_id: 42 }] }), null);
  assert.equal(parseLiveStreams({ streams: [{ ...stream, title: '' }] }), null);
});
