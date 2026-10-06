import 'server-only';

import type { SessionUser } from '@/server/auth/session';
import { badRequest, forbidden, notFound } from '@/server/http';
import type { SignerRole } from '@/types';

import { findContractById, type ContractContext } from './repository';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Stands in for Go's `uuid.Parse` guard. Without it a malformed path segment
 * would reach Postgres and fail as a 500 instead of the 400 the Go handlers
 * returned.
 */
export function parseId(raw: string, message = 'invalid id'): string {
  if (!UUID_PATTERN.test(raw)) throw badRequest(message);
  return raw.toLowerCase();
}

/** Which side of the agreement a user is on, or null if neither. */
export function signerRoleFor(
  context: Pick<ContractContext, 'brandId' | 'influencerId'>,
  userId: string,
): SignerRole | null {
  if (context.brandId === userId) return 'brand';
  if (context.influencerId === userId) return 'influencer';
  return null;
}

/** Port of ContractHandler.loadAuthorizedContract. */
export async function loadAuthorizedContract(
  rawId: string,
  user: SessionUser,
): Promise<ContractContext> {
  const context = await findContractById(parseId(rawId));
  if (!context) throw notFound('contract not found');
  if (!signerRoleFor(context, user.id)) throw forbidden('forbidden');
  return context;
}

/** Port of ContractDeliveryHandler.loadContractWithRole. */
export async function loadContractWithRole(
  rawId: string,
  user: SessionUser,
): Promise<{ context: ContractContext; role: SignerRole }> {
  const context = await loadAuthorizedContract(rawId, user);
  const role = signerRoleFor(context, user.id);
  if (!role) throw forbidden('forbidden');
  return { context, role };
}
