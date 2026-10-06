import 'server-only';

import { randomUUID } from 'node:crypto';

import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary';

import { env } from '@/lib/env';
import { badRequest } from '@/server/http';

/**
 * Cloudinary uploads, ported from internal/media/cloudinary.go.
 *
 * Public IDs and delivery transformations are kept byte-identical to the Go
 * version so URLs already stored in the database keep resolving.
 */

const BACKGROUND_TRANSFORM = 'c_limit,w_1600,h_900,f_auto,q_auto';
const WATERMARK_TRANSFORM =
  'l_text:Arial_36_bold:SPOTENA%20PREVIEW,co_rgb:ffffff,g_center,o_55,f_auto,q_auto';

export interface UploadResult {
  public_id: string;
  secure_url: string;
  width?: number;
  height?: number;
  format?: string;
  bytes?: number;
}

let configured = false;

function client() {
  if (!env.cloudinary.enabled) {
    throw badRequest('media uploads are not configured');
  }
  if (!configured) {
    cloudinary.config({
      cloud_name: env.cloudinary.cloudName,
      api_key: env.cloudinary.apiKey,
      api_secret: env.cloudinary.apiSecret,
      secure: true,
    });
    configured = true;
  }
  return cloudinary;
}

export const isMediaEnabled = () => env.cloudinary.enabled;

export const backgroundPublicId = (userId: string) => `spotena/backgrounds/${userId}`;

async function uploadBuffer(
  buffer: Buffer,
  options: { public_id: string; resource_type: 'image' | 'video' | 'raw'; overwrite?: boolean },
): Promise<UploadApiResponse> {
  const cld = client();
  return new Promise((resolve, reject) => {
    const stream = cld.uploader.upload_stream(options, (error, result) => {
      if (error || !result) return reject(error ?? new Error('cloudinary upload failed'));
      resolve(result);
    });
    stream.end(buffer);
  });
}

/**
 * Builds a delivery URL. `version` is omitted for assets we overwrite in
 * place (avatars, backgrounds) so the URL always resolves to the newest
 * upload instead of pinning to the version that existed at save time.
 */
function deliveryUrl(
  publicId: string,
  transformation: string,
  resourceType: 'image' | 'video',
  version?: number,
): string {
  return client().url(publicId, {
    resource_type: resourceType,
    transformation: [{ raw_transformation: transformation }],
    secure: true,
    ...(version ? { version } : { force_version: false }),
  });
}

function toResult(response: UploadApiResponse, url: string): UploadResult {
  return {
    public_id: response.public_id,
    secure_url: url || response.secure_url,
    width: response.width,
    height: response.height,
    format: response.format,
    bytes: response.bytes,
  };
}

export async function uploadAvatar(userId: string, buffer: Buffer): Promise<UploadResult> {
  const response = await uploadBuffer(buffer, {
    public_id: `spotena/avatars/${userId}`,
    resource_type: 'image',
    overwrite: true,
  });
  return toResult(
    response,
    deliveryUrl(response.public_id, 'c_fill,h_200,w_200,f_auto,q_auto', 'image', response.version),
  );
}

export async function uploadBackground(userId: string, buffer: Buffer): Promise<UploadResult> {
  const publicId = backgroundPublicId(userId);
  const response = await uploadBuffer(buffer, {
    public_id: publicId,
    resource_type: 'image',
    overwrite: true,
  });
  return {
    ...toResult(response, deliveryUrl(publicId, BACKGROUND_TRANSFORM, 'image')),
    public_id: publicId,
  };
}

export async function uploadProof(buffer: Buffer): Promise<UploadResult> {
  const response = await uploadBuffer(buffer, {
    public_id: `spotena/proofs/${randomUUID()}`,
    resource_type: 'image',
  });
  return toResult(response, deliveryUrl(response.public_id, 'f_auto,q_auto', 'image', response.version));
}

export async function uploadDeliverable(
  resourceType: 'image' | 'video' | 'raw',
  buffer: Buffer,
): Promise<UploadResult> {
  const publicId = `spotena/deliverables/${randomUUID()}`;
  const response = await uploadBuffer(buffer, { public_id: publicId, resource_type: resourceType });

  if (resourceType === 'raw') return toResult(response, response.secure_url);
  const url =
    resourceType === 'video'
      ? deliveryUrl(publicId, 'f_auto,q_auto', 'video')
      : deliveryUrl(response.public_id, 'f_auto,q_auto', 'image', response.version);
  return toResult(response, url);
}

/**
 * Preview URLs carry a centred "SPOTENA PREVIEW" overlay. This is what the
 * brand sees before payment is confirmed; the clean master stays behind
 * original_url until the delivery reaches payment_confirmed.
 */
export const watermarkedImageUrl = (publicId: string) =>
  deliveryUrl(publicId, WATERMARK_TRANSFORM, 'image');

export const watermarkedVideoUrl = (publicId: string) =>
  deliveryUrl(publicId, WATERMARK_TRANSFORM, 'video');

export const backgroundDeliveryUrl = (publicId: string) =>
  publicId ? deliveryUrl(publicId, BACKGROUND_TRANSFORM, 'image') : '';

export async function destroy(publicId: string, resourceType: 'image' | 'video' | 'raw' = 'image') {
  if (!publicId || !env.cloudinary.enabled) return;
  try {
    await client().uploader.destroy(publicId, { resource_type: resourceType });
  } catch (error) {
    // A failed cleanup must not fail the user's request; the asset is already
    // unreferenced and Cloudinary's own retention will reclaim it.
    console.error('[cloudinary] destroy failed', publicId, error);
  }
}

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

/** Reads one file field out of a multipart form, enforcing type and size. */
export async function readUpload(
  form: FormData,
  field: string,
  accept: 'image' | 'any' = 'image',
): Promise<{ buffer: Buffer; file: File }> {
  const file = form.get(field);
  if (!(file instanceof File) || file.size === 0) {
    throw badRequest(`${field} file is required`);
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw badRequest('file exceeds the 25MB limit');
  }
  if (accept === 'image' && !file.type.startsWith('image/')) {
    throw badRequest('file must be an image');
  }
  return { buffer: Buffer.from(await file.arrayBuffer()), file };
}

/** Maps a browser MIME type onto a Cloudinary resource type. */
export function resourceTypeFor(mime: string): 'image' | 'video' | 'raw' {
  if (mime.startsWith('image/')) return 'image';
  if (mime.startsWith('video/')) return 'video';
  return 'raw';
}
