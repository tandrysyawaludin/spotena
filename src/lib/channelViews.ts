/**
 * Pure logic for the channel page-view counter (ROADMAP Phase 3).
 *
 * Kept free of the database client so it can be unit-tested on Node's
 * built-in runner (`npm test`), like the rate-calculator and moderation
 * tests. The server queries live in src/server/channel/views.ts.
 */

/** The owner stat covers the trailing 7 days, inclusive of today. */
export const PAGE_VIEW_WINDOW_DAYS = 7;

export const PAGE_VIEW_WINDOW_MS = PAGE_VIEW_WINDOW_DAYS * 24 * 60 * 60 * 1000;

/**
 * Start of the trailing-7-day window for a count taken at `now`.
 * A view exactly 7 days old counts; anything older does not.
 */
export function weekWindowStart(now: Date = new Date()): Date {
  return new Date(now.getTime() - PAGE_VIEW_WINDOW_MS);
}

/**
 * Whether a visit by `viewerId` to the channel owned by `ownerId` should
 * be recorded. The owner's own visits never count — the stat is meant to
 * show outside interest, and the owner refreshing their own page would
 * otherwise inflate it. Anonymous visitors have a null viewer id and do
 * count.
 */
export function shouldRecordView(
  viewerId: string | null,
  ownerId: string,
): boolean {
  return viewerId !== ownerId;
}
