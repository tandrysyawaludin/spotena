import 'server-only';

import { asc, eq } from 'drizzle-orm';
import { z } from 'zod';

import { db } from '@/db';
import { brandVerifications, type BrandVerificationRow } from '@/db/schema';
import type { BrandVerification } from '@/types';

const ZERO_TIME = '0001-01-01T00:00:00Z';
const ZERO_UUID = '00000000-0000-0000-0000-000000000000';

/** Port of handler.brandVerificationSubmitRequest's binding tags. */
export const verificationSubmitSchema = z.object({
  legal_company_name: z.string().min(1),
  trade_name: z.string().min(1),
  business_type: z.string().min(1),
  registered_address: z.string().min(1),
  website: z.string().min(1),
  authorized_rep_name: z.string().min(1),
  company_reg_number: z.string().default(''),
  nib: z.string().default(''),
  tax_id: z.string().default(''),
  phone: z.string().default(''),
  notes: z.string().default(''),
  document_urls: z.array(z.string()).nullish(),
});

export type VerificationSubmit = z.infer<typeof verificationSubmitSchema>;

/** Port of handler.adminReviewRequest. The Go binding accepted any status string. */
export const verificationReviewSchema = z.object({
  status: z.string().min(1),
  admin_notes: z.string().default(''),
  rejection_reason: z.string().default(''),
});

export async function findVerification(userId: string): Promise<BrandVerificationRow | null> {
  const [row] = await db
    .select()
    .from(brandVerifications)
    .where(eq(brandVerifications.userId, userId))
    .limit(1);
  return row ?? null;
}

/**
 * Port of repository.brandVerificationRepo.Upsert.
 *
 * A resubmission overwrites the applicant's answers and resets the status to
 * pending_review, but deliberately leaves admin_notes, rejection_reason and
 * the reviewer columns alone so the audit trail of the previous decision
 * survives.
 */
export async function upsertVerification(
  userId: string,
  input: VerificationSubmit,
): Promise<BrandVerificationRow> {
  const values = {
    userId,
    status: 'pending_review',
    legalCompanyName: input.legal_company_name,
    tradeName: input.trade_name,
    businessType: input.business_type,
    registeredAddress: input.registered_address,
    website: input.website,
    authorizedRepName: input.authorized_rep_name,
    companyRegNumber: input.company_reg_number,
    nib: input.nib,
    taxId: input.tax_id,
    phone: input.phone,
    notes: input.notes,
    documentUrls: input.document_urls ?? [],
  };

  const [row] = await db
    .insert(brandVerifications)
    .values(values)
    .onConflictDoUpdate({
      target: brandVerifications.userId,
      set: { ...values, updatedAt: new Date() },
    })
    .returning();
  return row;
}

/** Port of ListPending: the admin queue is only ever the pending bucket. */
export function listPendingVerifications(limit: number): Promise<BrandVerificationRow[]> {
  return db
    .select()
    .from(brandVerifications)
    .where(eq(brandVerifications.status, 'pending_review'))
    .orderBy(asc(brandVerifications.createdAt))
    .limit(limit);
}

export async function reviewVerification(
  id: string,
  review: { status: string; adminNotes: string; rejectionReason: string; reviewedBy: string },
): Promise<void> {
  await db
    .update(brandVerifications)
    .set({
      status: review.status,
      adminNotes: review.adminNotes,
      rejectionReason: review.rejectionReason,
      reviewedBy: review.reviewedBy,
      reviewedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(brandVerifications.id, id));
}

/** What GetMine returns before a brand has ever submitted. */
export function emptyVerification(userId: string): BrandVerification {
  return {
    id: ZERO_UUID,
    user_id: userId,
    status: 'unverified',
    legal_company_name: '',
    trade_name: '',
    business_type: '',
    registered_address: '',
    website: '',
    authorized_rep_name: '',
    company_reg_number: '',
    nib: '',
    tax_id: '',
    phone: '',
    notes: '',
    document_urls: [],
    created_at: ZERO_TIME,
    updated_at: ZERO_TIME,
  };
}
