import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contractDeliveryState, parseContractDelivery } from './contractDeliveryState';

test('loading until the delivery load settles', () => {
  assert.equal(contractDeliveryState({ outcome: 'pending', hasDelivery: false }), 'loading');
});
test('a loaded delivery stays on screen through a failed reload', () => {
  assert.equal(contractDeliveryState({ outcome: 'loaded', hasDelivery: true }), 'loaded');
  assert.equal(contractDeliveryState({ outcome: 'error', hasDelivery: true }), 'loaded');
  assert.equal(contractDeliveryState({ outcome: 'pending', hasDelivery: true }), 'loaded');
});
test('a failed load with nothing loaded is an error, never complete', () => {
  assert.equal(contractDeliveryState({ outcome: 'error', hasDelivery: false }), 'load-error');
});
test('parse accepts every known delivery status', () => {
  for (const status of [
    'pending_submission',
    'preview_submitted',
    'preview_accepted',
    'payment_submitted',
    'payment_confirmed',
    'completed',
  ]) {
    const delivery = { id: 'd1', status };
    assert.deepEqual(parseContractDelivery({ delivery }), delivery);
  }
});
test('parse rejects malformed payloads instead of calling them complete', () => {
  assert.equal(parseContractDelivery(null), null);
  assert.equal(parseContractDelivery('x'), null);
  assert.equal(parseContractDelivery({}), null);
  assert.equal(parseContractDelivery({ delivery: null }), null);
  assert.equal(parseContractDelivery({ delivery: { status: 'completed' } }), null);
  assert.equal(parseContractDelivery({ delivery: { id: '', status: 'completed' } }), null);
  assert.equal(parseContractDelivery({ delivery: { id: 'd1' } }), null);
  assert.equal(parseContractDelivery({ delivery: { id: 'd1', status: 'done' } }), null);
});
