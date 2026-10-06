import { badRequest, handle, json, notFound } from '@/server/http';
import { toFreshPublicUser } from '@/server/users/channel-theme';
import { findUserByUsername } from '@/server/users/queries';
import { isReservedUsername } from '@/server/users/reserved-paths';

/** GET /api/v1/u/:username — port of userHandler.GetByUsername. */
export const GET = handle(
  async (request: Request, { params }: { params: Promise<{ username: string }> }) => {
    const { username } = await params;
    if (!username) throw badRequest('username is required');

    // An app route can never be a channel, so resolve it the same way a
    // genuinely unknown name resolves instead of leaking which names are
    // reserved versus merely unregistered.
    if (isReservedUsername(username)) throw notFound('user not found');

    const row = await findUserByUsername(username);
    if (!row) throw notFound('user not found');

    return json({ user: toFreshPublicUser(row) });
  },
);
