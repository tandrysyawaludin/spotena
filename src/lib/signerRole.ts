import type { SignerRole } from '@/types';

/**
 * Which side of a contract a user is on, or null if neither.
 *
 * Extracted from `src/server/contracts/access.ts` (which imports
 * `server-only` and so cannot be imported by the tsx test runner) so the
 * decision itself is unit-testable; the server module re-exports this.
 * The contract ids are compared as plain strings — both come from the
 * same source (the session user id and the contract row), so no
 * normalisation is needed here.
 */
export function signerRoleFor(
  context: { brandId: string; influencerId: string },
  userId: string,
): SignerRole | null {
  if (context.brandId === userId) return 'brand';
  if (context.influencerId === userId) return 'influencer';
  return null;
}
