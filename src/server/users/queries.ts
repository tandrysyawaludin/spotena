import 'server-only';

import { and, count, desc, eq, exists, sql } from 'drizzle-orm';

import { db } from '@/db';
import { userRoles, users, type UserRow } from '@/db/schema';
import type { AccountStatus, AccountType, ChannelTheme } from '@/types';

/** Port of repository.userRepo.GetByID. */
export async function findUserById(id: string): Promise<UserRow | null> {
  const [row] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return row ?? null;
}

/**
 * Port of repository.userRepo.GetByUsername, which compared the column
 * directly. Kept case-sensitive so a channel URL resolves to exactly one
 * profile even though a case-insensitive unique index also exists.
 */
export async function findUserByUsername(username: string): Promise<UserRow | null> {
  const [row] = await db.select().from(users).where(eq(users.username, username)).limit(1);
  return row ?? null;
}

const hasRole = (role: AccountType) =>
  exists(
    db
      .select({ one: sql`1` })
      .from(userRoles)
      .where(and(eq(userRoles.userId, users.id), eq(userRoles.role, role))),
  );

/** Port of ListUsers: influencers only, newest first. */
export function listInfluencers(limit: number, offset: number): Promise<UserRow[]> {
  return db
    .select()
    .from(users)
    .where(hasRole('influencer'))
    .orderBy(desc(users.createdAt))
    .limit(limit)
    .offset(offset);
}

/** Port of CountUsers, which counted role rows rather than users. */
export async function countInfluencers(): Promise<number> {
  const [row] = await db
    .select({ value: count() })
    .from(userRoles)
    .where(eq(userRoles.role, 'influencer'));
  return row?.value ?? 0;
}

export function listBrands(limit: number, offset: number): Promise<UserRow[]> {
  return db
    .select()
    .from(users)
    .where(hasRole('brand'))
    .orderBy(desc(users.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function updateProfileFields(
  userId: string,
  values: { username: string; avatarUrl: string; bio: string },
): Promise<UserRow> {
  const [row] = await db
    .update(users)
    .set({ ...values, updatedAt: new Date() })
    .where(eq(users.id, userId))
    .returning();
  return row;
}

export async function updateAvatar(userId: string, avatarUrl: string): Promise<UserRow> {
  const [row] = await db
    .update(users)
    .set({ avatarUrl, updatedAt: new Date() })
    .where(eq(users.id, userId))
    .returning();
  return row;
}

export async function saveChannelTheme(userId: string, theme: ChannelTheme): Promise<UserRow> {
  const [row] = await db
    .update(users)
    .set({ channelTheme: theme, updatedAt: new Date() })
    .where(eq(users.id, userId))
    .returning();
  return row;
}

export async function setAccountStatus(userId: string, status: AccountStatus): Promise<void> {
  await db
    .update(users)
    .set({ accountStatus: status, updatedAt: new Date() })
    .where(eq(users.id, userId));
}

/** Case-insensitive, because the uniqueness guarantee is on lower(username). */
export async function usernameTaken(username: string): Promise<boolean> {
  const [row] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(sql`lower(${users.username})`, username.toLowerCase()))
    .limit(1);
  return Boolean(row);
}
