import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSignatureHistory, signaturesPageState } from './signaturesPageState';

const base = { loading: false, loadFailed: false, hasLoaded: true, signatureCount: 0 };

test('loading before the first load settles', () => {
  assert.equal(signaturesPageState({ ...base, loading: true, hasLoaded: false }), 'loading');
});
test('empty only after a successful zero-signature load', () => {
  assert.equal(signaturesPageState(base), 'empty');
});
test('failed load is an error, never empty', () => {
  assert.equal(signaturesPageState({ ...base, loadFailed: true, hasLoaded: false }), 'load-error');
});
test('never-loaded is an error, never empty', () => {
  assert.equal(signaturesPageState({ ...base, hasLoaded: false }), 'load-error');
});
test('signatures on screen survive a reload failure', () => {
  assert.equal(signaturesPageState({ ...base, loadFailed: true, signatureCount: 2 }), 'list');
});
test('signatures on screen survive a reload', () => {
  assert.equal(signaturesPageState({ ...base, loading: true, signatureCount: 1 }), 'list');
});
test('parse accepts a signatures array', () => {
  assert.deepEqual(parseSignatureHistory({ signatures: [{ id: 1 }] }), [{ id: 1 }]);
  assert.deepEqual(parseSignatureHistory({ signatures: [] }), []);
});
test('parse rejects malformed payloads instead of calling them empty', () => {
  assert.equal(parseSignatureHistory(null), null);
  assert.equal(parseSignatureHistory('x'), null);
  assert.equal(parseSignatureHistory({}), null);
  assert.equal(parseSignatureHistory({ signatures: 'none' }), null);
});
