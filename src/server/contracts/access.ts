import 'server-only';

import type { SessionUser } from '@/server/auth/session';
import { forbidden, notFound } from '@/server/http';
import type { SignerRole } from '@/types';

import { parseId } from '@/lib/parseId';
import { signerRoleFor } from '@/lib/signerRole';

import { findContractById, type ContractContext } from './repository';

// Re-exported so existing importers (the contract route, which takes both
// from here) keep working; the implementations live in src/lib, where the
// tsx test runner can reach them without `server-only` in the way.
export { parseId, signerRoleFor };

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
