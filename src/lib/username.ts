import { isReservedUsername } from './reservedPaths';

/**
 * Client-safe mirror of the server username shape (`USERNAME_REGEX` in
 * src/server/auth/username.ts). The regex is duplicated here on purpose:
 * importing the server module would drag drizzle + the DB client into the
 * browser bundle. Keep both in sync: lowercase, 3–32 chars, [a-z0-9_-] only.
 * Availability is checked live via /api/v1/username-availability, but the
 * server still makes the final call at provision time.
 */
export const USERNAME_REGEX = /^[a-z0-9_-]+$/;

/** Strips anything that cannot be part of a username, lowercases, caps at 32. */
export function sanitizeUsernameCandidate(raw: string): string {
  return raw.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32);
}

export function isValidUsernameCandidate(candidate: string): boolean {
  return (
    candidate.length >= 3 && candidate.length <= 32 && USERNAME_REGEX.test(candidate)
  );
}

/** The exact form the server stores: surrounding space removed, lowercased. */
export function canonicalizeUsernameCandidate(raw: string): string {
  return raw.trim().toLowerCase();
}

export type UsernameCandidateError = 'invalid' | 'reserved';

/**
 * Why a canonical candidate cannot be claimed, or null when it can. Reserved
 * app routes are rejected here so the claim box and registration form can say
 * so before an auth account exists; the server still makes the final call.
 */
export function usernameCandidateError(
  candidate: string,
): UsernameCandidateError | null {
  if (!isValidUsernameCandidate(candidate)) return 'invalid';
  if (isReservedUsername(candidate)) return 'reserved';
  return null;
}

export type UsernameAvailability = 'available' | 'taken';

/**
 * Reads an availability-endpoint payload for the exact candidate that was
 * asked about. Anything else — a stale response for a name the creator has
 * already edited away from, a malformed body, an error shape — returns null
 * ("unknown"), so the claim box never blocks signup on a check it cannot
 * trust; provision remains the final arbiter.
 */
export function parseUsernameAvailability(
  payload: unknown,
  candidate: string,
): UsernameAvailability | null {
  if (!payload || typeof payload !== 'object') return null;
  const { username, available } = payload as {
    username?: unknown;
    available?: unknown;
  };
  if (username !== candidate || typeof available !== 'boolean') return null;
  return available ? 'available' : 'taken';
}
