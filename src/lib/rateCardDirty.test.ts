import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { rateCardEditorDirty, type RateCardEditorSnapshot } from './rateCardDirty';

const saved: RateCardEditorSnapshot = {
  title: 'My Rate Card',
  currency: 'IDR',
  content: {
    introduction: 'Hi',
    services: [{ name: 'Instagram Reel', price: 1500000, quantity: 1 }],
  },
};

describe('rateCardEditorDirty', () => {
  it('an untouched editor is clean', () => {
    assert.equal(rateCardEditorDirty(saved, structuredClone(saved)), false);
  });

  it('a title edit is dirty', () => {
    assert.equal(rateCardEditorDirty(saved, { ...saved, title: 'New title' }), true);
  });

  it('a currency edit is dirty', () => {
    assert.equal(rateCardEditorDirty(saved, { ...saved, currency: 'USD' }), true);
  });

  it('a nested package price edit is dirty', () => {
    const current = structuredClone(saved);
    (current.content as { services: { price: number }[] }).services[0].price = 2000000;
    assert.equal(rateCardEditorDirty(saved, current), true);
  });

  it('adding a package is dirty', () => {
    const current = structuredClone(saved);
    (current.content as { services: unknown[] }).services.push({ name: 'Story', price: 500000 });
    assert.equal(rateCardEditorDirty(saved, current), true);
  });

  it('key order and undefined-vs-missing do not count as changes', () => {
    const current: RateCardEditorSnapshot = {
      currency: 'IDR',
      title: 'My Rate Card',
      content: {
        services: [{ quantity: 1, price: 1500000, name: 'Instagram Reel', description: undefined }],
        introduction: 'Hi',
        additional_notes: undefined,
      },
    };
    assert.equal(rateCardEditorDirty(saved, current), false);
  });

  it('reverting an edit back to the saved value is clean again', () => {
    const edited = { ...saved, title: 'Oops' };
    assert.equal(rateCardEditorDirty(saved, edited), true);
    assert.equal(rateCardEditorDirty(saved, { ...edited, title: saved.title }), false);
  });
});
