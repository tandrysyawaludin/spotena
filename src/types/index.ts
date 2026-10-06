/**
 * The HTTP contract, ported from internal/domain and web/src/types.
 *
 * Field names stay snake_case because these shapes cross the wire exactly as
 * the Go handlers emitted them. The Drizzle layer uses camelCase row types;
 * the mappers in src/server/serialize.ts translate between the two, so this
 * file is the single definition of what a client may rely on.
 */

// ---------------------------------------------------------------------------
// Accounts
// ---------------------------------------------------------------------------

export type AccountType = 'influencer' | 'brand';
export type AccountStatus = 'unverified' | 'active' | 'suspended' | 'rejected';

export const ACCOUNT_TYPES = ['influencer', 'brand'] as const;
export const ACCOUNT_STATUSES = ['unverified', 'active', 'suspended', 'rejected'] as const;

export interface User {
  id: string;
  email: string;
  username: string;
  avatar_url: string;
  bio: string;
  account_type: AccountType;
  roles?: AccountType[];
  account_status: AccountStatus;
  contact_name?: string;
  email_verified_at?: string | null;
  is_admin: boolean;
  channel_theme?: ChannelTheme;
  created_at: string;
  updated_at: string;
}

/** Public projection used by the channel page and user listings. */
export interface PublicUser {
  id: string;
  username: string;
  avatar_url: string;
  bio: string;
  account_type: AccountType;
  channel_theme?: ChannelTheme;
  created_at: string;
}

// ---------------------------------------------------------------------------
// Channel theme (internal/domain/channel_theme.go)
// ---------------------------------------------------------------------------

export interface ChannelTheme {
  primary_color: string;
  accent_color: string;
  background_color: string;
  background_image_url?: string;
  background_public_id?: string;
  button_style: string;
  card_style: string;
  button_animation?: string;
  card_animation?: string;
}

// ---------------------------------------------------------------------------
// Brands
// ---------------------------------------------------------------------------

export interface BrandSocialLink {
  platform: string;
  url: string;
}

export interface BrandProfile {
  user_id: string;
  brand_name: string;
  legal_company_name: string;
  company_type: string;
  industry: string;
  company_description: string;
  website: string;
  phone: string;
  company_size: string;
  location: string;
  logo_url: string;
  contact_name: string;
  social_links: BrandSocialLink[];
  created_at: string;
  updated_at: string;
}

export type ProfileCompletion = 'complete' | 'partial' | 'incomplete';

/** What an influencer sees about a brand when reviewing a request. */
export interface BrandProfileSummary {
  brand_name: string;
  industry: string;
  company_type: string;
  website: string;
  company_description: string;
  logo_url?: string;
  verification_status: BrandVerificationStatus;
  profile_completion: ProfileCompletion;
}

export type BrandVerificationStatus =
  | 'unverified'
  | 'pending_review'
  | 'needs_more_info'
  | 'verified'
  | 'rejected'
  | 'suspended';

export interface BrandVerification {
  id: string;
  user_id: string;
  status: BrandVerificationStatus;
  legal_company_name: string;
  trade_name: string;
  business_type: string;
  registered_address: string;
  website: string;
  authorized_rep_name: string;
  company_reg_number: string;
  nib: string;
  tax_id: string;
  phone: string;
  notes: string;
  document_urls: string[];
  admin_notes?: string;
  rejection_reason?: string;
  reviewed_at?: string | null;
  created_at: string;
  updated_at: string;
}

// ---------------------------------------------------------------------------
// Rate cards
// ---------------------------------------------------------------------------

export type RateCardStatus = 'draft' | 'published' | 'archived';

export interface RateCardService {
  name: string;
  platform?: string;
  description?: string;
  deliverables?: string;
  quantity?: number;
  price: number;
  estimated_days?: number;
}

export interface RateCardAddon {
  name: string;
  description?: string;
  price: number;
}

export interface RateCardTerms {
  revision_limit?: string;
  payment_terms?: string;
  usage_rights?: string;
  exclusivity?: string;
  content_approval?: string;
  cancellation_policy?: string;
  turnaround_time?: string;
  custom_notes?: string;
}

export interface RateCardContent {
  description?: string;
  introduction?: string;
  services: RateCardService[];
  addons?: RateCardAddon[];
  terms?: RateCardTerms;
  portfolio_links?: string[];
  audience_insights?: string;
  additional_notes?: string;
}

export interface RateCard {
  id: string;
  influencer_id: string;
  title: string;
  currency: string;
  status: RateCardStatus;
  content: RateCardContent;
  cover_image_url: string;
  validity_date?: string | null;
  share_count: number;
  created_at: string;
  updated_at: string;
}

/** Frozen copy of a rate card stored on an approved request. */
export type RateCardSnapshot = RateCard;

export type RateCardRequestStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export interface RateCardRequest {
  id: string;
  brand_id: string;
  influencer_id: string;
  status: RateCardRequestStatus;
  campaign_brief: string;
  influencer_message?: string;
  rate_card_id?: string;
  rate_card_snapshot?: RateCardSnapshot;
  archived_by_influencer: boolean;
  archived_by_brand: boolean;
  brand_username?: string;
  influencer_username?: string;
  brand_summary?: BrandProfileSummary;
  created_at: string;
  updated_at: string;
}

// ---------------------------------------------------------------------------
// Contracts
// ---------------------------------------------------------------------------

export type ContractStatus = 'released' | 'partially_signed' | 'executed' | 'voided';
export type ContractReviewStatus =
  | 'pending_review'
  | 'accepted'
  | 'changes_requested'
  | 'declined';
export type SignerRole = 'brand' | 'influencer';

/**
 * The document frozen at release and covered by `document_hash`.
 *
 * Field order matches the Go struct that was marshalled and hashed, and the
 * two optional fields are omitted entirely when empty rather than stored as
 * "". Reordering or adding keys would make existing hashes unreproducible.
 */
export interface ContractBody {
  title: string;
  campaign_brief: string;
  influencer_message?: string;
  rate_card_snapshot: RateCardSnapshot;
  brand_username: string;
  influencer_username: string;
  brand_name?: string;
  released_at: string;
}

export interface ContractSignature {
  id: string;
  contract_id: string;
  signer_id: string;
  signer_role: SignerRole;
  signature_code: string;
  signature_image_url: string;
  content_hash: string;
  signed_at: string;
  signer_name?: string;
  contract_title?: string;
  verification_code?: string;
}

export interface Contract {
  id: string;
  rate_card_request_id: string;
  verification_code: string;
  status: ContractStatus;
  review_status: ContractReviewStatus;
  review_message?: string;
  reviewed_at?: string | null;
  title: string;
  body_json: ContractBody;
  document_hash: string;
  released_by: string;
  released_at: string;
  executed_at?: string | null;
  brand_username?: string;
  influencer_username?: string;
  signatures?: ContractSignature[];
  created_at: string;
  updated_at: string;
}

/** Public, unauthenticated response for /verify/:code. */
export interface ContractVerification {
  valid: boolean;
  verification_code: string;
  status: ContractStatus;
  title: string;
  document_hash: string;
  released_at: string;
  executed_at?: string | null;
  brand_username: string;
  influencer_username: string;
  signatures: ContractSignature[];
}

export type DeliveryStatus =
  | 'pending_submission'
  | 'preview_submitted'
  | 'preview_accepted'
  | 'payment_submitted'
  | 'payment_confirmed'
  | 'completed';

export type WorkType = 'image' | 'video' | 'file';

export interface ContractDelivery {
  id: string;
  contract_id: string;
  status: DeliveryStatus;
  work_type: WorkType;
  title: string;
  preview_url?: string;
  final_url?: string;
  preview_message?: string;
  brand_feedback?: string;
  payment_proof_url?: string;
  submitted_at?: string | null;
  preview_accepted_at?: string | null;
  payment_submitted_at?: string | null;
  payment_confirmed_at?: string | null;
  completed_at?: string | null;
}

// ---------------------------------------------------------------------------
// Live streaming
// ---------------------------------------------------------------------------

export interface Stream {
  id: string;
  host_id: string;
  host_username: string;
  host_avatar?: string;
  title: string;
  description?: string;
  youtube_video_id: string;
  status: 'live' | 'ended';
  viewer_count: number;
  started_at: string;
  ended_at?: string | null;
}

export interface ChatMessage {
  id: string;
  stream_id: string;
  user_id: string;
  username: string;
  avatar?: string;
  text: string;
  created_at: string;
  is_host: boolean;
}

export interface LiveConfig {
  ai_moderation_enabled: boolean;
  max_message_length: number;
}

export interface BlockPattern {
  pattern: string;
  by_user_id: string;
  by_username: string;
  is_host_added: boolean;
  added_at: string;
}

export interface AllowPolicy {
  allow_alphabet: boolean;
  allow_numeric: boolean;
  allow_symbol: boolean;
  allow_emoji: boolean;
}

export interface PricingResponse {
  is_free: boolean;
}

// ---------------------------------------------------------------------------
// Moderation + admin
// ---------------------------------------------------------------------------

export interface BlockedWord {
  id: string;
  word: string;
  scope: 'global' | 'influencer';
  created_at: string;
}

export type EmailStatus = 'sent' | 'failed' | 'skipped';

export interface EmailNotification {
  id: string;
  kind: string;
  from_addr: string;
  to_addr: string;
  subject: string;
  body_preview?: string;
  status: EmailStatus;
  error_message?: string;
  ref_type?: string;
  ref_id?: string;
  created_at: string;
}
