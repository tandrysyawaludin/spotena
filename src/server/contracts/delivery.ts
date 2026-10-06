import 'server-only';

import type { ContractDeliveryRow } from '@/db/schema';
import { ApiError, badRequest, forbidden } from '@/server/http';
import {
  isMediaEnabled,
  readUpload,
  uploadDeliverable,
  uploadProof,
  watermarkedImageUrl,
  watermarkedVideoUrl,
} from '@/server/media/cloudinary';
import { toContractDelivery } from '@/server/serialize';
import type { ContractDelivery, SignerRole, WorkType } from '@/types';

import { ensureDelivery, updateDelivery, type ContractContext } from './repository';

/**
 * The delivery state machine, ported from handler.ContractDeliveryHandler.
 *
 *   pending_submission  --influencer submit-->   preview_submitted
 *   preview_submitted   --brand accept------->   preview_accepted
 *   preview_submitted   --brand request-------> pending_submission
 *   preview_accepted    --brand payment------>   payment_submitted
 *   payment_submitted   --influencer confirm->   payment_confirmed
 *   payment_confirmed   --either party------->   completed
 *
 * The brand only ever sees the watermarked `preview_url`. The clean master
 * lives in `original_url`, which serialize.toContractDelivery never emits, and
 * is promoted into `final_url` at payment_confirmed — that promotion is the
 * payment escrow, so it must not move earlier in the sequence.
 */

const mediaUnavailable = () => new ApiError(503, 'media uploads are not configured');
const uploadFailed = () => new ApiError(502, 'upload failed');

function requireRole(role: SignerRole, expected: SignerRole, message: string): void {
  if (role !== expected) throw forbidden(message);
}

/** Port of handler.detectWorkType. */
function detectWorkType(contentType: string): WorkType {
  if (contentType.startsWith('video/')) return 'video';
  if (contentType.startsWith('image/')) return 'image';
  return 'file';
}

/**
 * Port of ContractDeliveryHandler.sanitizeDelivery.
 *
 * The influencer sees the finished asset as soon as payment is confirmed; the
 * brand only after the influencer marks the collaboration complete. Payment
 * proof stays hidden until a payment has actually been submitted.
 */
export function sanitizeDelivery(
  row: ContractDeliveryRow,
  context: ContractContext,
  userId: string,
): ContractDelivery {
  const paid = row.status === 'payment_confirmed' || row.status === 'completed';
  const influencerMaySee = paid && context.influencerId === userId;
  const brandMaySee = context.brandId === userId && row.status === 'completed';

  const masked: ContractDeliveryRow = { ...row };
  if (!influencerMaySee && !brandMaySee) {
    masked.finalUrl = null;
    masked.originalUrl = null;
  }
  if (!paid && row.status !== 'payment_submitted') {
    masked.paymentProofUrl = null;
  }
  return toContractDelivery(masked);
}

export const loadDelivery = (contractId: string) => ensureDelivery(contractId);

/** Port of ContractDeliveryHandler.SubmitWork. */
export async function submitWork(
  context: ContractContext,
  role: SignerRole,
  form: FormData,
): Promise<ContractDeliveryRow> {
  requireRole(role, 'influencer', 'only the creator can submit work');
  if (context.row.status !== 'executed') {
    throw badRequest('contract must be fully signed before submitting work');
  }
  if (!isMediaEnabled()) throw mediaUnavailable();

  const delivery = await ensureDelivery(context.row.id);
  if (delivery.status !== 'pending_submission' && delivery.status !== 'preview_submitted') {
    throw badRequest('work cannot be submitted in the current state');
  }

  const candidate = form.get('file');
  if (!(candidate instanceof File) || candidate.size === 0) {
    throw badRequest('no file uploaded');
  }
  const { buffer, file } = await readUpload(form, 'file', 'any');

  const requested = String(form.get('work_type') ?? '')
    .trim()
    .toLowerCase();
  const declared = requested || detectWorkType(file.type);
  // Anything the client does not name as video or file is treated as an
  // image, matching the Go switch's default branch.
  const workType: WorkType = declared === 'video' || declared === 'file' ? declared : 'image';
  const resourceType = workType === 'video' ? 'video' : workType === 'file' ? 'raw' : 'image';

  let uploaded;
  try {
    uploaded = await uploadDeliverable(resourceType, buffer);
  } catch (error) {
    console.error('[contracts] deliverable upload failed', error);
    throw uploadFailed();
  }

  let previewUrl = uploaded.secure_url;
  if (workType === 'image') previewUrl = watermarkedImageUrl(uploaded.public_id);
  else if (workType === 'video') previewUrl = watermarkedVideoUrl(uploaded.public_id);

  const title = String(form.get('title') ?? '').trim() || 'Collaboration deliverable';
  const message = String(form.get('message') ?? '').trim();

  return updateDelivery(delivery.id, {
    status: 'preview_submitted',
    workType,
    title,
    originalPublicId: uploaded.public_id,
    originalUrl: uploaded.secure_url,
    previewUrl,
    // A resubmission after requested changes must not leave the previous
    // round's final URL behind.
    finalUrl: null,
    previewMessage: message || null,
    submittedAt: new Date(),
  });
}

/** Port of ContractDeliveryHandler.AcceptPreview. */
export async function acceptPreview(
  context: ContractContext,
  role: SignerRole,
): Promise<ContractDeliveryRow> {
  requireRole(role, 'brand', 'only the brand can accept preview');
  const delivery = await ensureDelivery(context.row.id);
  if (delivery.status !== 'preview_submitted') {
    throw badRequest('no preview waiting for approval');
  }
  return updateDelivery(delivery.id, {
    status: 'preview_accepted',
    previewAcceptedAt: new Date(),
  });
}

/** Port of ContractDeliveryHandler.RequestChanges. */
export async function requestChanges(
  context: ContractContext,
  role: SignerRole,
  message: string,
): Promise<ContractDeliveryRow> {
  requireRole(role, 'brand', 'only the brand can request changes');
  const delivery = await ensureDelivery(context.row.id);
  if (delivery.status !== 'preview_submitted') {
    throw badRequest('no preview to review');
  }
  return updateDelivery(delivery.id, {
    status: 'pending_submission',
    brandFeedback: message.trim() || null,
    // The rejected upload is dropped from the record so the brand cannot keep
    // referencing a preview it declined.
    previewUrl: null,
    originalUrl: null,
    originalPublicId: null,
  });
}

/** Port of ContractDeliveryHandler.SubmitPayment. */
export async function submitPayment(
  context: ContractContext,
  role: SignerRole,
  form: FormData,
): Promise<ContractDeliveryRow> {
  requireRole(role, 'brand', 'only the brand can submit payment');
  if (!isMediaEnabled()) throw mediaUnavailable();

  const delivery = await ensureDelivery(context.row.id);
  if (delivery.status !== 'preview_accepted') {
    throw badRequest('preview must be accepted before payment');
  }

  const candidate = form.get('file');
  if (!(candidate instanceof File) || candidate.size === 0) {
    throw badRequest('payment proof required');
  }
  const { buffer } = await readUpload(form, 'file', 'any');

  let uploaded;
  try {
    uploaded = await uploadProof(buffer);
  } catch (error) {
    console.error('[contracts] payment proof upload failed', error);
    throw uploadFailed();
  }

  return updateDelivery(delivery.id, {
    status: 'payment_submitted',
    paymentProofUrl: uploaded.secure_url,
    paymentProofPublicId: uploaded.public_id,
    paymentSubmittedAt: new Date(),
  });
}

/** Port of ContractDeliveryHandler.ConfirmPayment. */
export async function confirmPayment(
  context: ContractContext,
  role: SignerRole,
): Promise<ContractDeliveryRow> {
  requireRole(role, 'influencer', 'only the creator can confirm payment');
  const delivery = await ensureDelivery(context.row.id);
  if (delivery.status !== 'payment_submitted') {
    throw badRequest('no payment waiting for confirmation');
  }
  return updateDelivery(delivery.id, {
    status: 'payment_confirmed',
    // Confirmation is what releases the un-watermarked master.
    finalUrl: delivery.originalUrl,
    paymentConfirmedAt: new Date(),
  });
}

/**
 * Port of ContractDeliveryHandler.Complete. Either party may close out a
 * delivery whose payment has been confirmed.
 */
export async function completeDelivery(context: ContractContext): Promise<ContractDeliveryRow> {
  const delivery = await ensureDelivery(context.row.id);
  if (delivery.status !== 'payment_confirmed') {
    throw badRequest('payment must be confirmed before completing');
  }
  return updateDelivery(delivery.id, {
    status: 'completed',
    completedAt: new Date(),
  });
}
