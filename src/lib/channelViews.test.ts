import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  PAGE_VIEW_WINDOW_DAYS,
  PAGE_VIEW_WINDOW_MS,
  shouldRecordView,
  weekWindowStart,
} from './channelViews';

/**
 * Fourth test target in the repo (see docs/ROADMAP.md, Phase 4): the
 * channel page-view counter's pure logic — pure functions, no DOM, so it
 * runs on Node's built-in runner via tsx (`npm test`), same as the
 * moderation, calculator, and username tests. A wrong window or a counted
 * owner visit would silently inflate the one retention number creators see.
 */

describe('weekWindowStart', () => {
  it('covers exactly 7 days', () => {
    assert.equal(PAGE_VIEW_WINDOW_DAYS, 7);
    assert.equal(PAGE_VIEW_WINDOW_MS, 7 * 24 * 60 * 60 * 1000);
  });

  it('starts 7 days before now', () => {
    const now = new Date('2026-11-22T13:41:00+09:00');
    assert.equal(
      weekWindowStart(now).toISOString(),
      '2026-11-15T04:41:00.000Z',
    );
  });

  it('keeps a view exactly 7 days old inside the window', () => {
    const now = new Date('2026-11-22T13:41:00+09:00');
    const start = weekWindowStart(now);
    const exactlySevenDaysOld = new Date(now.getTime() - PAGE_VIEW_WINDOW_MS);
    assert.equal(exactlySevenDaysOld.getTime() >= start.getTime(), true);
  });

  it('excludes a view one millisecond older than 7 days', () => {
    const now = new Date('2026-11-22T13:41:00+09:00');
    const start = weekWindowStart(now);
    const justTooOld = new Date(now.getTime() - PAGE_VIEW_WINDOW_MS - 1);
    assert.equal(justTooOld.getTime() >= start.getTime(), false);
  });
});

describe('shouldRecordView', () => {
  it('records anonymous visitors', () => {
    assert.equal(shouldRecordView(null, 'owner-id'), true);
  });

  it('records other signed-in visitors', () => {
    assert.equal(shouldRecordView('visitor-id', 'owner-id'), true);
  });

  it('never records the owner’s own visits', () => {
    assert.equal(shouldRecordView('owner-id', 'owner-id'), false);
  });
});
