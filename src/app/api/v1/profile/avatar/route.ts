import { requireUser } from '@/server/auth/session';
import { badRequest, handle, json } from '@/server/http';
import { uploadAvatar } from '@/server/media/cloudinary';
import { toUser } from '@/server/serialize';
import { updateAvatar } from '@/server/users/queries';
import {
  IMAGE_TOO_LARGE,
  MAX_PROOF_BYTES,
  NOT_AN_IMAGE,
  bufferOf,
  isAllowedImageType,
  readFileField,
  readMultipart,
  requireMedia,
  uploadFailed,
} from '@/server/users/uploads';

/** POST /api/v1/profile/avatar — port of userHandler.UploadAvatar. */
export const POST = handle(async (request: Request) => {
  const user = await requireUser();
  requireMedia();

  const file = readFileField(await readMultipart(request), 'avatar');
  if (file.size > MAX_PROOF_BYTES) throw badRequest(IMAGE_TOO_LARGE);
  if (!isAllowedImageType(file.type)) throw badRequest(NOT_AN_IMAGE);

  let secureUrl: string;
  try {
    ({ secure_url: secureUrl } = await uploadAvatar(user.id, await bufferOf(file)));
  } catch {
    throw uploadFailed();
  }

  const row = await updateAvatar(user.id, secureUrl);
  return json({ user: toUser(row, user.roles) });
});
