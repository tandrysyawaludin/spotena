import { requireRole } from '@/server/auth/session';
import { forbidden, handle, json, notFound } from '@/server/http';
import { deleteBlockedWord, findBlockedWord } from '@/server/users/blocked-words';
import { parseUuidParam } from '@/server/users/params';

/**
 * DELETE /api/v1/me/moderation/blocked-words/:id — port of DeleteMine.
 *
 * A global word is reported as not found rather than forbidden: influencers
 * have no business learning the ids of the platform-wide list.
 */
export const DELETE = handle(
  async (request: Request, { params }: { params: Promise<{ id: string }> }) => {
    const user = await requireRole('influencer');
    const { id } = await params;

    const row = await findBlockedWord(parseUuidParam(id));
    if (!row || row.scope !== 'influencer') throw notFound('not found');
    if (row.influencerId !== user.id) throw forbidden('forbidden');

    await deleteBlockedWord(row.id);
    return json({ status: 'deleted' });
  },
);
