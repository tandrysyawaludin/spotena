import { z } from 'zod';

import { USERNAME_REGEX } from '@/server/auth/username';
import { requireUser } from '@/server/auth/session';
import { badRequest, handle, json, parseBody } from '@/server/http';
import { toUser } from '@/server/serialize';
import { updateProfileFields, usernameTaken } from '@/server/users/queries';
import { isReservedUsername } from '@/server/users/reserved-paths';

const schema = z.object({
  username: z.string().default(''),
  avatar_url: z.string().default(''),
  bio: z.string().default(''),
});

/**
 * PUT /api/v1/profile — port of userHandler.UpdateProfile.
 *
 * avatar_url and bio are replaced unconditionally, including with empty
 * strings: that is how the profile form clears them.
 */
export const PUT = handle(async (request: Request) => {
  const user = await requireUser();
  const body = await parseBody(request, schema);

  let username = user.username;
  if (body.username !== '' && body.username !== user.username) {
    if (body.username.length < 3) {
      throw badRequest('username must be at least 3 characters');
    }
    if (!USERNAME_REGEX.test(body.username)) {
      throw badRequest(
        'username can only contain lowercase letters, numbers, hyphens, and underscores',
      );
    }
    // Reserved names would resolve to an app route rather than the channel,
    // so claiming one would silently break the user's own link.
    if (isReservedUsername(body.username) || (await usernameTaken(body.username))) {
      throw badRequest('username already taken');
    }
    username = body.username;
  }

  const row = await updateProfileFields(user.id, {
    username,
    avatarUrl: body.avatar_url,
    bio: body.bio,
  });

  return json({ user: toUser(row, user.roles) });
});
