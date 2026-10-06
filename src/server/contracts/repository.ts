import 'server-only';

import { desc, eq, or, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';

import { db } from '@/db';
import {
  brandProfiles,
  contractDeliveries,
  contractSignatures,
  contracts,
  rateCardRequests,
  users,
  type ContractDeliveryRow,
  type ContractRow,
  type ContractSignatureRow,
  type RateCardRequestRow,
  type UserRow,
} from '@/db/schema';
import type {
  ContractReviewStatus,
  ContractStatus,
  DeliveryStatus,
  SignerRole,
  WorkType,
} from '@/types';

/**
 * Data access for the contract lifecycle, ported from
 * repository.ContractRepository and repository.ContractDeliveryRepository.
 *
 * Every contract read joins through the rate card request to both parties, the
 * way the Go `baseQuery` did: the brand and influencer usernames are part of
 * the wire shape, and their ids are what authorisation is decided on.
 */

const brandUser = alias(users, 'bu');
const influencerUser = alias(users, 'iu');

export interface ContractContext {
  row: ContractRow;
  brandId: string;
  influencerId: string;
  brandUsername: string;
  influencerUsername: string;
}

export interface SignatureRecord {
  row: ContractSignatureRow;
  signerName: string;
  contractTitle: string;
  verificationCode: string;
}

function contractQuery() {
  return db
    .select({
      row: contracts,
      brandId: rateCardRequests.brandId,
      influencerId: rateCardRequests.influencerId,
      brandUsername: brandUser.username,
      influencerUsername: influencerUser.username,
    })
    .from(contracts)
    .innerJoin(rateCardRequests, eq(rateCardRequests.id, contracts.rateCardRequestId))
    .innerJoin(brandUser, eq(brandUser.id, rateCardRequests.brandId))
    .innerJoin(influencerUser, eq(influencerUser.id, rateCardRequests.influencerId));
}

export async function findContractById(id: string): Promise<ContractContext | null> {
  const [found] = await contractQuery().where(eq(contracts.id, id)).limit(1);
  return found ?? null;
}

export async function findContractByRequestId(requestId: string): Promise<ContractContext | null> {
  const [found] = await contractQuery()
    .where(eq(contracts.rateCardRequestId, requestId))
    .limit(1);
  return found ?? null;
}

export async function findContractByVerificationCode(
  code: string,
): Promise<ContractContext | null> {
  const [found] = await contractQuery().where(eq(contracts.verificationCode, code)).limit(1);
  return found ?? null;
}

export async function listContractsForUser(userId: string): Promise<ContractContext[]> {
  return contractQuery()
    .where(or(eq(rateCardRequests.brandId, userId), eq(rateCardRequests.influencerId, userId)))
    .orderBy(desc(contracts.releasedAt));
}

export async function insertContract(values: {
  rateCardRequestId: string;
  verificationCode: string;
  title: string;
  /** The Go-marshalled document; the same bytes that were hashed. */
  bodyJson: string;
  documentHash: string;
  releasedBy: string;
  releasedAt: Date;
}): Promise<ContractRow> {
  const [created] = await db
    .insert(contracts)
    .values({
      ...values,
      // Inserted as pre-encoded JSON rather than a JS object so the stored
      // document is exactly what the digest was taken over.
      bodyJson: sql`${values.bodyJson}::jsonb`,
      status: 'released' satisfies ContractStatus,
      reviewStatus: 'pending_review' satisfies ContractReviewStatus,
    })
    .returning();
  return created;
}

export async function deleteContract(id: string): Promise<void> {
  await db.delete(contracts).where(eq(contracts.id, id));
}

export async function updateContractStatus(
  id: string,
  status: ContractStatus,
  executedAt: Date | null,
): Promise<ContractRow> {
  const [updated] = await db
    .update(contracts)
    .set({ status, executedAt, updatedAt: new Date() })
    .where(eq(contracts.id, id))
    .returning();
  return updated;
}

export async function updateContractReview(
  id: string,
  review: {
    reviewStatus: ContractReviewStatus;
    reviewMessage: string;
    reviewedBy: string;
    reviewedAt: Date;
    status: ContractStatus;
  },
): Promise<ContractRow> {
  const [updated] = await db
    .update(contracts)
    .set({
      reviewStatus: review.reviewStatus,
      // NULLIF($3, '') in the Go statement: an empty message is stored as NULL
      // so `review_message` is absent rather than blank on the wire.
      reviewMessage: review.reviewMessage || null,
      reviewedBy: review.reviewedBy,
      reviewedAt: review.reviewedAt,
      status: review.status,
      updatedAt: new Date(),
    })
    .where(eq(contracts.id, id))
    .returning();
  return updated;
}

export async function insertSignature(values: {
  contractId: string;
  signerId: string;
  signerRole: SignerRole;
  signatureCode: string;
  signatureImageUrl: string;
  contentHash: string;
  signedAt: Date;
  ipAddress: string | null;
  userAgent: string | null;
}): Promise<ContractSignatureRow> {
  const [created] = await db.insert(contractSignatures).values(values).returning();
  return created;
}

function signatureQuery() {
  return db
    .select({
      row: contractSignatures,
      signerName: users.username,
      contractTitle: contracts.title,
      verificationCode: contracts.verificationCode,
    })
    .from(contractSignatures)
    .innerJoin(contracts, eq(contracts.id, contractSignatures.contractId))
    .leftJoin(users, eq(users.id, contractSignatures.signerId));
}

export async function listSignatures(contractId: string): Promise<SignatureRecord[]> {
  const rows = await signatureQuery()
    .where(eq(contractSignatures.contractId, contractId))
    .orderBy(contractSignatures.signedAt);
  return rows.map((row) => ({ ...row, signerName: row.signerName ?? '' }));
}

export async function listSignatureHistory(userId: string): Promise<SignatureRecord[]> {
  const rows = await signatureQuery()
    .where(eq(contractSignatures.signerId, userId))
    .orderBy(desc(contractSignatures.signedAt));
  return rows.map((row) => ({ ...row, signerName: row.signerName ?? '' }));
}

export interface RateCardRequestContext extends RateCardRequestRow {
  brandUsername: string;
  influencerUsername: string;
  /**
   * The snapshot as Postgres prints it. The release hash has to cover these
   * bytes, and the driver's JSON.parse would rewrite number literals and drop
   * jsonb's key order on the way through.
   */
  rateCardSnapshotJson: string | null;
}

export async function findRateCardRequest(id: string): Promise<RateCardRequestContext | null> {
  const [found] = await db
    .select({
      row: rateCardRequests,
      brandUsername: brandUser.username,
      influencerUsername: influencerUser.username,
      rateCardSnapshotJson: sql<
        string | null
      >`${rateCardRequests.rateCardSnapshot}::text`.as('rate_card_snapshot_json'),
    })
    .from(rateCardRequests)
    .innerJoin(brandUser, eq(brandUser.id, rateCardRequests.brandId))
    .innerJoin(influencerUser, eq(influencerUser.id, rateCardRequests.influencerId))
    .where(eq(rateCardRequests.id, id))
    .limit(1);

  if (!found) return null;
  return {
    ...found.row,
    brandUsername: found.brandUsername,
    influencerUsername: found.influencerUsername,
    rateCardSnapshotJson: found.rateCardSnapshotJson,
  };
}

export async function findBrandName(userId: string): Promise<string> {
  const [profile] = await db
    .select({ brandName: brandProfiles.brandName })
    .from(brandProfiles)
    .where(eq(brandProfiles.userId, userId))
    .limit(1);
  return profile?.brandName ?? '';
}

export async function findUserById(id: string): Promise<UserRow | null> {
  const [found] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return found ?? null;
}

// ---------------------------------------------------------------------------
// Deliveries
// ---------------------------------------------------------------------------

export async function findDelivery(contractId: string): Promise<ContractDeliveryRow | null> {
  const [found] = await db
    .select()
    .from(contractDeliveries)
    .where(eq(contractDeliveries.contractId, contractId))
    .limit(1);
  return found ?? null;
}

/**
 * Port of repository.EnsureDelivery. `contract_deliveries.contract_id` is
 * unique, so two concurrent first reads race; the insert ignores the conflict
 * and the loser re-reads the winner's row.
 */
export async function ensureDelivery(contractId: string): Promise<ContractDeliveryRow> {
  const existing = await findDelivery(contractId);
  if (existing) return existing;

  const [created] = await db
    .insert(contractDeliveries)
    .values({
      contractId,
      status: 'pending_submission' satisfies DeliveryStatus,
      workType: 'image' satisfies WorkType,
    })
    .onConflictDoNothing({ target: contractDeliveries.contractId })
    .returning();

  if (created) return created;

  const raced = await findDelivery(contractId);
  if (!raced) throw new Error('delivery row vanished after insert');
  return raced;
}

export type DeliveryPatch = Partial<
  Pick<
    ContractDeliveryRow,
    | 'status'
    | 'workType'
    | 'title'
    | 'originalPublicId'
    | 'originalUrl'
    | 'previewUrl'
    | 'finalUrl'
    | 'previewMessage'
    | 'brandFeedback'
    | 'paymentProofUrl'
    | 'paymentProofPublicId'
    | 'submittedAt'
    | 'previewAcceptedAt'
    | 'paymentSubmittedAt'
    | 'paymentConfirmedAt'
    | 'completedAt'
  >
>;

export async function updateDelivery(
  id: string,
  patch: DeliveryPatch,
): Promise<ContractDeliveryRow> {
  const [updated] = await db
    .update(contractDeliveries)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(contractDeliveries.id, id))
    .returning();
  return updated;
}
