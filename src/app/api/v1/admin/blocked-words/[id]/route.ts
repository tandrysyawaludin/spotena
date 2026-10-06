import { requireAdmin } from '@/server/auth/session';
import { handle, json, notFound } from '@/server/http';
import { deleteBlockedWord, findBlockedWord } from '@/server/users/blocked-words';
import { parseUuidParam } from '@/server/users/params';

/**
 * DELETE /api/v1/admin/blocked-words/:id — port of DeleteAdmin.
 *
 * Scoped to the global list so this endpoint cannot delete an influencer's
 * personal entries.
 */
export const DELETE = handle(
  async (request: Request, { params }: { params: Promise<{ id: string }> }) => {
    await requireAdmin();
    const { id } = await params;

    const row = await findBlockedWord(parseUuidParam(id));
    if (!row || row.scope !== 'global') throw notFound('not found');

    await deleteBlockedWord(row.id);
    return json({ status: 'deleted' });
  },
);
