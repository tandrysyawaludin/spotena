/**
 * What the /brand/dashboard status banners may claim.
 *
 * The page used to default completion to 'incomplete' and verification
 * to 'unverified', so every brand — including a fully set-up, verified
 * one — was told to complete their profile and shown an unverified
 * status until the profile load finished; a failed load (swallowed by
 * an empty catch) left both wrong claims on screen permanently. A
 * status is only shown once the load that proves it has succeeded.
 */
export function showCompleteProfileBanner(input: {
  loading: boolean;
  loadFailed: boolean;
  completion: string;
}): boolean {
  return (
    !input.loading &&
    !input.loadFailed &&
    input.completion !== '' &&
    input.completion !== 'complete'
  );
}

export type VerificationStatusDisplay =
  | { kind: 'loading' }
  | { kind: 'unknown' }
  | { kind: 'known'; status: string };

export function verificationStatusDisplay(input: {
  loading: boolean;
  loadFailed: boolean;
  verificationStatus: string;
}): VerificationStatusDisplay {
  if (input.verificationStatus !== '') {
    return { kind: 'known', status: input.verificationStatus };
  }
  if (input.loading) return { kind: 'loading' };
  return { kind: 'unknown' };
}
