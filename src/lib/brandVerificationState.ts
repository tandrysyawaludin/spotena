/**
 * What the /brand/verification page may show and submit.
 *
 * The page used to default the status to 'unverified' and render an
 * editable, submittable empty form before the load settled — and left
 * it that way after a failed load — so a verified brand was told it
 * was unverified, and submitting could overwrite a complete saved
 * submission with blanks. The form only becomes editable once a load
 * has succeeded; a later reload failure keeps the already-loaded
 * form (and the user's edits) instead of blanking it.
 */
export type BrandVerificationFormState = 'loading' | 'failed' | 'ready';

export function brandVerificationFormState(input: {
  loading: boolean;
  loadFailed: boolean;
  hasLoaded: boolean;
}): BrandVerificationFormState {
  if (input.hasLoaded) return 'ready';
  if (input.loading) return 'loading';
  if (input.loadFailed) return 'failed';
  return 'loading';
}

export function canSubmitBrandVerification(input: {
  formState: BrandVerificationFormState;
  submitting: boolean;
}): boolean {
  return input.formState === 'ready' && !input.submitting;
}

export type VerificationStatusDisplay =
  | { kind: 'loading' }
  | { kind: 'unknown' }
  | { kind: 'known'; status: string };

export function verificationStatusDisplay(input: {
  formState: BrandVerificationFormState;
  status: string;
}): VerificationStatusDisplay {
  if (input.formState === 'ready' && input.status !== '') {
    return { kind: 'known', status: input.status };
  }
  if (input.formState === 'failed') return { kind: 'unknown' };
  return { kind: 'loading' };
}
