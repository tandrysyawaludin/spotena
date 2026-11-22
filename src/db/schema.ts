import {
  bigserial,
  boolean,
  char,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

import type {
  BrandSocialLink,
  ChannelTheme,
  ContractBody,
  RateCardContent,
  RateCardSnapshot,
} from '@/types';

const createdAt = timestamp('created_at', { withTimezone: true }).notNull().defaultNow();
const updatedAt = timestamp('updated_at', { withTimezone: true }).notNull().defaultNow();

export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey(),
    email: varchar('email', { length: 255 }).notNull().unique(),
    username: varchar('username', { length: 255 }).notNull().unique(),
    avatarUrl: text('avatar_url').notNull().default(''),
    bio: text('bio').notNull().default(''),
    accountType: varchar('account_type', { length: 20 }).notNull().default('influencer'),
    accountStatus: varchar('account_status', { length: 20 }).notNull().default('active'),
    contactName: text('contact_name').notNull().default(''),
    emailVerifiedAt: timestamp('email_verified_at', { withTimezone: true }),
    isAdmin: boolean('is_admin').notNull().default(false),
    channelTheme: jsonb('channel_theme').$type<Partial<ChannelTheme>>().notNull().default({}),
    createdAt,
    updatedAt,
  },
  // The migration also carries a unique index on lower(username); expression
  // indexes have no drizzle representation and the schema file is not used to
  // generate DDL, so it lives only in supabase/migrations.
  () => [],
);

export const userRoles = pgTable(
  'user_roles',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    role: text('role').notNull(),
    createdAt,
  },
  (t) => [primaryKey({ columns: [t.userId, t.role] }), index('idx_user_roles_role').on(t.role)],
);

export const brandProfiles = pgTable('brand_profiles', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  brandName: text('brand_name').notNull().default(''),
  legalCompanyName: text('legal_company_name').notNull().default(''),
  companyType: text('company_type').notNull().default(''),
  industry: text('industry').notNull().default(''),
  companyDescription: text('company_description').notNull().default(''),
  website: text('website').notNull().default(''),
  phone: text('phone').notNull().default(''),
  companySize: text('company_size').notNull().default(''),
  location: text('location').notNull().default(''),
  logoUrl: text('logo_url').notNull().default(''),
  contactName: text('contact_name').notNull().default(''),
  socialLinks: jsonb('social_links').$type<BrandSocialLink[]>().notNull().default([]),
  createdAt,
  updatedAt,
});

export const brandVerifications = pgTable(
  'brand_verifications',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    status: varchar('status', { length: 30 }).notNull().default('unverified'),
    legalCompanyName: text('legal_company_name').notNull().default(''),
    tradeName: text('trade_name').notNull().default(''),
    businessType: text('business_type').notNull().default(''),
    registeredAddress: text('registered_address').notNull().default(''),
    website: text('website').notNull().default(''),
    authorizedRepName: text('authorized_rep_name').notNull().default(''),
    companyRegNumber: text('company_reg_number').notNull().default(''),
    nib: text('nib').notNull().default(''),
    taxId: text('tax_id').notNull().default(''),
    phone: text('phone').notNull().default(''),
    notes: text('notes').notNull().default(''),
    documentUrls: jsonb('document_urls').$type<string[]>().notNull().default([]),
    adminNotes: text('admin_notes').notNull().default(''),
    rejectionReason: text('rejection_reason').notNull().default(''),
    reviewedBy: uuid('reviewed_by').references(() => users.id),
    reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
    createdAt,
    updatedAt,
  },
  (t) => [uniqueIndex('brand_verifications_user_idx').on(t.userId)],
);

export const rateCards = pgTable(
  'rate_cards',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    influencerId: uuid('influencer_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    currency: varchar('currency', { length: 10 }).notNull().default('IDR'),
    status: varchar('status', { length: 20 }).notNull().default('draft'),
    content: jsonb('content').$type<RateCardContent>().notNull().default(sql`'{}'::jsonb`),
    coverImageUrl: text('cover_image_url').notNull().default(''),
    // DATE, not timestamp: the Go column is a calendar day with no zone.
    validityDate: date('validity_date'),
    shareCount: integer('share_count').notNull().default(0),
    createdAt,
    updatedAt,
  },
  (t) => [index('rate_cards_influencer_idx').on(t.influencerId)],
);

export const rateCardRequests = pgTable(
  'rate_card_requests',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    brandId: uuid('brand_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    influencerId: uuid('influencer_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    status: varchar('status', { length: 20 }).notNull().default('pending'),
    campaignBrief: text('campaign_brief').notNull().default(''),
    influencerMessage: text('influencer_message').notNull().default(''),
    rateCardId: uuid('rate_card_id').references(() => rateCards.id),
    rateCardSnapshot: jsonb('rate_card_snapshot').$type<RateCardSnapshot>(),
    archivedByInfluencer: boolean('archived_by_influencer').notNull().default(false),
    archivedByBrand: boolean('archived_by_brand').notNull().default(false),
    createdAt,
    updatedAt,
  },
  (t) => [
    index('rate_card_requests_brand_idx').on(t.brandId),
    index('rate_card_requests_influencer_idx').on(t.influencerId),
  ],
);

export const contracts = pgTable(
  'contracts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    rateCardRequestId: uuid('rate_card_request_id')
      .notNull()
      .unique()
      .references(() => rateCardRequests.id, { onDelete: 'cascade' }),
    verificationCode: varchar('verification_code', { length: 32 }).notNull().unique(),
    status: varchar('status', { length: 32 }).notNull().default('released'),
    title: text('title').notNull(),
    bodyJson: jsonb('body_json').$type<ContractBody>().notNull(),
    documentHash: char('document_hash', { length: 64 }).notNull(),
    releasedBy: uuid('released_by')
      .notNull()
      .references(() => users.id),
    releasedAt: timestamp('released_at', { withTimezone: true }).notNull().defaultNow(),
    executedAt: timestamp('executed_at', { withTimezone: true }),
    reviewStatus: varchar('review_status', { length: 32 }).notNull().default('pending_review'),
    reviewMessage: text('review_message'),
    reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
    reviewedBy: uuid('reviewed_by').references(() => users.id),
    createdAt,
    updatedAt,
  },
  (t) => [
    index('contracts_status_idx').on(t.status),
    index('contracts_review_status_idx').on(t.reviewStatus),
  ],
);

export const contractSignatures = pgTable(
  'contract_signatures',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    contractId: uuid('contract_id')
      .notNull()
      .references(() => contracts.id, { onDelete: 'cascade' }),
    signerId: uuid('signer_id')
      .notNull()
      .references(() => users.id),
    signerRole: varchar('signer_role', { length: 16 }).notNull(),
    signatureCode: varchar('signature_code', { length: 32 }).notNull().unique(),
    signatureImageUrl: text('signature_image_url').notNull(),
    contentHash: char('content_hash', { length: 64 }).notNull(),
    signedAt: timestamp('signed_at', { withTimezone: true }).notNull().defaultNow(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    createdAt,
  },
  (t) => [
    // One signature per party per contract; the second attempt must fail
    // rather than overwrite the first.
    unique('contract_signatures_contract_id_signer_role_key').on(t.contractId, t.signerRole),
    index('contract_signatures_signer_idx').on(t.signerId),
    index('contract_signatures_contract_idx').on(t.contractId),
  ],
);

export const contractDeliveries = pgTable(
  'contract_deliveries',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    contractId: uuid('contract_id')
      .notNull()
      .unique()
      .references(() => contracts.id, { onDelete: 'cascade' }),
    status: varchar('status', { length: 32 }).notNull().default('pending_submission'),
    workType: varchar('work_type', { length: 16 }).notNull().default('image'),
    title: text('title').notNull().default(''),
    originalPublicId: text('original_public_id'),
    originalUrl: text('original_url'),
    previewUrl: text('preview_url'),
    finalUrl: text('final_url'),
    previewMessage: text('preview_message'),
    brandFeedback: text('brand_feedback'),
    paymentProofUrl: text('payment_proof_url'),
    paymentProofPublicId: text('payment_proof_public_id'),
    submittedAt: timestamp('submitted_at', { withTimezone: true }),
    previewAcceptedAt: timestamp('preview_accepted_at', { withTimezone: true }),
    paymentSubmittedAt: timestamp('payment_submitted_at', { withTimezone: true }),
    paymentConfirmedAt: timestamp('payment_confirmed_at', { withTimezone: true }),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    createdAt,
    updatedAt,
  },
  (t) => [index('contract_deliveries_status_idx').on(t.status)],
);

export const blockedWords = pgTable(
  'blocked_words',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    word: text('word').notNull(),
    scope: text('scope').notNull(),
    influencerId: uuid('influencer_id').references(() => users.id, { onDelete: 'cascade' }),
    createdBy: uuid('created_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt,
  },
  (t) => [index('idx_blocked_words_influencer').on(t.influencerId)],
);

export const liveStreams = pgTable(
  'live_streams',
  {
    id: varchar('id', { length: 12 }).primaryKey(),
    hostId: uuid('host_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: text('title').notNull().default(''),
    description: text('description').notNull().default(''),
    youtubeVideoId: varchar('youtube_video_id', { length: 16 }).notNull(),
    status: varchar('status', { length: 16 }).notNull().default('live'),
    allowAlphabet: boolean('allow_alphabet').notNull().default(true),
    allowNumeric: boolean('allow_numeric').notNull().default(true),
    allowSymbol: boolean('allow_symbol').notNull().default(true),
    allowEmoji: boolean('allow_emoji').notNull().default(true),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
    endedAt: timestamp('ended_at', { withTimezone: true }),
    createdAt,
    updatedAt,
  },
  (t) => [index('live_streams_status_started_idx').on(t.status, t.startedAt.desc())],
);

export const liveBlockPatterns = pgTable(
  'live_block_patterns',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    streamId: varchar('stream_id', { length: 12 })
      .notNull()
      .references(() => liveStreams.id, { onDelete: 'cascade' }),
    pattern: text('pattern').notNull(),
    normalized: text('normalized').notNull(),
    contributorId: uuid('contributor_id').references(() => users.id, { onDelete: 'set null' }),
    contributorUsername: text('contributor_username').notNull().default(''),
    isHost: boolean('is_host').notNull().default(false),
    createdAt,
  },
  (t) => [
    uniqueIndex('live_block_patterns_unique').on(t.streamId, t.normalized),
    index('live_block_patterns_stream_idx').on(t.streamId),
  ],
);

export const liveMessages = pgTable(
  'live_messages',
  {
    id: bigserial('id', { mode: 'number' }).primaryKey(),
    streamId: varchar('stream_id', { length: 12 })
      .notNull()
      .references(() => liveStreams.id, { onDelete: 'cascade' }),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
    username: text('username').notNull(),
    avatarUrl: text('avatar_url').notNull().default(''),
    isHost: boolean('is_host').notNull().default(false),
    text: text('text').notNull(),
    createdAt,
  },
  (t) => [index('live_messages_stream_idx').on(t.streamId, t.id.desc())],
);

export const emailNotifications = pgTable(
  'email_notifications',
  {
    id: uuid('id').primaryKey(),
    kind: varchar('kind', { length: 64 }).notNull(),
    fromAddr: varchar('from_addr', { length: 255 }).notNull(),
    toAddr: varchar('to_addr', { length: 255 }).notNull(),
    subject: varchar('subject', { length: 500 }).notNull(),
    bodyPreview: text('body_preview'),
    status: varchar('status', { length: 32 }).notNull(),
    errorMessage: text('error_message'),
    refType: varchar('ref_type', { length: 64 }),
    refId: uuid('ref_id'),
    createdAt,
  },
  (t) => [index('idx_email_notifications_created_at').on(t.createdAt.desc())],
);

/** One row per real browser visit to a channel page (ROADMAP Phase 3). */
export const channelPageViews = pgTable(
  'channel_page_views',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    viewedAt: timestamp('viewed_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('channel_page_views_user_viewed_idx').on(t.userId, t.viewedAt.desc())],
);

export type UserRow = typeof users.$inferSelect;
export type BrandProfileRow = typeof brandProfiles.$inferSelect;
export type BrandVerificationRow = typeof brandVerifications.$inferSelect;
export type RateCardRow = typeof rateCards.$inferSelect;
export type RateCardRequestRow = typeof rateCardRequests.$inferSelect;
export type ContractRow = typeof contracts.$inferSelect;
export type ContractSignatureRow = typeof contractSignatures.$inferSelect;
export type ContractDeliveryRow = typeof contractDeliveries.$inferSelect;
export type BlockedWordRow = typeof blockedWords.$inferSelect;
export type LiveStreamRow = typeof liveStreams.$inferSelect;
export type LiveBlockPatternRow = typeof liveBlockPatterns.$inferSelect;
export type LiveMessageRow = typeof liveMessages.$inferSelect;
export type EmailNotificationRow = typeof emailNotifications.$inferSelect;
