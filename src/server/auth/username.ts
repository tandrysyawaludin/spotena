import { randomBytes } from 'node:crypto';

import { eq, sql } from 'drizzle-orm';

import { db } from '@/db';
import { users } from '@/db/schema';
import { isReservedUsername } from '@/server/users/reserved-paths';

/** Mirrors usernameRegex in internal/service/auth.go. */
export const USERNAME_REGEX = /^[a-z0-9_-]+$/;

/**
 * Derives a username stem from a display name, falling back to the local part
 * of the email. Port of deriveGoogleUsernameBase.
 */
export function deriveUsernameBase(email: string, name: string): string {
  let s = name.trim();
  if (!s) {
    const at = email.indexOf('@');
    s = at > 0 ? email.slice(0, at) : 'user';
  }
  s = s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

  if (s.length < 3) s = 'user';
  if (s.length > 30) s = s.slice(0, 30);
  return s;
}

/**
 * Finds a free username, appending random hex on collision.
 *
 * The Go version looped 40 times against a uniqueness check and gave up after
 * that; the same bound applies here. The DB's unique index on lower(username)
 * is the real guarantee — this only avoids losing a signup to an avoidable
 * collision.
 */
export class UsernameTakenError extends Error {
  constructor() {
    super('username already taken');
    this.name = 'UsernameTakenError';
  }
}

/**
 * Reserves a username the registrant typed. Returns null when it does not
 * match the allowed shape, so the caller can fall back to allocation.
 * Throws when the name is already in use or reserved for an app route.
 */
export async function claimUsername(requested: string): Promise<string | null> {
  const candidate = requested.trim().toLowerCase();
  if (
    candidate.length < 3 ||
    candidate.length > 32 ||
    !USERNAME_REGEX.test(candidate)
  ) {
    return null;
  }
  if (isReservedUsername(candidate)) throw new UsernameTakenError();

  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(sql`lower(${users.username})`, candidate))
    .limit(1);
  if (existing) throw new UsernameTakenError();
  return candidate;
}

export async function allocateUsername(
  email: string,
  name: string,
  style: 'influencer' | 'brand' = 'influencer',
): Promise<string> {
  const base = deriveUsernameBase(email, name) || (style === 'brand' ? 'brand' : 'user');
  const stemLimit = style === 'brand' ? 20 : 22;

  for (let attempt = 0; attempt < 40; attempt++) {
    let candidate = base;
    if (attempt > 0) {
      const suffix = randomBytes(3).toString('hex');
      candidate = `${base.slice(0, Math.min(base.length, stemLimit))}_${suffix}`;
      if (candidate.length > 32) candidate = candidate.slice(0, 32);
    }
    if (!USERNAME_REGEX.test(candidate)) continue;

    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(sql`lower(${users.username})`, candidate))
      .limit(1);

    if (!existing) return candidate;
  }

  throw new Error('could not allocate username');
}
