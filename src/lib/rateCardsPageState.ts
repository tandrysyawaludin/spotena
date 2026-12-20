/**
 * What the /rate-cards page should show.
 *
 * The page used to render its empty state from the initial `cards = []`,
 * so every creator briefly saw "No rate cards yet" before the list
 * loaded — and a failed load with no cards looked the same as having
 * none, while a failed create was swallowed entirely. Empty is only
 * true once a load has actually succeeded and returned zero cards;
 * a reload failure with cards already on screen keeps the list (the
 * error banner explains the stale data) instead of blanking it.
 */
export type RateCardsPageState = 'loading' | 'load-error' | 'empty' | 'list';

export function rateCardsPageState(input: {
  loading: boolean;
  loadFailed: boolean;
  cardCount: number;
}): RateCardsPageState {
  if (input.cardCount > 0) return 'list';
  if (input.loading) return 'loading';
  if (input.loadFailed) return 'load-error';
  return 'empty';
}
