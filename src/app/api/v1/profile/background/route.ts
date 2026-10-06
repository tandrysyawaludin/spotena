import { parseChannelTheme } from '@/lib/channel-theme';
import { requireUser } from '@/server/auth/session';
import { badRequest, handle, json } from '@/server/http';
import { backgroundPublicId, destroy, uploadBackground } from '@/server/media/cloudinary';
import {
  channelThemeOf,
  freshChannelTheme,
  toFreshUser,
} from '@/server/users/channel-theme';
import { saveChannelTheme } from '@/server/users/queries';
import {
  BACKGROUND_TOO_LARGE,
  MAX_BACKGROUND_BYTES,
  NOT_AN_IMAGE,
  bufferOf,
  isAllowedImageType,
  readFileField,
  readMultipart,
  requireMedia,
  uploadFailed,
} from '@/server/users/uploads';
import type { ChannelTheme } from '@/types';

/**
 * POST /api/v1/profile/background — port of userHandler.UploadBackground.
 *
 * The Go handler fell back to writing the file under ./uploads when
 * Cloudinary was unavailable. There is no writable, shared filesystem here,
 * so an unconfigured install reports 503 instead of silently storing an image
 * that the next deployment would lose.
 */
export const POST = handle(async (request: Request) => {
  const user = await requireUser();
  requireMedia();

  const file = readFileField(await readMultipart(request), 'background');
  if (file.size > MAX_BACKGROUND_BYTES) throw badRequest(BACKGROUND_TOO_LARGE);
  if (!isAllowedImageType(file.type)) throw badRequest(NOT_AN_IMAGE);

  let upload;
  try {
    upload = await uploadBackground(user.id, await bufferOf(file));
  } catch {
    throw uploadFailed();
  }

  const theme = freshChannelTheme(user.id, {
    ...parseChannelTheme(user.channelTheme),
    background_image_url: upload.secure_url,
    background_public_id: upload.public_id,
  });

  const row = await saveChannelTheme(user.id, theme);
  return json({ user: toFreshUser(row, user.roles), channel_theme: channelThemeOf(row) });
});

/**
 * DELETE /api/v1/profile/background — port of userHandler.RemoveBackground.
 *
 * Go deleted the locally stored file; the Cloudinary asset is destroyed here
 * for the same reason, otherwise a "removed" background stays publicly
 * fetchable at a stable, guessable URL. Failures inside destroy are logged
 * and swallowed, so removal still succeeds for the user.
 */
export const DELETE = handle(async () => {
  const user = await requireUser();

  const theme = parseChannelTheme(user.channelTheme);
  await destroy(theme.background_public_id || backgroundPublicId(user.id), 'image');

  const cleared: ChannelTheme = { ...theme };
  delete cleared.background_image_url;
  delete cleared.background_public_id;

  const row = await saveChannelTheme(user.id, cleared);
  return json({ user: toFreshUser(row, user.roles), channel_theme: channelThemeOf(row) });
});
