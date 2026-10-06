import 'server-only';

import type { UserRow } from '@/db/schema';
import { env } from '@/lib/env';

import { escapeHtml as e, sendAsync } from './mailer';

/**
 * Transactional notifications, ported from internal/email/notify.go.
 * Subjects and bodies are kept verbatim so existing inbox filters still match.
 *
 * NotifyBrandVerification is gone: Supabase Auth owns the confirmation email
 * now, and its template is configured in the Supabase dashboard rather than
 * here.
 */

export const EMAIL_KINDS = {
  newUser: 'new_user',
  rateCardRequestInfluencer: 'rate_card_request_influencer',
  rateCardRequestBrand: 'rate_card_request_brand',
  contractReleased: 'contract_released',
  contractReviewBrand: 'contract_review_brand',
  contractAcceptedBrand: 'contract_accepted_brand',
} as const;

const url = (path: string) => `${env.siteUrl}${path}`;

export function notifyNewUser(user: UserRow): void {
  if (!env.email.adminEmail) return;
  sendAsync({
    kind: EMAIL_KINDS.newUser,
    to: env.email.adminEmail,
    subject: `[Spotena] New user: ${user.username}`,
    text:
      `New Spotena registration\n\nUsername: ${user.username}\n` +
      `Email: ${user.email}\nType: ${user.accountType}\nUser ID: ${user.id}\n`,
    html: `<p><strong>New Spotena registration</strong></p>
<ul>
<li>Username: ${e(user.username)}</li>
<li>Email: ${e(user.email)}</li>
<li>Account type: ${e(user.accountType)}</li>
<li>User ID: ${user.id}</li>
</ul>`,
    refType: 'user',
    refId: user.id,
  });
}

export function notifyRateCardRequest(
  influencer: UserRow,
  brandName: string,
  request: { id: string; campaignBrief: string },
): void {
  const detailsUrl = url('/rate-card-requests');
  sendAsync({
    kind: EMAIL_KINDS.rateCardRequestInfluencer,
    to: influencer.email,
    subject: `[Spotena] ${brandName} requested your rate card`,
    text:
      `Hi ${influencer.username},\n\n${brandName} requested your rate card.\n\n` +
      `Campaign brief:\n${request.campaignBrief}\n\nSee details: ${detailsUrl}\n`,
    html: `<p>Hi <strong>${e(influencer.username)}</strong>,</p>
<p><strong>${e(brandName)}</strong> requested your rate card.</p>
<p><strong>Campaign brief:</strong><br>${e(request.campaignBrief)}</p>
<p><a href="${e(detailsUrl)}">See Details</a></p>`,
    refType: 'rate_card_request',
    refId: request.id,
  });
}

export function notifyRateCardApproved(
  brand: UserRow,
  influencerUsername: string,
  requestId: string,
): void {
  const detailsUrl = url('/brand/requests');
  sendAsync({
    kind: EMAIL_KINDS.rateCardRequestBrand,
    to: brand.email,
    subject: `[Spotena] @${influencerUsername} shared a rate card with you`,
    text: `Hi,\n\n@${influencerUsername} approved your rate card request.\n\nView rate card: ${detailsUrl}\n`,
    html: `<p>Hi,</p>
<p><strong>@${e(influencerUsername)}</strong> approved your rate card request.</p>
<p><a href="${e(detailsUrl)}">View Rate Card</a></p>`,
    refType: 'rate_card_request',
    refId: requestId,
  });
}

export function notifyRateCardRejected(
  brand: UserRow,
  influencerUsername: string,
  requestId: string,
): void {
  const detailsUrl = url('/brand/requests');
  sendAsync({
    kind: EMAIL_KINDS.rateCardRequestBrand,
    to: brand.email,
    subject: `[Spotena] @${influencerUsername} declined your rate card request`,
    text: `Hi,\n\n@${influencerUsername} declined your rate card request.\n\nView requests: ${detailsUrl}\n`,
    html: `<p>Hi,</p>
<p><strong>@${e(influencerUsername)}</strong> declined your rate card request.</p>
<p><a href="${e(detailsUrl)}">View Requests</a></p>`,
    refType: 'rate_card_request',
    refId: requestId,
  });
}

export function notifyContractReleased(
  influencer: UserRow,
  brandName: string,
  contractId: string,
): void {
  const detailsUrl = url(`/contracts/${contractId}`);
  sendAsync({
    kind: EMAIL_KINDS.contractReleased,
    to: influencer.email,
    subject: `[Spotena] ${brandName} sent you a collaboration contract`,
    text:
      `Hi ${influencer.username},\n\n${brandName} released a collaboration contract ` +
      `for your review.\n\nReview and respond: ${detailsUrl}\n`,
    html: `<p>Hi <strong>${e(influencer.username)}</strong>,</p>
<p><strong>${e(brandName)}</strong> released a collaboration contract for your review.</p>
<p><a href="${e(detailsUrl)}">Review contract</a></p>`,
    refType: 'contract',
    refId: contractId,
  });
}

export function notifyContractReview(
  brand: UserRow,
  influencerUsername: string,
  contractId: string,
  action: 'decline' | 'request_changes',
  reviewMessage: string,
): void {
  const detailsUrl = url(`/contracts/${contractId}`);
  const declined = action === 'decline';
  const subject = declined
    ? `[Spotena] @${influencerUsername} declined the contract`
    : `[Spotena] @${influencerUsername} requested contract changes`;
  const lead = declined
    ? `@${influencerUsername} declined the collaboration contract.`
    : `@${influencerUsername} requested changes to the collaboration contract.`;

  sendAsync({
    kind: EMAIL_KINDS.contractReviewBrand,
    to: brand.email,
    subject,
    text: `Hi,\n\n${lead}\n\nMessage:\n${reviewMessage}\n\nView contract: ${detailsUrl}\n`,
    html: `<p>Hi,</p>
<p><strong>${e(lead)}</strong></p>
<p><strong>Message:</strong><br>${e(reviewMessage)}</p>
<p><a href="${e(detailsUrl)}">View contract</a></p>`,
    refType: 'contract',
    refId: contractId,
  });
}

export function notifyContractAccepted(
  brand: UserRow,
  influencerUsername: string,
  contractId: string,
): void {
  const detailsUrl = url(`/contracts/${contractId}`);
  sendAsync({
    kind: EMAIL_KINDS.contractAcceptedBrand,
    to: brand.email,
    subject: `[Spotena] @${influencerUsername} accepted the contract terms`,
    text:
      `Hi,\n\n@${influencerUsername} accepted the contract terms. ` +
      `You can now sign the agreement.\n\nSign contract: ${detailsUrl}\n`,
    html: `<p>Hi,</p>
<p><strong>@${e(influencerUsername)}</strong> accepted the contract terms. You can now sign the agreement.</p>
<p><a href="${e(detailsUrl)}">Sign contract</a></p>`,
    refType: 'contract',
    refId: contractId,
  });
}
