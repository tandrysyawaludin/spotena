/**
 * What the /signatures page may claim.
 *
 * The page used to turn a failed (or malformed) load into an empty list,
 * so a creator who had signed contracts was told "No signatures yet."
 * Empty is only true once a load has succeeded with zero signatures;
 * a reload failure with signatures already on screen keeps the list.
 */
export type SignaturesPageState = 'loading' | 'load-error' | 'empty' | 'list';

export function signaturesPageState(input: {
  loading: boolean;
  loadFailed: boolean;
  hasLoaded: boolean;
  signatureCount: number;
}): SignaturesPageState {
  if (input.signatureCount > 0) return 'list';
  if (input.loading) return 'loading';
  if (input.loadFailed || !input.hasLoaded) return 'load-error';
  return 'empty';
}

/** A payload without a signatures array is a failed load, not an empty history. */
export function parseSignatureHistory<T>(data: unknown): T[] | null {
  if (!data || typeof data !== 'object') return null;
  const signatures = (data as { signatures?: unknown }).signatures;
  return Array.isArray(signatures) ? (signatures as T[]) : null;
}
