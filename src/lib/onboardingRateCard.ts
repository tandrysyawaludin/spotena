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
