import { requireRole, requireUser } from '@/server/auth/session';
import {
  emptyVerification,
  findVerification,
  upsertVerification,
  verificationSubmitSchema,
} from '@/server/brand/verification';
import { handle, json, parseBody } from '@/server/http';
import { toBrandVerification } from '@/server/serialize';

/** GET /api/v1/me/brand/verification — port of brandVerificationHandler.GetMine. */
export const GET = handle(async () => {
  const user = await requireUser();
  const row = await findVerification(user.id);

  return json({
    verification: row ? toBrandVerification(row) : emptyVerification(user.id),
  });
});

/** POST /api/v1/me/brand/verification — port of Submit. */
export const POST = handle(async (request: Request) => {
  const user = await requireRole('brand');
  const body = await parseBody(request, verificationSubmitSchema);

  const row = await upsertVerification(user.id, body);

  return json({
    verification: toBrandVerification(row),
    message: 'Your verification request has been submitted.',
  });
});
