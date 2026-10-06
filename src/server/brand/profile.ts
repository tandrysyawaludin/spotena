import 'server-only';

import { eq } from 'drizzle-orm';
import { z } from 'zod';

import { db } from '@/db';
import { brandProfiles, type BrandProfileRow } from '@/db/schema';
import type { BrandProfile, BrandSocialLink } from '@/types';

/**
 * Timestamps Go emitted for a zero-valued struct. GetMine answers with a
 * synthetic empty profile rather than 404 when a brand has never saved one,
 * and the form binds against these fields, so the shape has to stay stable.
 */
const ZERO_TIME = '0001-01-01T00:00:00Z';

const socialLink = z.looseObject({ platform: z.string(), url: z.string() });

/** Port of handler.brandProfileUpdateRequest: every field optional, full replace. */
export const brandProfileUpdateSchema = z.object({
  brand_name: z.string().default(''),
  legal_company_name: z.string().default(''),
  company_type: z.string().default(''),
  industry: z.string().default(''),
  company_description: z.string().default(''),
  website: z.string().default(''),
  phone: z.string().default(''),
  company_size: z.string().default(''),
  location: z.string().default(''),
  logo_url: z.string().default(''),
  contact_name: z.string().default(''),
  social_links: z.array(socialLink).nullish(),
});

export type BrandProfileUpdate = z.infer<typeof brandProfileUpdateSchema>;

export async function findBrandProfile(userId: string): Promise<BrandProfileRow | null> {
  const [row] = await db
    .select()
    .from(brandProfiles)
    .where(eq(brandProfiles.userId, userId))
    .limit(1);
  return row ?? null;
}

/** Port of repository.brandProfileRepo.Upsert. */
export async function upsertBrandProfile(
  userId: string,
  input: BrandProfileUpdate,
): Promise<BrandProfileRow> {
  const values = {
    userId,
    brandName: input.brand_name,
    legalCompanyName: input.legal_company_name,
    companyType: input.company_type,
    industry: input.industry,
    companyDescription: input.company_description,
    website: input.website,
    phone: input.phone,
    companySize: input.company_size,
    location: input.location,
    logoUrl: input.logo_url,
    contactName: input.contact_name,
    socialLinks: (input.social_links ?? []) as BrandSocialLink[],
  };

  const [row] = await db
    .insert(brandProfiles)
    .values(values)
    .onConflictDoUpdate({
      target: brandProfiles.userId,
      set: { ...values, updatedAt: new Date() },
    })
    .returning();
  return row;
}

export function emptyBrandProfile(userId: string): BrandProfile {
  return {
    user_id: userId,
    brand_name: '',
    legal_company_name: '',
    company_type: '',
    industry: '',
    company_description: '',
    website: '',
    phone: '',
    company_size: '',
    location: '',
    logo_url: '',
    contact_name: '',
    social_links: [],
    created_at: ZERO_TIME,
    updated_at: ZERO_TIME,
  };
}
