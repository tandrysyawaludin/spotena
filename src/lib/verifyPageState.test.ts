import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseVerification, verifyOutcomeForError, verifyPageState } from './verifyPageState';

test('loading until the check settles', () => {
  assert.equal(verifyPageState({ loading: true, outcome: 'pending' }), 'loading');
  assert.equal(verifyPageState({ loading: false, outcome: 'pending' }), 'loading');
});
test('a verified contract stays on screen through a reload', () => {
  assert.equal(verifyPageState({ loading: true, outcome: 'valid' }), 'valid');
});
test('not-found only from the not-found outcome', () => {
  assert.equal(verifyPageState({ loading: false, outcome: 'not-found' }), 'not-found');
});
test('a failed check is an error, never not-found', () => {
  assert.equal(verifyPageState({ loading: false, outcome: 'load-error' }), 'load-error');
});
test('only a 404 means the code is not in the ledger', () => {
  assert.equal(verifyOutcomeForError({ status: 404 }), 'not-found');
});
test('server and network failures are load errors, not forgery', () => {
  assert.equal(verifyOutcomeForError({ status: 500 }), 'load-error');
  assert.equal(verifyOutcomeForError({ status: 401 }), 'load-error');
  assert.equal(verifyOutcomeForError(new TypeError('Failed to fetch')), 'load-error');
  assert.equal(verifyOutcomeForError(null), 'load-error');
  assert.equal(verifyOutcomeForError('404'), 'load-error');
});
test('parse accepts a valid verification with signatures', () => {
  const verification = { valid: true, signatures: [{ id: 1 }] };
  assert.deepEqual(parseVerification({ verification }), verification);
  assert.deepEqual(
    parseVerification({ verification: { valid: true, signatures: [] } }),
    { valid: true, signatures: [] },
  );
});
test('parse rejects malformed payloads instead of calling them forged', () => {
  assert.equal(parseVerification(null), null);
  assert.equal(parseVerification('x'), null);
  assert.equal(parseVerification({}), null);
  assert.equal(parseVerification({ verification: null }), null);
  assert.equal(parseVerification({ verification: { valid: false, signatures: [] } }), null);
  assert.equal(parseVerification({ verification: { valid: true } }), null);
  assert.equal(parseVerification({ verification: { valid: true, signatures: 'none' } }), null);
});
