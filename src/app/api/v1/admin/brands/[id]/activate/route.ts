import { requireAdmin } from '@/server/auth/session';
import { handle, json } from '@/server/http';
import { parseUuidParam } from '@/server/users/params';
import { setAccountStatus } from '@/server/users/queries';

/** POST /api/v1/admin/brands/:id/activate — port of adminBrandHandler.ActivateBrand. */
export const POST = handle(
  async (request: Request, { params }: { params: Promise<{ id: string }> }) => {
    await requireAdmin();
    const { id } = await params;

    await setAccountStatus(parseUuidParam(id), 'active');
    return json({ message: 'brand activated' });
  },
);
