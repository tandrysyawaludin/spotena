/**
 * Archiving a rate card used to be a one-way trap: the editor disabled
 * every field and hid every action on an archived card, so a creator
 * who archived by mistake — or took the "archive as the way out" path
 * for a broken published card — could never edit or re-publish it.
 * Only an archived card can be restored, and it comes back as a draft
 * (never straight to published), so the publish gate still runs before
 * brands can request it again.
 */
export function canRestoreRateCard(status: string | null | undefined): boolean {
  return status === 'archived';
}
