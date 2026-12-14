import { isValidUsernameCandidate } from './username';

/**
 * Onboarding "shared" step, shared across every share surface.
 *
 * The checklist's share step used to complete only when the link was
 * copied from the checklist itself. A creator who shared from the
 * publish-success prompt, the share kit (copy / WhatsApp / X / native /
 * QR / bio lines), or the profile page had done the north-star action
 * and was still nagged to do it — the checklist could even be dismissed
 * unfinished because of it. Every surface now records the share through
 * this one key, and the checklist reads the same key.
 *
 * The key format is unchanged from the checklist's original
 * `spotena:onboarding:shared:<username>` so existing progress carries
 * over. Same-tab writes don't fire the 'storage' event, so writers also
 * dispatch ONBOARDING_CHANGE_EVENT for the checklist to re-read.
 */

export const ONBOARDING_CHANGE_EVENT = 'spotena:onboarding-change';

export function onboardingDismissedKey(username: string): string {
  return `spotena:onboarding:dismissed:${username}`;
}

export function onboardingSharedKey(username: string): string {
  return `spotena:onboarding:shared:${username}`;
}

type SharedStorage = {
  setItem: (key: string, value: string) => void;
};

/**
 * Record that the creator shared their channel page. Returns whether
 * the flag was written. A missing/malformed username or unavailable
 * storage (private mode, quota) is a silent no-op — sharing itself must
 * never break because bookkeeping failed.
 */
export function markChannelShared(
  username: string | null | undefined,
  storage?: SharedStorage,
  dispatchChange?: () => void,
): boolean {
  if (!username || !isValidUsernameCandidate(username)) return false;
  try {
    const target =
      storage ??
      (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!target) return false;
    target.setItem(onboardingSharedKey(username), '1');
    if (dispatchChange) dispatchChange();
    else if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event(ONBOARDING_CHANGE_EVENT));
    }
    return true;
  } catch {
    return false;
  }
}
