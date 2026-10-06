import { handle, json, notFound } from '@/server/http';
import { toFreshPublicUser } from '@/server/users/channel-theme';
import { parseUuidParam } from '@/server/users/params';
import { findUserById } from '@/server/users/queries';

/** GET /api/v1/users/:id — port of userHandler.GetUserByID. */
export const GET = handle(
  async (request: Request, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;
    const row = await findUserById(parseUuidParam(id, 'invalid user id'));
    if (!row) throw notFound('user not found');

    return json({ user: toFreshPublicUser(row) });
  },
);
