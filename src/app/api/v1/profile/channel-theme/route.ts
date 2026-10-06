import { z } from 'zod';

import { mergeChannelTheme, parseChannelTheme } from '@/lib/channel-theme';
import { requireUser } from '@/server/auth/session';
import { handle, json, parseBody } from '@/server/http';
import { channelThemeOf, toFreshUser } from '@/server/users/channel-theme';
import { saveChannelTheme } from '@/server/users/queries';

const schema = z.object({
  primary_color: z.string().optional(),
  accent_color: z.string().optional(),
  background_color: z.string().optional(),
  background_image_url: z.string().optional(),
  background_public_id: z.string().optional(),
  button_style: z.string().optional(),
  card_style: z.string().optional(),
  button_animation: z.string().optional(),
  card_animation: z.string().optional(),
});

/**
 * PUT /api/v1/profile/channel-theme — port of userHandler.UpdateChannelTheme.
 *
 * parseChannelTheme covers both the bind and the normalisation the Go handler
 * did in two steps; since it leaves the background fields untouched, merging
 * after normalising is equivalent to Go's merge-then-normalise order.
 */
export const PUT = handle(async (request: Request) => {
  const user = await requireUser();
  const body = await parseBody(request, schema);

  const incoming = parseChannelTheme(body);
  const merged = mergeChannelTheme(parseChannelTheme(user.channelTheme), incoming);

  const row = await saveChannelTheme(user.id, merged);

  return json({ user: toFreshUser(row, user.roles), channel_theme: channelThemeOf(row) });
});
