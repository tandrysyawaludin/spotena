/**
 * Onboarding rate-card step state.
 *
 * The north-star is a *published* rate card, not merely an existing one:
 * a draft is invisible to brands, so counting it as done (the previous
 * behaviour — any non-archived card) told creators they were set up while
 * nothing could be requested. Published wins over draft when both exist;
 * archived or unrecognised statuses count as no card, so a creator whose
 * only card was archived is prompted to create (and publish) a new one.
 */
export type RateCardStepState = 'none' | 'draft' | 'published';

export function rateCardStepState(
  cards: readonly { status?: string | null }[],
): RateCardStepState {
  let state: RateCardStepState = 'none';
  for (const card of cards) {
    if (card.status === 'published') return 'published';
    if (card.status === 'draft') state = 'draft';
  }
  return state;
}

/**
 * What the owner surfaces may claim about the rate-card step. 'loading'
 * and 'unknown' exist because both the checklist and the share kit fetch
 * the owner's cards in the browser: defaulting to 'none' told a creator
 * with a published card to create their first one (and hid the share
 * kit) whenever that fetch failed or had not finished yet.
 */
export type RateCardStepDisplay = 'loading' | 'unknown' | RateCardStepState;

/**
 * Validate the /me/rate-cards payload before trusting it. A malformed
 * payload (missing list, non-object rows) is a failed load, not proof
 * the creator has no cards — returns null so callers show 'unknown'.
 */
export function parseRateCardStatuses(
  payload: unknown,
): { status: string | null }[] | null {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null;
  const cards = (payload as { rate_cards?: unknown }).rate_cards;
  if (!Array.isArray(cards)) return null;
  const parsed: { status: string | null }[] = [];
  for (const card of cards) {
    if (!card || typeof card !== 'object' || Array.isArray(card)) return null;
    const status = (card as { status?: unknown }).status;
    parsed.push({ status: typeof status === 'string' ? status : null });
  }
  return parsed;
}

/** Display state after a load settles: parsed cards, or 'unknown'. */
export function rateCardStepDisplay(
  cards: readonly { status?: string | null }[] | null,
): RateCardStepDisplay {
  return cards === null ? 'unknown' : rateCardStepState(cards);
}

/**
 * The share kit is earned by a published card, so it stays hidden while
 * loading and for none/draft — but a failed check is shown as unknown
 * with a retry instead of silently pretending there is nothing to share.
 */
export function shareKitDisplay(
  display: RateCardStepDisplay,
): 'hidden' | 'unknown' | 'shown' {
  if (display === 'published') return 'shown';
  if (display === 'unknown') return 'unknown';
  return 'hidden';
}
