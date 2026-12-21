/**
 * What the /rate-card-requests inbox should show.
 *
 * The page used to render "No requests yet" from its initial empty list,
 * so a creator with a brand waiting briefly saw an empty inbox — and the
 * "publish a rate card first" warning rendered from the initial empty
 * card list too, telling creators who already had a published card that
 * they could not approve. Empty (and the warning) are only true once the
 * relevant load has actually succeeded; a reload failure with requests
 * already on screen keeps the list instead of blanking it.
 */
export type RequestsPageState = 'loading' | 'load-error' | 'empty' | 'list';

export function requestsPageState(input: {
  loading: boolean;
  loadFailed: boolean;
  requestCount: number;
}): RequestsPageState {
  if (input.requestCount > 0) return 'list';
  if (input.loading) return 'loading';
  if (input.loadFailed) return 'load-error';
  return 'empty';
}

/** Warn "publish first" only when we know there is no published card. */
export function publishFirstWarning(input: {
  cardsLoading: boolean;
  cardsLoadFailed: boolean;
  publishedCount: number;
}): boolean {
  return !input.cardsLoading && !input.cardsLoadFailed && input.publishedCount === 0;
}
