import 'server-only';

import { ApiError, badRequest } from '@/server/http';
import { isMediaEnabled } from '@/server/media/cloudinary';

/**
 * Multipart validation for the profile and media endpoints.
 *
 * `readUpload` in src/server/media/cloudinary.ts enforces one shared 25MB
 * ceiling and its own wording; the Go handlers used a different limit and a
 * different message per endpoint, so those rules are reproduced here instead.
 */

export const MAX_PROOF_BYTES = 5 * 1024 * 1024;
export const MAX_BACKGROUND_BYTES = MAX_PROOF_BYTES * 2;
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

export const IMAGE_TOO_LARGE = 'file too large (max 5MB)';
export const BACKGROUND_TOO_LARGE = 'file too large (max 10MB)';
export const VIDEO_TOO_LARGE = 'file too large (max 100MB)';
export const NOT_AN_IMAGE = 'only JPEG, PNG, or WebP images are allowed';
export const NOT_A_VIDEO = 'only MP4, MOV, or WebM videos are allowed';

const AVATAR_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const PROOF_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const VIDEO_TYPES = new Set(['video/mp4', 'video/quicktime', 'video/webm']);

/**
 * Port of handler.isAllowedImageType. A missing or generic content type is
 * accepted because some clients omit it; the stricter PROOF_TYPES check on
 * /media/upload does not make that allowance, matching the Go handlers.
 */
export function isAllowedImageType(contentType: string): boolean {
  if (AVATAR_TYPES.has(contentType)) return true;
  return contentType === '' || contentType === 'application/octet-stream';
}

export const isAllowedProofType = (contentType: string) => PROOF_TYPES.has(contentType);
export const isAllowedVideoType = (contentType: string) => VIDEO_TYPES.has(contentType);

/** 503, as when the Go server booted without Cloudinary credentials. */
export const mediaUnavailable = () => new ApiError(503, 'media uploads are not configured');

/** 502: the request was valid but the upstream store rejected it. */
export const uploadFailed = () => new ApiError(502, 'upload failed');

export function requireMedia(): void {
  if (!isMediaEnabled()) throw mediaUnavailable();
}

export async function readMultipart(request: Request): Promise<FormData> {
  try {
    return await request.formData();
  } catch {
    throw badRequest('no file uploaded');
  }
}

/** Port of `c.Request.FormFile(field)`: a missing field is a 400. */
export function readFileField(form: FormData, field: string): File {
  const file = form.get(field);
  if (!(file instanceof File) || file.size === 0) throw badRequest('no file uploaded');
  return file;
}

export async function bufferOf(file: File): Promise<Buffer> {
  return Buffer.from(await file.arrayBuffer());
}
