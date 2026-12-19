/**
 * The editor's side actions used to fire on a single click with no
 * confirmation and no error surface: Delete permanently removed a draft,
 * Archive instantly took a published card away from brands, and
 * Duplicate silently copied the last *saved* version — unsaved edits
 * were not in the copy, with nothing saying so. This decides which
 * actions must ask first; the editor shows the confirmation and
 * surfaces failures instead of dropping the rejected promise.
 */
export type RateCardSideAction = 'duplicate' | 'archive' | 'delete';

export function rateCardActionConfirmKey(
  action: RateCardSideAction,
  dirty: boolean,
): string | null {
  if (action === 'delete') return 'rateCards.deleteConfirm';
  if (action === 'archive') return 'rateCards.archiveConfirm';
  // Duplicate copies the saved card on the server, so it only needs to
  // ask when there are unsaved edits it would leave behind.
  return dirty ? 'rateCards.duplicateDirtyConfirm' : null;
}
