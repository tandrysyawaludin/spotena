import { requireUser } from '@/server/auth/session';
import { badRequest, handle, json } from '@/server/http';
import { uploadDeliverable, uploadProof, type UploadResult } from '@/server/media/cloudinary';
import {
  IMAGE_TOO_LARGE,
  MAX_PROOF_BYTES,
  MAX_VIDEO_BYTES,
  NOT_AN_IMAGE,
  NOT_A_VIDEO,
  VIDEO_TOO_LARGE,
  bufferOf,
  isAllowedProofType,
  isAllowedVideoType,
  readFileField,
  readMultipart,
  requireMedia,
  uploadFailed,
} from '@/server/users/uploads';

/**
 * POST /api/v1/media/upload — port of mediaHandler.Upload.
 *
 * Avatars and channel backgrounds have their own endpoints; this one backs
 * payment proofs and reply videos.
 */
export const POST = handle(async (request: Request) => {
  await requireUser();
  requireMedia();

  const form = await readMultipart(request);
  const kind = String(form.get('kind') ?? '')
    .trim()
    .toLowerCase();
  if (kind !== 'proof' && kind !== 'video') {
    throw badRequest('kind must be proof or video');
  }

  const file = readFileField(form, 'file');

  if (kind === 'proof') {
    if (file.size > MAX_PROOF_BYTES) throw badRequest(IMAGE_TOO_LARGE);
    if (!isAllowedProofType(file.type)) throw badRequest(NOT_AN_IMAGE);
  } else {
    if (file.size > MAX_VIDEO_BYTES) throw badRequest(VIDEO_TOO_LARGE);
    if (!isAllowedVideoType(file.type)) throw badRequest(NOT_A_VIDEO);
  }

  const buffer = await bufferOf(file);
  let result: UploadResult;
  try {
    // Go stored videos under spotena/videos/; the shared media module only
    // exposes the deliverables folder, which applies the same transform.
    result =
      kind === 'proof' ? await uploadProof(buffer) : await uploadDeliverable('video', buffer);
  } catch {
    throw uploadFailed();
  }

  return json({
    kind,
    public_id: result.public_id,
    secure_url: result.secure_url,
    width: result.width,
    height: result.height,
    format: result.format,
    bytes: result.bytes,
  });
});
