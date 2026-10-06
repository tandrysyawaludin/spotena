import 'server-only';

import { and, desc, eq, inArray } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';

import { db } from '@/db';
import {
  brandProfiles,
  brandVerifications,
  rateCardRequests,
  users,
  type RateCardRequestRow,
  type UserRow,
} from '@/db/schema';
import { isInfluencer } from '@/server/auth/session';
import { loadRoles } from '@/server/auth/profile';
import { notFound } from '@/server/http';
import { toBrandSummary, toRateCardRequest } from '@/server/serialize';
import type { BrandProfileSummary, RateCardRequest } from '@/types';

/**
 * Queries behind /me/rate-card-requests, ported from
 * internal/repository/rate_card_request.go.
 */

const brandUser = alias(users, 'bu');
const influencerUser = alias(users, 'iu');

/** A request row plus the two usernames the repository joined onto every read. */
export interface RequestRecord {
  row: RateCardRequestRow;
  brandUsername: string;
  influencerUsername: string;
}

export type RequestPatch = Partial<
  Pick<
    RateCardRequestRow,
    | 'status'
    | 'campaignBrief'
    | 'influencerMessage'
    | 'rateCardId'
    | 'rateCardSnapshot'
    | 'archivedByInfluencer'
    | 'archivedByBrand'
  >
>;

function baseQuery() {
  return db
    .select({
      row: rateCardRequests,
      brandUsername: brandUser.username,
      influencerUsername: influencerUser.username,
    })
    .from(rateCardRequests)
    .innerJoin(brandUser, eq(brandUser.id, rateCardRequests.brandId))
    .innerJoin(influencerUser, eq(influencerUser.id, rateCardRequests.influencerId));
}

export async function getRequest(id: string): Promise<RequestRecord | null> {
  const [record] = await baseQuery().where(eq(rateCardRequests.id, id)).limit(1);
  return record ?? null;
}

export async function requireRequest(id: string): Promise<RequestRecord> {
  const record = await getRequest(id);
  if (!record) throw notFound('request not found');
  return record;
}

/**
 * Brand-side guard for edit, cancel, and download. A request addressed to
 * somebody else reads as missing, not forbidden — only /:id and /:id/archive
 * answer 403, because both parties legitimately reach those.
 */
export async function requireBrandRequest(id: string, brandId: string): Promise<RequestRecord> {
  const record = await requireRequest(id);
  if (record.row.brandId !== brandId) throw notFound('request not found');
  return record;
}

/** Influencer-side guard for approve and reject. */
export async function requireInfluencerRequest(
  id: string,
  influencerId: string,
): Promise<RequestRecord> {
  const record = await requireRequest(id);
  if (record.row.influencerId !== influencerId) throw notFound('request not found');
  return record;
}

export function listSentRequests(
  brandId: string,
  includeArchived: boolean,
): Promise<RequestRecord[]> {
  const where = [eq(rateCardRequests.brandId, brandId)];
  if (!includeArchived) where.push(eq(rateCardRequests.archivedByBrand, false));
  return baseQuery()
    .where(and(...where))
    .orderBy(desc(rateCardRequests.createdAt));
}

export function listReceivedRequests(
  influencerId: string,
  includeArchived: boolean,
): Promise<RequestRecord[]> {
  const where = [eq(rateCardRequests.influencerId, influencerId)];
  if (!includeArchived) where.push(eq(rateCardRequests.archivedByInfluencer, false));
  return baseQuery()
    .where(and(...where))
    .orderBy(desc(rateCardRequests.createdAt));
}

/**
 * One live request per brand/influencer pair. Rejected, cancelled, and
 * approved requests do not block a new one.
 */
export async function hasPendingRequest(brandId: string, influencerId: string): Promise<boolean> {
  const [existing] = await db
    .select({ id: rateCardRequests.id })
    .from(rateCardRequests)
    .where(
      and(
        eq(rateCardRequests.brandId, brandId),
        eq(rateCardRequests.influencerId, influencerId),
        eq(rateCardRequests.status, 'pending'),
      ),
    )
    .limit(1);
  return Boolean(existing);
}

export async function insertRequest(values: {
  brandId: string;
  influencerId: string;
  campaignBrief: string;
}): Promise<RateCardRequestRow> {
  const [row] = await db
    .insert(rateCardRequests)
    .values({ ...values, status: 'pending' })
    .returning();
  return row;
}

export async function saveRequest(
  record: RequestRecord,
  patch: RequestPatch,
): Promise<RequestRecord> {
  const [row] = await db
    .update(rateCardRequests)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(rateCardRequests.id, record.row.id))
    .returning();
  return { ...record, row: row ?? record.row };
}

export async function findUser(id: string): Promise<UserRow | null> {
  const [row] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return row ?? null;
}

/** Exact-match lookup, and only influencers are addressable for a request. */
export async function findInfluencerByUsername(username: string): Promise<UserRow | null> {
  const [row] = await db.select().from(users).where(eq(users.username, username)).limit(1);
  if (!row) return null;
  return isInfluencer({ ...row, roles: await loadRoles(row.id) }) ? row : null;
}

export async function findBrandName(brandId: string, fallback: string): Promise<string> {
  const [profile] = await db
    .select({ brandName: brandProfiles.brandName })
    .from(brandProfiles)
    .where(eq(brandProfiles.userId, brandId))
    .limit(1);
  return profile?.brandName || fallback;
}

/**
 * Profile and verification state the influencer uses to judge a request.
 * Batched because the received list would otherwise issue two queries per row.
 */
export async function loadBrandSummaries(
  brandIds: string[],
): Promise<Map<string, BrandProfileSummary>> {
  const ids = [...new Set(brandIds)];
  if (ids.length === 0) return new Map();

  const [profiles, verifications] = await Promise.all([
    db.select().from(brandProfiles).where(inArray(brandProfiles.userId, ids)),
    db.select().from(brandVerifications).where(inArray(brandVerifications.userId, ids)),
  ]);

  const profileByUser = new Map(profiles.map((row) => [row.userId, row]));
  const verificationByUser = new Map(verifications.map((row) => [row.userId, row]));

  return new Map(
    ids.map((id) => [id, toBrandSummary(profileByUser.get(id), verificationByUser.get(id))]),
  );
}

export async function loadBrandSummary(brandId: string): Promise<BrandProfileSummary> {
  const [profile] = await db
    .select()
    .from(brandProfiles)
    .where(eq(brandProfiles.userId, brandId))
    .limit(1);
  const [verification] = await db
    .select()
    .from(brandVerifications)
    .where(eq(brandVerifications.userId, brandId))
    .limit(1);
  return toBrandSummary(profile, verification);
}

export function serializeRequest(
  record: RequestRecord,
  brandSummary?: BrandProfileSummary,
): RateCardRequest {
  return toRateCardRequest(record.row, {
    brandUsername: record.brandUsername,
    influencerUsername: record.influencerUsername,
    brandSummary,
  });
}
