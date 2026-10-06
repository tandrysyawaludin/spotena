import { requireAdmin } from '@/server/auth/session';
import { handle, json } from '@/server/http';
import { toUser } from '@/server/serialize';
import { listBrands } from '@/server/users/queries';

/**
 * GET /api/v1/admin/brands — port of adminBrandHandler.ListBrands.
 *
 * Unpaginated at 100 rows, as in Go. The admin console has no pager.
 */
export const GET = handle(async () => {
  await requireAdmin();
  const rows = await listBrands(100, 0);
  return json({ brands: rows.map((row) => toUser(row)) });
});
