import { requireRole, requireUser } from '@/server/auth/session';
import {
  brandProfileUpdateSchema,
  emptyBrandProfile,
  findBrandProfile,
  upsertBrandProfile,
} from '@/server/brand/profile';
import { findVerification } from '@/server/brand/verification';
import { handle, json, parseBody } from '@/server/http';
import { profileCompletion, toBrandProfile } from '@/server/serialize';

/**
 * GET /api/v1/me/brand/profile — port of brandProfileHandler.GetMine.
 *
 * Open to any signed-in user, as in Go: the brand onboarding screen loads
 * this before the account has picked up the brand role.
 */
export const GET = handle(async () => {
  const user = await requireUser();

  const row = await findBrandProfile(user.id);
  const verification = await findVerification(user.id);

  return json({
    profile: row ? toBrandProfile(row) : emptyBrandProfile(user.id),
    completion: profileCompletion(row),
    verification_status: verification?.status || 'unverified',
  });
});

/**
 * PUT /api/v1/me/brand/profile — port of UpdateMine.
 *
 * A full replace, not a patch: fields the client omits are written as empty,
 * which is what the Go upsert did with its zero-valued struct.
 */
export const PUT = handle(async (request: Request) => {
  const user = await requireRole('brand');
  const body = await parseBody(request, brandProfileUpdateSchema);

  const row = await upsertBrandProfile(user.id, body);

  return json({ profile: toBrandProfile(row), completion: profileCompletion(row) });
});
