import 'server-only';

import { z } from 'zod';

import type { ContractRow } from '@/db/schema';
import type { SessionUser } from '@/server/auth/session';
import {
  notifyContractAccepted,
  notifyContractReleased,
  notifyContractReview,
} from '@/server/email/notifier';
import { badRequest, conflict, forbidden, notFound, parseBody } from '@/server/http';
import type {
  Contract,
  ContractReviewStatus,
  ContractSignature,
  ContractStatus,
} from '@/types';

import { parseId, signerRoleFor } from './access';
import {
  CONTRACT_CODE_PREFIX,
  SIGNATURE_CODE_PREFIX,
  buildContractDocument,
  generateContractCode,
  hashContractDocument,
} from './document';
import {
  deleteContract,
  findBrandName,
  findContractByRequestId,
  findRateCardRequest,
  findUserById,
  insertContract,
  insertSignature,
  listSignatures,
  updateContractReview,
  updateContractStatus,
  type ContractContext,
  type SignatureRecord,
} from './repository';
import { contractView, toSignatureView } from './view';

/**
 * The contract state machine, ported from handler.ContractHandler.
 *
 * status:        released → partially_signed → executed, with voided reachable
 *                from released/partially_signed only.
 * review_status: pending_review → accepted | changes_requested | declined.
 *
 * Signing is gated on review_status === 'accepted', so terms are agreed before
 * either party puts a mark on the document, and a decline voids the contract
 * outright.
 */

const signContractSchema = z.object({
  signature_data_url: z.string().min(1, 'signature_data_url is required'),
});

const reviewContractSchema = z.object({
  action: z.string().min(1, 'action is required'),
  message: z.string().optional().default(''),
});

const SIGNATURE_DATA_URL_PREFIX = 'data:image/png;base64,';
const MIN_SIGNATURE_BYTES = 100;
const MAX_SIGNATURE_BYTES = 2 * 1024 * 1024;

/**
 * Port of handler.saveSignatureImage's validation.
 *
 * The Go handler wrote the decoded PNG under ./uploads/signatures and stored a
 * relative path. A Next deployment has no writable filesystem to serve that
 * from, and the Cloudinary helpers carry fixed public-id namespaces that have
 * no signature equivalent, so the validated data URL itself is what lands in
 * `signature_image_url`. The 2MB ceiling the Go handler enforced is what keeps
 * that column bounded.
 */
function validatedSignatureImage(dataUrl: string): string {
  if (!dataUrl.startsWith(SIGNATURE_DATA_URL_PREFIX)) {
    throw badRequest('signature must be a PNG data URL');
  }
  const payload = dataUrl.slice(SIGNATURE_DATA_URL_PREFIX.length);
  const decoded = Buffer.from(payload, 'base64');
  // Node's base64 decoder is lenient where Go's StdEncoding is not; the
  // round-trip rejects what Go would have rejected.
  if (decoded.toString('base64') !== payload) {
    throw badRequest('invalid signature image');
  }
  if (decoded.length < MIN_SIGNATURE_BYTES || decoded.length > MAX_SIGNATURE_BYTES) {
    throw badRequest('signature image size invalid');
  }
  return dataUrl;
}

/**
 * Port of handler.canReplaceContract: a release may overwrite an earlier
 * contract that was voided, or one the influencer sent back for changes and
 * nobody has signed.
 */
function canReplaceContract(row: ContractRow, signatures: SignatureRecord[]): boolean {
  if (row.status === 'voided') return true;
  return row.reviewStatus === 'changes_requested' && signatures.length === 0;
}

export type ReleaseResult =
  | { kind: 'created'; contract: Contract }
  | { kind: 'conflict'; contract: Contract; message: string };

/** Port of ContractHandler.Release. */
export async function releaseContract(
  user: SessionUser,
  rawRequestId: string,
): Promise<ReleaseResult> {
  const requestId = parseId(rawRequestId, 'invalid request id');
  const request = await findRateCardRequest(requestId);
  // A request owned by someone else is reported as missing rather than
  // forbidden, so a brand cannot probe for other brands' request ids.
  if (!request || request.brandId !== user.id) throw notFound('request not found');
  if (request.status !== 'approved') {
    throw badRequest('contract can only be released for approved requests');
  }

  const existing = await findContractByRequestId(requestId);
  if (existing) {
    const signatures = await listSignatures(existing.row.id);
    if (!canReplaceContract(existing.row, signatures)) {
      return {
        kind: 'conflict',
        contract: contractView(existing, signatures),
        message: 'contract already released',
      };
    }
    await deleteContract(existing.row.id);
  }

  const brandName = (await findBrandName(user.id)) || request.brandUsername;
  const releasedAt = new Date();
  const document = buildContractDocument(
    {
      campaignBrief: request.campaignBrief,
      influencerMessage: request.influencerMessage,
      rateCardSnapshotJson: request.rateCardSnapshotJson,
      brandUsername: request.brandUsername,
      influencerUsername: request.influencerUsername,
    },
    brandName,
    releasedAt,
  );
  if (!document) throw badRequest('approved rate card snapshot required');

  const { raw, hash } = hashContractDocument(document);

  const row = await insertContract({
    rateCardRequestId: requestId,
    verificationCode: generateContractCode(CONTRACT_CODE_PREFIX),
    title: document.title,
    bodyJson: raw,
    documentHash: hash,
    releasedBy: user.id,
    releasedAt,
  });

  const influencer = await findUserById(request.influencerId);
  if (influencer) notifyContractReleased(influencer, brandName, row.id);

  return {
    kind: 'created',
    contract: contractView(
      {
        row,
        brandId: request.brandId,
        influencerId: request.influencerId,
        brandUsername: request.brandUsername,
        influencerUsername: request.influencerUsername,
      },
      [],
    ),
  };
}

/**
 * Port of ContractHandler.Sign. The request is read here rather than in the
 * route so that the state checks still precede body validation, the order the
 * Go handler reported errors in.
 */
export async function signContract(
  user: SessionUser,
  context: ContractContext,
  request: Request,
  meta: { ipAddress: string | null; userAgent: string | null },
): Promise<{ contract: Contract; signature: ContractSignature }> {
  const { row } = context;
  if (row.status === 'executed' || row.status === 'voided') {
    throw badRequest('contract is already finalized');
  }
  if (row.reviewStatus !== 'accepted') {
    throw badRequest('contract must be accepted before signing');
  }

  const { signature_data_url: signatureDataUrl } = await parseBody(request, signContractSchema);

  const role = signerRoleFor(context, user.id);
  if (!role) throw forbidden('forbidden');

  const existing = await listSignatures(row.id);
  if (existing.some((record) => record.row.signerRole === role)) {
    throw conflict('you have already signed this contract');
  }
  // Counter-signing order is fixed: the brand issues the contract, so the
  // influencer only ever adds the second mark.
  if (role === 'influencer' && !existing.some((record) => record.row.signerRole === 'brand')) {
    throw badRequest('brand must sign before influencer');
  }

  const signatureImageUrl = validatedSignatureImage(signatureDataUrl);
  const created = await insertSignature({
    contractId: row.id,
    signerId: user.id,
    signerRole: role,
    signatureCode: generateContractCode(SIGNATURE_CODE_PREFIX),
    signatureImageUrl,
    // The per-signature content hash is the contract's document hash: it
    // pins what was on screen when this party signed.
    contentHash: row.documentHash,
    signedAt: new Date(),
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
  });

  const signatures = await listSignatures(row.id);
  const executed = signatures.length >= 2;
  const status: ContractStatus = executed ? 'executed' : 'partially_signed';
  const updated = await updateContractStatus(row.id, status, executed ? new Date() : null);

  const record = signatures.find((entry) => entry.row.id === created.id);
  return {
    contract: contractView({ ...context, row: updated }, signatures),
    signature: record
      ? toSignatureView(record)
      : toSignatureView({
          row: created,
          signerName: user.username,
          contractTitle: row.title,
          verificationCode: row.verificationCode,
        }),
  };
}

/** Port of ContractHandler.Review. */
export async function reviewContract(
  user: SessionUser,
  context: ContractContext,
  request: Request,
): Promise<Contract> {
  const { row } = context;
  if (context.influencerId !== user.id) {
    throw forbidden('only the creator can review this contract');
  }
  if (row.status === 'voided' || row.status === 'executed') {
    throw badRequest('contract is already finalized');
  }
  if (row.reviewStatus !== 'pending_review') {
    throw badRequest('contract has already been reviewed');
  }

  const body = await parseBody(request, reviewContractSchema);
  const message = body.message.trim();
  let reviewStatus: ContractReviewStatus;
  let status: ContractStatus = row.status as ContractStatus;

  switch (body.action) {
    case 'accept':
      reviewStatus = 'accepted';
      break;
    case 'request_changes':
      if (!message) throw badRequest('message is required when requesting changes');
      reviewStatus = 'changes_requested';
      break;
    case 'decline':
      reviewStatus = 'declined';
      status = 'voided';
      break;
    default:
      throw badRequest('invalid review action');
  }

  const updated = await updateContractReview(row.id, {
    reviewStatus,
    reviewMessage: message,
    reviewedBy: user.id,
    reviewedAt: new Date(),
    status,
  });

  const brand = await findUserById(context.brandId);
  if (brand) {
    if (body.action === 'accept') {
      notifyContractAccepted(brand, context.influencerUsername, row.id);
    } else {
      notifyContractReview(
        brand,
        context.influencerUsername,
        row.id,
        body.action as 'decline' | 'request_changes',
        message,
      );
    }
  }

  return contractView({ ...context, row: updated }, await listSignatures(row.id));
}

/** Port of ContractHandler.Void. */
export async function voidContract(
  user: SessionUser,
  context: ContractContext,
): Promise<Contract> {
  const { row } = context;
  if (context.brandId !== user.id) throw forbidden('only the brand can end this contract');
  if (row.status === 'executed') throw badRequest('executed contracts cannot be voided');

  const signatures = await listSignatures(row.id);
  // Voiding destroys the agreement; once a mark exists the record has to be
  // superseded by a review instead.
  if (signatures.length > 0) {
    throw badRequest('cannot void a contract that already has signatures');
  }

  const updated = await updateContractStatus(row.id, 'voided', null);
  return contractView({ ...context, row: updated }, signatures);
}
