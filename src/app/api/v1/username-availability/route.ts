import { handle, json } from '@/server/http';
import { USERNAME_REGEX } from '@/server/auth/username';
import { usernameTaken } from '@/server/users/queries';
import { isReservedUsername } from '@/server/users/reserved-paths';

/**
 * GET /api/v1/username-availability?username=<candidate>
 *
 * Live availability for the homepage claim box, so a creator learns a name
 * is taken before signup instead of after the auth account exists (Phase 18
 * already rejects reserved/invalid names client-side; taken was the last
 * failure only provision could see). Usernames are public channel pages
 * listed in the sitemap, so this reveals nothing that is not already
 * public. The answer is advisory — provision still makes the final call,
 * so a name claimed between check and signup fails there as before.
 */
export const GET = handle(async (request: Request) => {
  const candidate = (new URL(request.url).searchParams.get('username') ?? '')
    .trim()
    .toLowerCase();

  if (
    candidate.length < 3 ||
    candidate.length > 32 ||
    !USERNAME_REGEX.test(candidate)
  ) {
    return json({ username: candidate, available: false, reason: 'invalid' });
  }
  if (isReservedUsername(candidate)) {
    return json({ username: candidate, available: false, reason: 'reserved' });
  }
  const taken = await usernameTaken(candidate);
  return json({
    username: candidate,
    available: !taken,
    reason: taken ? 'taken' : 'available',
  });
});
