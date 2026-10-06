import 'server-only';

import { cache } from 'react';
import { eq } from 'drizzle-orm';

import { db } from '@/db';
import { users, type UserRow } from '@/db/schema';
import { createClient } from '@/lib/supabase/server';
import { forbidden, unauthorized } from '@/server/http';
import type { AccountType } from '@/types';

import { loadRoles } from './profile';

export interface SessionUser extends UserRow {
  roles: AccountType[];
}

/**
 * The caller's profile, or null when unauthenticated.
 *
 * `cache` dedupes this for the lifetime of one request, so a route handler, a
 * layout, and a page can each ask independently without re-hitting the auth
 * server and the database every time.
 */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const supabase = await createClient();
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) return null;

  const [row] = await db.select().from(users).where(eq(users.id, authUser.id)).limit(1);
  // A valid session with no profile row means the user signed up but the
  // callback never finished provisioning. Treat them as signed out; hitting
  // /auth/callback again repairs it.
  if (!row) return null;

  return { ...row, roles: await loadRoles(row.id) };
});

/** Port of middleware.AuthRequired. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) throw unauthorized();
  return user;
}

/** Port of middleware.AdminRequired. */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (!user.isAdmin) throw forbidden('admin access required');
  return user;
}

export async function requireRole(role: AccountType): Promise<SessionUser> {
  const user = await requireUser();
  if (!hasRole(user, role)) throw forbidden(`${role} account required`);
  return user;
}

/**
 * Port of domain.User.HasRole, including its fallback: a user whose roles have
 * not been loaded is judged on account_type alone.
 */
export function hasRole(user: SessionUser, role: AccountType): boolean {
  if (user.roles.length === 0) return user.accountType === role;
  return user.roles.includes(role);
}

export const isBrand = (user: SessionUser) => hasRole(user, 'brand');
export const isInfluencer = (user: SessionUser) => hasRole(user, 'influencer');
export const isEmailVerified = (user: SessionUser) => user.emailVerifiedAt !== null;

/** Port of domain.User.CanRequestRateCard. */
export function canRequestRateCard(user: SessionUser): boolean {
  return isBrand(user) && isEmailVerified(user) && user.accountStatus === 'active';
}

/**
 * Guard for the brand-initiated request endpoints. The Go handler returned 403
 * with a distinct message per failing condition so the UI could route the
 * brand to verification versus support; that distinction is kept.
 */
export async function requireRequestingBrand(): Promise<SessionUser> {
  const user = await requireUser();
  if (!isBrand(user)) throw forbidden('brand account required');
  if (!isEmailVerified(user)) throw forbidden('verify your email address first');
  if (user.accountStatus !== 'active') throw forbidden(`account is ${user.accountStatus}`);
  return user;
}
