/**
 * What the public /verify/[code] page may claim.
 *
 * The page used to turn every failure into "Verification failed — this
 * code was not found … may be forged", so a network error or a server
 * hiccup accused a genuine contract of being forged. Only the API's
 * explicit 404 (code not in the ledger) may say not-found; anything
 * else is "could not check", with a retry.
 */
export type VerifyOutcome = 'pending' | 'valid' | 'not-found' | 'load-error';

export type VerifyPageState = 'loading' | 'valid' | 'not-found' | 'load-error';

export function verifyPageState(input: {
  loading: boolean;
  outcome: VerifyOutcome;
}): VerifyPageState {
  if (input.outcome === 'valid') return 'valid';
  if (input.loading || input.outcome === 'pending') return 'loading';
  return input.outcome;
}

/** Only a 404 from the verify endpoint means the code is not in the ledger. */
export function verifyOutcomeForError(error: unknown): 'not-found' | 'load-error' {
  const status =
    error && typeof error === 'object'
      ? (error as { status?: unknown }).status
      : undefined;
  return status === 404 ? 'not-found' : 'load-error';
}

/**
 * A payload without a well-formed, valid verification object is a failed
 * load, not proof of forgery. Returns the verification or null.
 */
export function parseVerification<T extends { valid: boolean; signatures: unknown[] }>(
  data: unknown,
): T | null {
  if (!data || typeof data !== 'object') return null;
  const verification = (data as { verification?: unknown }).verification;
  if (!verification || typeof verification !== 'object') return null;
  const v = verification as Partial<T>;
  if (v.valid !== true || !Array.isArray(v.signatures)) return null;
  return verification as T;
}
