import { isValidUsernameCandidate } from './username';

/**
 * Publish-success share prompt.
 *
 * The north-star is a published rate card *and* a shared channel page, but
 * publishing used to end with the same generic "Saved successfully."
 * message as a draft save — the peak-intent moment passed with no prompt
 * to share, and the share kit lives on the channel page the creator may
 * never visit next. After a successful publish the editor now shows the
 * creator's page link with a copy button.
 *
 * The URL builder is pure so the guard is testable: a missing or malformed
 * username (auth state not loaded yet, unexpected shape) yields null and
 * the prompt is omitted rather than offering a broken link to copy.
 */
export function channelSharePath(username: string | null | undefined): string | null {
  if (!username || !isValidUsernameCandidate(username)) return null;
  return `/${username}`;
}

export function channelShareUrl(
  origin: string,
  username: string | null | undefined,
): string | null {
  const path = channelSharePath(username);
  if (!path || !origin) return null;
  return `${origin.replace(/\/+$/, '')}${path}`;
}
