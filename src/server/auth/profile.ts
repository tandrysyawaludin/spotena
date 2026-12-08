import 'server-only';

import type { User as AuthUser } from '@supabase/supabase-js';
import { and, eq } from 'drizzle-orm';

import { db } from '@/db';
import { brandProfiles, userRoles, users, type UserRow } from '@/db/schema';
import type { AccountType } from '@/types';

import { allocateUsername, claimUsername, UsernameTakenError } from './username';

/**
 * Bridges Supabase Auth identities to the application's own user row.
 *
 * In the Go service, LoginWithGoogle and the brand/influencer register
 * handlers each created the user, allocated a username, and attached roles.
 * Supabase Auth now owns credentials and email verification, so all that is
 * left is provisioning the profile — done on first sign-in rather than by a
 * database trigger, because username allocation needs collision retries that
 * are awkward in PL/pgSQL and invisible when they fail.
 */
export async function ensureProfile(
  authUser: AuthUser,
  requestedRole: AccountType = 'influencer',
  requestedUsernameOverride?: string,
): Promise<UserRow> {
  const email = authUser.email;
  if (!email) throw new Error('auth user has no email address');

  const metadata = authUser.user_metadata ?? {};
  const displayName =
    (metadata.full_name as string) || (metadata.name as string) || (metadata.contact_name as string) || '';
  const avatar = (metadata.avatar_url as string) || (metadata.picture as string) || '';
  const emailVerifiedAt = authUser.email_confirmed_at ? new Date(authUser.email_confirmed_at) : null;

  const [existing] = await db.select().from(users).where(eq(users.id, authUser.id)).limit(1);

  if (existing) {
    // Keep the mirrored columns in step with auth.users. The avatar is only
    // adopted when the profile has none, so a user who uploaded their own
    // picture does not get it overwritten by their Google photo on every login.
    const [updated] = await db
      .update(users)
      .set({
        email,
        emailVerifiedAt,
        avatarUrl: existing.avatarUrl || avatar,
        updatedAt: new Date(),
      })
      .where(eq(users.id, authUser.id))
      .returning();

    await ensureRole(updated, requestedRole, metadata);
    return updated;
  }

  const metadataUsername = typeof metadata.username === 'string' ? metadata.username : '';
  const overrideUsername = requestedUsernameOverride?.trim() ? requestedUsernameOverride : '';
  const requestedUsername = overrideUsername || metadataUsername;
  let username: string;
  if (requestedUsername.trim()) {
    let claimed: string | null;
    try {
      claimed = await claimUsername(requestedUsername);
    } catch (error) {
      // A name claimed before Google OAuth can be taken while the user is
      // away at Google. Activation wins over failing provisioning outright:
      // allocate a usable name (editable later in profile settings). Email
      // signup keeps the explicit conflict so the form can surface it.
      if (!overrideUsername || !(error instanceof UsernameTakenError)) throw error;
      claimed = null;
    }
    username =
      claimed ?? (await allocateUsername(email, displayName, requestedRole));
  } else {
    username = await allocateUsername(email, displayName, requestedRole);
  }

  const [created] = await db
    .insert(users)
    .values({
      id: authUser.id,
      email,
      username,
      avatarUrl: avatar,
      accountType: requestedRole,
      // Brands were gated on verification in the Go flow, but Supabase Auth
      // will not hand out a session until the address is confirmed, so an
      // authenticated brand is already past that gate.
      accountStatus: 'active',
      contactName: displayName,
      emailVerifiedAt,
    })
    .returning();

  await ensureRole(created, requestedRole, metadata);
  return created;
}

/**
 * Grants `role` if absent and makes it the active account_type.
 * Port of RoleProvisioner.EnsureRole.
 */
export async function ensureRole(
  user: UserRow,
  role: AccountType,
  metadata: Record<string, unknown> = {},
): Promise<void> {
  const [held] = await db
    .select({ role: userRoles.role })
    .from(userRoles)
    .where(and(eq(userRoles.userId, user.id), eq(userRoles.role, role)))
    .limit(1);

  if (!held) {
    if (role === 'brand') await ensureBrandProfile(user, metadata);
    await db.insert(userRoles).values({ userId: user.id, role }).onConflictDoNothing();
  }

  if (user.accountType !== role) {
    await db
      .update(users)
      .set({ accountType: role, updatedAt: new Date() })
      .where(eq(users.id, user.id));
    user.accountType = role;
  }
}

function metaString(metadata: Record<string, unknown>, key: string): string {
  const value = metadata[key];
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * Creates the brand profile from signup metadata when the role is first
 * granted. onConflictDoNothing so a later login cannot overwrite a profile
 * the brand has since edited. The company fields travel in user_metadata
 * because email confirmation may happen in a later request than the form.
 */
async function ensureBrandProfile(
  user: UserRow,
  metadata: Record<string, unknown>,
): Promise<void> {
  const company = metaString(metadata, 'company_name');
  const name = company || user.contactName || user.username;
  await db
    .insert(brandProfiles)
    .values({
      userId: user.id,
      brandName: name,
      contactName: metaString(metadata, 'full_name') || user.contactName || name,
      companyType: metaString(metadata, 'company_type'),
      industry: metaString(metadata, 'industry'),
      phone: metaString(metadata, 'phone'),
      website: metaString(metadata, 'website'),
      companyDescription: metaString(metadata, 'description'),
      companySize: metaString(metadata, 'company_size'),
      socialLinks: [],
    })
    .onConflictDoNothing();
}

/** Role names attached to a user, for the `roles` field on the API payload. */
export async function loadRoles(userId: string): Promise<AccountType[]> {
  const rows = await db
    .select({ role: userRoles.role })
    .from(userRoles)
    .where(eq(userRoles.userId, userId));
  return rows.map((r) => r.role as AccountType);
}
