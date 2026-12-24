/**
 * What the /brand/profile form may show and save.
 *
 * The page used to render an editable, saveable empty form before the
 * profile load settled — and left it that way after a failed load — so
 * a brand could overwrite a complete saved profile with blanks, and
 * "Completion:" sat empty with no explanation. The form only becomes
 * editable once a load has succeeded; a later reload failure keeps the
 * already-loaded form (and the user's edits) instead of blanking it.
 */
export type BrandProfileFormState = 'loading' | 'failed' | 'ready';

export function brandProfileFormState(input: {
  loading: boolean;
  loadFailed: boolean;
  hasLoaded: boolean;
}): BrandProfileFormState {
  if (input.hasLoaded) return 'ready';
  if (input.loading) return 'loading';
  if (input.loadFailed) return 'failed';
  return 'loading';
}

export function canSaveBrandProfile(input: {
  formState: BrandProfileFormState;
  saving: boolean;
}): boolean {
  return input.formState === 'ready' && !input.saving;
}

export type CompletionDisplay =
  | { kind: 'loading' }
  | { kind: 'unknown' }
  | { kind: 'known'; completion: string };

export function completionDisplay(input: {
  formState: BrandProfileFormState;
  completion: string;
}): CompletionDisplay {
  if (input.formState === 'ready' && input.completion !== '') {
    return { kind: 'known', completion: input.completion };
  }
  if (input.formState === 'failed') return { kind: 'unknown' };
  return { kind: 'loading' };
}
