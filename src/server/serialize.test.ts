import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import type {
  BrandProfileRow,
  BrandVerificationRow,
  ContractDeliveryRow,
  ContractRow,
  ContractSignatureRow,
  LiveStreamRow,
  RateCardRequestRow,
  RateCardRow,
  UserRow,
} from '@/db/schema';

import {
  profileCompletion,
  toAllowPolicy,
  toBlockedWord,
  toBrandProfile,
  toBrandSummary,
  toBrandVerification,
  toBrandVerificationForAdmin,
  toContract,
  toContractDelivery,
  toContractSignature,
  toEmailNotification,
  toPublicUser,
  toRateCard,
  toRateCardRequest,
  toStream,
  toUser,
} from './serialize';

/**
 * Next test target in the repo (see docs/ROADMAP.md, Phase 16): the
 * row → wire mappers in ./serialize — every /api/v1 response passes
 * through one of these. The mappers are the privacy boundary: the
 * public-user projection must not carry email/admin/status, the
 * delivery mapper must not carry the un-watermarked master URL, and
 * the non-admin verification view must not carry reviewer notes.
 * A spread or a renamed field here leaks silently to every client.
 */

const CREATED = new Date('2026-01-02T03:04:05.000Z');
const UPDATED = new Date('2026-02-03T04:05:06.000Z');

const userRow: UserRow = {
  id: 'user-1',
  email: 'aisha@example.com',
  username: 'aisha_creates',
  avatarUrl: 'https://cdn.example.com/a.png',
  bio: 'Jakarta lifestyle',
  accountType: 'influencer',
  accountStatus: 'active',
  contactName: 'Aisha Rahma',
  emailVerifiedAt: CREATED,
  isAdmin: false,
  channelTheme: {},
  createdAt: CREATED,
  updatedAt: UPDATED,
};

const brandProfileRow: BrandProfileRow = {
  userId: 'brand-1',
  brandName: 'Acme',
  legalCompanyName: 'PT Acme Indonesia',
  companyType: 'PT',
  industry: 'Beauty',
  companyDescription: 'Skincare for creators',
  website: 'https://acme.example.com',
  phone: '+62-21-555',
  companySize: '11-50',
  location: 'Jakarta',
  logoUrl: 'https://cdn.example.com/logo.png',
  contactName: 'Budi',
  socialLinks: [{ platform: 'instagram', url: 'https://instagram.com/acme' }],
  createdAt: CREATED,
  updatedAt: UPDATED,
};

const verificationRow: BrandVerificationRow = {
  id: 'ver-1',
  userId: 'brand-1',
  status: 'verified',
  legalCompanyName: 'PT Acme Indonesia',
  tradeName: 'Acme',
  businessType: 'PT',
  registeredAddress: 'Jl. Sudirman 1',
  website: 'https://acme.example.com',
  authorizedRepName: 'Budi',
  companyRegNumber: 'REG-1',
  nib: 'NIB-1',
  taxId: 'TAX-1',
  phone: '+62-21-555',
  notes: 'public notes',
  documentUrls: ['https://cdn.example.com/doc.pdf'],
  adminNotes: 'internal reviewer note',
  rejectionReason: '',
  reviewedBy: 'admin-1',
  reviewedAt: UPDATED,
  createdAt: CREATED,
  updatedAt: UPDATED,
};

describe('toUser / toPublicUser', () => {
  it('maps snake_case, ISO dates, and roles', () => {
    const user = toUser(userRow, ['influencer']);
    assert.equal(user.email, 'aisha@example.com');
    assert.equal(user.avatar_url, userRow.avatarUrl);
    assert.deepEqual(user.roles, ['influencer']);
    assert.equal(user.email_verified_at, CREATED.toISOString());
    assert.equal(user.created_at, CREATED.toISOString());
    assert.equal(user.updated_at, UPDATED.toISOString());
    assert.equal(user.contact_name, 'Aisha Rahma');
  });

  it('defaults roles to [] and empty contact / unverified email to undefined / null', () => {
    const user = toUser({ ...userRow, contactName: '', emailVerifiedAt: null });
    assert.deepEqual(user.roles, []);
    assert.equal(user.contact_name, undefined);
    assert.equal(user.email_verified_at, null);
  });

  it('public projection omits email, admin flag, status, and contact name', () => {
    const pub = toPublicUser({ ...userRow, isAdmin: true });
    assert.equal(pub.username, 'aisha_creates');
    for (const key of ['email', 'is_admin', 'account_status', 'contact_name', 'roles']) {
      assert.ok(!(key in pub), `${key} must not be in the public projection`);
    }
  });
});

describe('brand profile / completion / summary', () => {
  it('maps the profile and defaults null social links to []', () => {
    const profile = toBrandProfile({
      ...brandProfileRow,
      socialLinks: null as unknown as BrandProfileRow['socialLinks'],
    });
    assert.equal(profile.brand_name, 'Acme');
    assert.deepEqual(profile.social_links, []);
    assert.equal(profile.created_at, CREATED.toISOString());
  });

  it('profileCompletion: null and <3 filled incomplete, 3-6 partial, 7 complete', () => {
    assert.equal(profileCompletion(null), 'incomplete');
    assert.equal(profileCompletion(undefined), 'incomplete');
    const blank = {
      ...brandProfileRow,
      brandName: '', legalCompanyName: '', industry: '', companyType: '',
      companyDescription: '', website: '', contactName: '',
    };
    assert.equal(profileCompletion(blank), 'incomplete');
    assert.equal(profileCompletion({ ...blank, brandName: 'A', industry: 'B' }), 'incomplete');
    assert.equal(
      profileCompletion({ ...blank, brandName: 'A', industry: 'B', website: 'C' }),
      'partial',
    );
    assert.equal(profileCompletion(brandProfileRow), 'complete');
  });

  it('summary of nothing is empty strings, unverified, incomplete', () => {
    const summary = toBrandSummary(null, null);
    assert.equal(summary.brand_name, '');
    assert.equal(summary.logo_url, undefined);
    assert.equal(summary.verification_status, 'unverified');
    assert.equal(summary.profile_completion, 'incomplete');
  });

  it('summary carries profile fields and the verification status', () => {
    const summary = toBrandSummary(brandProfileRow, verificationRow);
    assert.equal(summary.brand_name, 'Acme');
    assert.equal(summary.logo_url, brandProfileRow.logoUrl);
    assert.equal(summary.verification_status, 'verified');
    assert.equal(summary.profile_completion, 'complete');
    assert.equal(toBrandSummary({ ...brandProfileRow, logoUrl: '' }, null).logo_url, undefined);
  });
});

describe('brand verification', () => {
  it('non-admin view omits admin notes and reviewer id', () => {
    const view = toBrandVerification(verificationRow);
    assert.equal(view.status, 'verified');
    assert.equal(view.rejection_reason, undefined);
    assert.equal(view.reviewed_at, UPDATED.toISOString());
    assert.ok(!('admin_notes' in view));
    assert.ok(!('reviewed_by' in view));
  });

  it('admin view adds admin notes; null documents default to []', () => {
    const view = toBrandVerificationForAdmin({
      ...verificationRow,
      documentUrls: null as unknown as BrandVerificationRow['documentUrls'],
      reviewedAt: null,
    });
    assert.equal(view.admin_notes, 'internal reviewer note');
    assert.deepEqual(view.document_urls, []);
    assert.equal(view.reviewed_at, null);
    assert.equal(
      toBrandVerificationForAdmin({ ...verificationRow, adminNotes: '' }).admin_notes,
      undefined,
    );
  });
});

describe('rate card / request', () => {
  const cardRow: RateCardRow = {
    id: 'card-1',
    influencerId: 'user-1',
    title: 'Rate card 2026',
    currency: 'IDR',
    status: 'published',
    content: { services: [] },
    coverImageUrl: '',
    validityDate: '2026-12-31',
    shareCount: 3,
    createdAt: CREATED,
    updatedAt: UPDATED,
  };

  it('maps the card, keeping the DATE column as YYYY-MM-DD', () => {
    const card = toRateCard(cardRow);
    assert.equal(card.influencer_id, 'user-1');
    assert.equal(card.validity_date, '2026-12-31');
    assert.equal(card.share_count, 3);
    assert.equal(toRateCard({ ...cardRow, validityDate: null }).validity_date, null);
  });

  it('request nulls become undefined and extras pass through', () => {
    const row: RateCardRequestRow = {
      id: 'req-1',
      brandId: 'brand-1',
      influencerId: 'user-1',
      status: 'pending',
      campaignBrief: 'Launch post',
      influencerMessage: '',
      rateCardId: null,
      rateCardSnapshot: null,
      archivedByInfluencer: false,
      archivedByBrand: true,
      createdAt: CREATED,
      updatedAt: UPDATED,
    };
    const req = toRateCardRequest(row, { brandUsername: 'acme' });
    assert.equal(req.influencer_message, undefined);
    assert.equal(req.rate_card_id, undefined);
    assert.equal(req.rate_card_snapshot, undefined);
    assert.equal(req.brand_username, 'acme');
    assert.equal(req.influencer_username, undefined);
    assert.equal(req.archived_by_brand, true);
  });
});

describe('contract / signature / delivery', () => {
  const contractRow: ContractRow = {
    id: 'ctr-1',
    rateCardRequestId: 'req-1',
    verificationCode: 'SPOT-CTR-1',
    status: 'released',
    title: 'Acme x Aisha',
    bodyJson: {
      title: 'Acme x Aisha',
      campaign_brief: 'Launch post',
      rate_card_snapshot: toRateCard({
        id: 'card-1', influencerId: 'user-1', title: 'Rate card', currency: 'IDR',
        status: 'published', content: { services: [] }, coverImageUrl: '',
        validityDate: null, shareCount: 0, createdAt: CREATED, updatedAt: UPDATED,
      }),
      brand_username: 'acme',
      influencer_username: 'aisha_creates',
      released_at: CREATED.toISOString(),
    },
    documentHash: 'a'.repeat(64),
    releasedBy: 'brand-1',
    releasedAt: CREATED,
    executedAt: null,
    reviewStatus: 'pending_review',
    reviewMessage: null,
    reviewedAt: null,
    reviewedBy: 'admin-1',
    createdAt: CREATED,
    updatedAt: UPDATED,
  };

  it('contract nulls become undefined/null and reviewer id is omitted', () => {
    const contract = toContract(contractRow, { brandUsername: 'acme' });
    assert.equal(contract.review_message, undefined);
    assert.equal(contract.reviewed_at, null);
    assert.equal(contract.executed_at, null);
    assert.equal(contract.released_at, CREATED.toISOString());
    assert.equal(contract.brand_username, 'acme');
    assert.ok(!('reviewed_by' in contract));
  });

  it('signature omits ip address and user agent', () => {
    const row: ContractSignatureRow = {
      id: 'sig-1',
      contractId: 'ctr-1',
      signerId: 'user-1',
      signerRole: 'influencer',
      signatureCode: 'SPOT-SIG-1',
      signatureImageUrl: 'https://cdn.example.com/sig.png',
      contentHash: 'b'.repeat(64),
      signedAt: UPDATED,
      ipAddress: '203.0.113.7',
      userAgent: 'Mozilla/5.0',
      createdAt: CREATED,
    };
    const sig = toContractSignature(row, { signerName: 'Aisha' });
    assert.equal(sig.signed_at, UPDATED.toISOString());
    assert.equal(sig.signer_name, 'Aisha');
    assert.ok(!('ip_address' in sig) && !('ipAddress' in sig));
    assert.ok(!('user_agent' in sig) && !('userAgent' in sig));
  });

  it('delivery omits the un-watermarked master and payment-proof public id', () => {
    const row: ContractDeliveryRow = {
      id: 'del-1',
      contractId: 'ctr-1',
      status: 'pending_submission',
      workType: 'image',
      title: 'Draft',
      originalPublicId: 'spotena/originals/1',
      originalUrl: 'https://cdn.example.com/master.png',
      previewUrl: null,
      finalUrl: null,
      previewMessage: null,
      brandFeedback: null,
      paymentProofUrl: null,
      paymentProofPublicId: 'spotena/proofs/1',
      submittedAt: null,
      previewAcceptedAt: null,
      paymentSubmittedAt: null,
      paymentConfirmedAt: null,
      completedAt: null,
      createdAt: CREATED,
      updatedAt: UPDATED,
    };
    const delivery = toContractDelivery(row);
    assert.equal(delivery.preview_url, undefined);
    assert.equal(delivery.submitted_at, null);
    for (const key of ['original_url', 'originalUrl', 'original_public_id', 'payment_proof_public_id']) {
      assert.ok(!(key in delivery), `${key} must not reach the wire`);
    }
  });
});

describe('blocked word / stream / allow policy / email notification', () => {
  const streamRow: LiveStreamRow = {
    id: 'stream-1',
    hostId: 'user-1',
    title: 'Live Q&A',
    description: '',
    youtubeVideoId: 'abc123XYZ_-',
    status: 'live',
    allowAlphabet: true,
    allowNumeric: false,
    allowSymbol: true,
    allowEmoji: false,
    startedAt: CREATED,
    endedAt: null,
    createdAt: CREATED,
    updatedAt: UPDATED,
  };

  it('blocked word omits influencer and creator ids', () => {
    const word = toBlockedWord({
      id: 'bw-1', word: 'scam', scope: 'global',
      influencerId: 'user-1', createdBy: 'admin-1', createdAt: CREATED,
    });
    assert.equal(word.word, 'scam');
    assert.equal(word.created_at, CREATED.toISOString());
    assert.ok(!('influencer_id' in word) && !('created_by' in word));
  });

  it('stream defaults viewer count to 0 and empty strings to undefined', () => {
    const stream = toStream(streamRow, { username: 'aisha_creates', avatarUrl: '' });
    assert.equal(stream.viewer_count, 0);
    assert.equal(stream.host_avatar, undefined);
    assert.equal(stream.description, undefined);
    assert.equal(stream.ended_at, null);
    assert.equal(
      toStream(streamRow, { username: 'aisha_creates', avatarUrl: 'a.png' }, 42).viewer_count,
      42,
    );
  });

  it('allow policy maps the four flags', () => {
    assert.deepEqual(toAllowPolicy(streamRow), {
      allow_alphabet: true,
      allow_numeric: false,
      allow_symbol: true,
      allow_emoji: false,
    });
  });

  it('email notification nulls become undefined', () => {
    const note = toEmailNotification({
      id: 'mail-1', kind: 'welcome', fromAddr: 'hi@spotena.com',
      toAddr: 'aisha@example.com', subject: 'Welcome', bodyPreview: null,
      status: 'sent', errorMessage: null, refType: null, refId: null,
      createdAt: CREATED,
    });
    assert.equal(note.from_addr, 'hi@spotena.com');
    assert.equal(note.body_preview, undefined);
    assert.equal(note.error_message, undefined);
    assert.equal(note.ref_id, undefined);
    assert.equal(note.created_at, CREATED.toISOString());
  });
});
