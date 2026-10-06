import 'server-only';

import type { UserRow } from '@/db/schema';
import { parseChannelTheme } from '@/lib/channel-theme';
import {
  backgroundDeliveryUrl,
  backgroundPublicId,
  isMediaEnabled,
} from '@/server/media/cloudinary';
import { toPublicUser, toUser } from '@/server/serialize';
import type { AccountType, ChannelTheme, PublicUser, User } from '@/types';

/**
 * Port of handler.applyFreshChannelTheme.
 *
 * Backgrounds are stored at a stable public id and overwritten in place, so a
 * URL captured when the theme was saved can point at a stale version — or at
 * a host we no longer use. Rebuilding the delivery URL from the public id on
 * every read keeps old rows renderable. The Go branch for locally-stored
 * uploads is gone: there is no writable disk on serverless.
 */
export function freshChannelTheme(userId: string, theme: ChannelTheme): ChannelTheme {
  if (!isMediaEnabled()) return theme;
  if (!theme.background_image_url && !theme.background_public_id) return theme;

  const publicId = theme.background_public_id || (userId ? backgroundPublicId(userId) : '');
  if (!publicId) return theme;

  if (theme.background_image_url?.includes(publicId)) {
    return { ...theme, background_public_id: publicId };
  }

  const url = backgroundDeliveryUrl(publicId);
  if (url.includes(publicId)) {
    return { ...theme, background_image_url: url, background_public_id: publicId };
  }
  return theme;
}

export function channelThemeOf(row: UserRow): ChannelTheme {
  return freshChannelTheme(row.id, parseChannelTheme(row.channelTheme));
}

/** Port of handler.userWithFreshChannelTheme, for the account owner's view. */
export function toFreshUser(row: UserRow, roles: AccountType[] = []): User {
  return { ...toUser(row, roles), channel_theme: channelThemeOf(row) };
}

export function toFreshPublicUser(row: UserRow): PublicUser {
  return { ...toPublicUser(row), channel_theme: channelThemeOf(row) };
}
