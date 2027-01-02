import { test } from 'node:test';
import assert from 'node:assert/strict';

import en from '@/i18n/en.json';
import id from '@/i18n/id.json';
import ja from '@/i18n/ja.json';

// The rate-card request modal was hardcoded English while the channel
// page around it was localized. These tests keep the EN/ID/JA
// `requestModal` blocks in lockstep so a locale can't silently fall
// back to English (or a raw key) in the wedge's money step.
const locales = { en, id, ja } as const;

test('requestModal keys exist in every locale with no extras', () => {
  const expected = Object.keys(en.requestModal).sort();
  assert.ok(expected.length > 0);
  for (const [name, locale] of Object.entries(locales)) {
    assert.deepEqual(Object.keys(locale.requestModal).sort(), expected, name);
  }
});

test('requestModal strings are non-empty in every locale', () => {
  for (const [name, locale] of Object.entries(locales)) {
    for (const [key, value] of Object.entries(locale.requestModal)) {
      assert.equal(typeof value, 'string', `${name}.${key}`);
      assert.ok(value.trim().length > 0, `${name}.${key}`);
    }
  }
});

test('requestModal subtitle keeps the username placeholder in every locale', () => {
  for (const [name, locale] of Object.entries(locales)) {
    assert.ok(locale.requestModal.subtitle.includes('{{username}}'), name);
  }
});
