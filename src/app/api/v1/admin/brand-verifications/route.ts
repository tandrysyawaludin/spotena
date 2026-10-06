import { requireAdmin } from '@/server/auth/session';
import { listPendingVerifications } from '@/server/brand/verification';
import { handle, json } from '@/server/http';
import { toBrandVerificationForAdmin } from '@/server/serialize';

/** GET /api/v1/admin/brand-verifications — port of adminBrandHandler.ListVerifications. */
export const GET = handle(async () => {
  await requireAdmin();
  const rows = await listPendingVerifications(100);
  return json({ verifications: rows.map(toBrandVerificationForAdmin) });
});
