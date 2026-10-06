import { parseChannelTheme } from '@/lib/channel-theme';
import type {
  BlockedWordRow,
  BrandProfileRow,
  BrandVerificationRow,
  ContractDeliveryRow,
  ContractRow,
  ContractSignatureRow,
  EmailNotificationRow,
  LiveStreamRow,
  RateCardRequestRow,
  RateCardRow,
  UserRow,
} from '@/db/schema';
import type {
  AccountStatus,
  AccountType,
  AllowPolicy,
  BlockedWord,
  BrandProfile,
  BrandProfileSummary,
  BrandVerification,
  BrandVerificationStatus,
  Contract,
  ContractDelivery,
  ContractReviewStatus,
  ContractSignature,
  ContractStatus,
  DeliveryStatus,
  EmailNotification,
  EmailStatus,
  ProfileCompletion,
  PublicUser,
  RateCard,
  RateCardRequest,
  RateCardRequestStatus,
  RateCardStatus,
  SignerRole,
  Stream,
  User,
  WorkType,
} from '@/types';

/**
 * Row → wire mappers.
 *
 * Drizzle hands back camelCase and Date objects; the API contract inherited
 * from the Go service is snake_case with RFC 3339 strings. Centralising the
 * translation keeps route handlers from leaking column names — and keeps
 * `password`-adjacent columns from being spread into a response by accident.
 */

const iso = (value: Date | null | undefined): string | null => value?.toISOString() ?? null;
const isoRequired = (value: Date): string => value.toISOString();

export function toUser(row: UserRow, roles: AccountType[] = []): User {
  return {
    id: row.id,
    email: row.email,
    username: row.username,
    avatar_url: row.avatarUrl,
    bio: row.bio,
    account_type: row.accountType as AccountType,
    roles,
    account_status: row.accountStatus as AccountStatus,
    contact_name: row.contactName || undefined,
    email_verified_at: iso(row.emailVerifiedAt),
    is_admin: row.isAdmin,
    channel_theme: parseChannelTheme(row.channelTheme),
    created_at: isoRequired(row.createdAt),
    updated_at: isoRequired(row.updatedAt),
  };
}

/**
 * Projection for anyone who is not the account owner. Email, admin flag, and
 * account status are deliberately absent — the Go handler used a separate
 * struct for the same reason.
 */
export function toPublicUser(row: UserRow): PublicUser {
  return {
    id: row.id,
    username: row.username,
    avatar_url: row.avatarUrl,
    bio: row.bio,
    account_type: row.accountType as AccountType,
    channel_theme: parseChannelTheme(row.channelTheme),
    created_at: isoRequired(row.createdAt),
  };
}

export function toBrandProfile(row: BrandProfileRow): BrandProfile {
  return {
    user_id: row.userId,
    brand_name: row.brandName,
    legal_company_name: row.legalCompanyName,
    company_type: row.companyType,
    industry: row.industry,
    company_description: row.companyDescription,
    website: row.website,
    phone: row.phone,
    company_size: row.companySize,
    location: row.location,
    logo_url: row.logoUrl,
    contact_name: row.contactName,
    social_links: row.socialLinks ?? [],
    created_at: isoRequired(row.createdAt),
    updated_at: isoRequired(row.updatedAt),
  };
}

/** Port of domain.BrandProfile.CompletionState. */
export function profileCompletion(row: BrandProfileRow | null | undefined): ProfileCompletion {
  if (!row) return 'incomplete';
  const required = [
    row.brandName,
    row.legalCompanyName,
    row.industry,
    row.companyType,
    row.companyDescription,
    row.website,
    row.contactName,
  ];
  const filled = required.filter(Boolean).length;
  if (filled === required.length) return 'complete';
  if (filled >= 3) return 'partial';
  return 'incomplete';
}

export function toBrandSummary(
  profile: BrandProfileRow | null | undefined,
  verification: BrandVerificationRow | null | undefined,
): BrandProfileSummary {
  return {
    brand_name: profile?.brandName ?? '',
    industry: profile?.industry ?? '',
    company_type: profile?.companyType ?? '',
    website: profile?.website ?? '',
    company_description: profile?.companyDescription ?? '',
    logo_url: profile?.logoUrl || undefined,
    // Port of BrandVerification.TrustLabel: no row means unverified.
    verification_status: (verification?.status as BrandVerificationStatus) || 'unverified',
    profile_completion: profileCompletion(profile),
  };
}

export function toBrandVerification(row: BrandVerificationRow): BrandVerification {
  return {
    id: row.id,
    user_id: row.userId,
    status: row.status as BrandVerificationStatus,
    legal_company_name: row.legalCompanyName,
    trade_name: row.tradeName,
    business_type: row.businessType,
    registered_address: row.registeredAddress,
    website: row.website,
    authorized_rep_name: row.authorizedRepName,
    company_reg_number: row.companyRegNumber,
    nib: row.nib,
    tax_id: row.taxId,
    phone: row.phone,
    notes: row.notes,
    document_urls: row.documentUrls ?? [],
    rejection_reason: row.rejectionReason || undefined,
    reviewed_at: iso(row.reviewedAt),
    created_at: isoRequired(row.createdAt),
    updated_at: isoRequired(row.updatedAt),
  };
}

/** Admin view, which additionally exposes internal reviewer notes. */
export function toBrandVerificationForAdmin(row: BrandVerificationRow): BrandVerification {
  return { ...toBrandVerification(row), admin_notes: row.adminNotes || undefined };
}

export function toRateCard(row: RateCardRow): RateCard {
  return {
    id: row.id,
    influencer_id: row.influencerId,
    title: row.title,
    currency: row.currency,
    status: row.status as RateCardStatus,
    content: row.content,
    cover_image_url: row.coverImageUrl,
    // validity_date is a DATE column; Drizzle returns 'YYYY-MM-DD' already.
    validity_date: row.validityDate,
    share_count: row.shareCount,
    created_at: isoRequired(row.createdAt),
    updated_at: isoRequired(row.updatedAt),
  };
}

export function toRateCardRequest(
  row: RateCardRequestRow,
  extra: {
    brandUsername?: string;
    influencerUsername?: string;
    brandSummary?: BrandProfileSummary;
  } = {},
): RateCardRequest {
  return {
    id: row.id,
    brand_id: row.brandId,
    influencer_id: row.influencerId,
    status: row.status as RateCardRequestStatus,
    campaign_brief: row.campaignBrief,
    influencer_message: row.influencerMessage || undefined,
    rate_card_id: row.rateCardId ?? undefined,
    rate_card_snapshot: row.rateCardSnapshot ?? undefined,
    archived_by_influencer: row.archivedByInfluencer,
    archived_by_brand: row.archivedByBrand,
    brand_username: extra.brandUsername,
    influencer_username: extra.influencerUsername,
    brand_summary: extra.brandSummary,
    created_at: isoRequired(row.createdAt),
    updated_at: isoRequired(row.updatedAt),
  };
}

export function toContract(
  row: ContractRow,
  extra: {
    brandUsername?: string;
    influencerUsername?: string;
    signatures?: ContractSignature[];
  } = {},
): Contract {
  return {
    id: row.id,
    rate_card_request_id: row.rateCardRequestId,
    verification_code: row.verificationCode,
    status: row.status as ContractStatus,
    review_status: row.reviewStatus as ContractReviewStatus,
    review_message: row.reviewMessage ?? undefined,
    reviewed_at: iso(row.reviewedAt),
    title: row.title,
    body_json: row.bodyJson,
    document_hash: row.documentHash,
    released_by: row.releasedBy,
    released_at: isoRequired(row.releasedAt),
    executed_at: iso(row.executedAt),
    brand_username: extra.brandUsername,
    influencer_username: extra.influencerUsername,
    signatures: extra.signatures,
    created_at: isoRequired(row.createdAt),
    updated_at: isoRequired(row.updatedAt),
  };
}

export function toContractSignature(
  row: ContractSignatureRow,
  extra: { signerName?: string; contractTitle?: string; verificationCode?: string } = {},
): ContractSignature {
  return {
    id: row.id,
    contract_id: row.contractId,
    signer_id: row.signerId,
    signer_role: row.signerRole as SignerRole,
    signature_code: row.signatureCode,
    signature_image_url: row.signatureImageUrl,
    content_hash: row.contentHash,
    signed_at: isoRequired(row.signedAt),
    signer_name: extra.signerName,
    contract_title: extra.contractTitle,
    verification_code: extra.verificationCode,
  };
}

export function toContractDelivery(row: ContractDeliveryRow): ContractDelivery {
  return {
    id: row.id,
    contract_id: row.contractId,
    status: row.status as DeliveryStatus,
    work_type: row.workType as WorkType,
    title: row.title,
    // original_url is intentionally omitted: it is the un-watermarked master,
    // which the brand must not receive until payment is confirmed. The route
    // promotes it to final_url at that point.
    preview_url: row.previewUrl ?? undefined,
    final_url: row.finalUrl ?? undefined,
    preview_message: row.previewMessage ?? undefined,
    brand_feedback: row.brandFeedback ?? undefined,
    payment_proof_url: row.paymentProofUrl ?? undefined,
    submitted_at: iso(row.submittedAt),
    preview_accepted_at: iso(row.previewAcceptedAt),
    payment_submitted_at: iso(row.paymentSubmittedAt),
    payment_confirmed_at: iso(row.paymentConfirmedAt),
    completed_at: iso(row.completedAt),
  };
}

export function toBlockedWord(row: BlockedWordRow): BlockedWord {
  return {
    id: row.id,
    word: row.word,
    scope: row.scope as 'global' | 'influencer',
    created_at: isoRequired(row.createdAt),
  };
}

export function toStream(
  row: LiveStreamRow,
  host: { username: string; avatarUrl: string },
  viewerCount = 0,
): Stream {
  return {
    id: row.id,
    host_id: row.hostId,
    host_username: host.username,
    host_avatar: host.avatarUrl || undefined,
    title: row.title,
    description: row.description || undefined,
    youtube_video_id: row.youtubeVideoId,
    status: row.status as 'live' | 'ended',
    viewer_count: viewerCount,
    started_at: isoRequired(row.startedAt),
    ended_at: iso(row.endedAt),
  };
}

export function toAllowPolicy(row: LiveStreamRow): AllowPolicy {
  return {
    allow_alphabet: row.allowAlphabet,
    allow_numeric: row.allowNumeric,
    allow_symbol: row.allowSymbol,
    allow_emoji: row.allowEmoji,
  };
}

export function toEmailNotification(row: EmailNotificationRow): EmailNotification {
  return {
    id: row.id,
    kind: row.kind,
    from_addr: row.fromAddr,
    to_addr: row.toAddr,
    subject: row.subject,
    body_preview: row.bodyPreview ?? undefined,
    status: row.status as EmailStatus,
    error_message: row.errorMessage ?? undefined,
    ref_type: row.refType ?? undefined,
    ref_id: row.refId ?? undefined,
    created_at: isoRequired(row.createdAt),
  };
}
