import { requireUser } from '@/server/auth/session';
import { handle, json } from '@/server/http';
import { toFreshUser } from '@/server/users/channel-theme';

/**
 * GET /api/v1/me — port of authHandler.Me.
 *
 * The Go version decoded a bearer JWT and loaded the user it named.
 * `requireUser` instead validates the Supabase session cookie against the
 * auth server and joins it to the profile row by auth user id, so there is no
 * separate lookup here and nothing to 404 on: a session with no profile is
 * treated as unauthenticated by getCurrentUser.
 */
export const GET = handle(async () => {
  const user = await requireUser();
  return json({ user: toFreshUser(user, user.roles) });
});
