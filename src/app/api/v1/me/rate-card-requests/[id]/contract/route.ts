import { requireUser } from '@/server/auth/session';
import { parseId, signerRoleFor } from '@/server/contracts/access';
import { findContractByRequestId, findRateCardRequest } from '@/server/contracts/repository';
import { contractViewWithSignatures } from '@/server/contracts/view';
import { forbidden, handle, json, notFound } from '@/server/http';

type Context = { params: Promise<{ id: string }> };

export const GET = handle(async (_request: Request, { params }: Context) => {
  const user = await requireUser();
  const { id } = await params;

  const request = await findRateCardRequest(parseId(id, 'invalid request id'));
  if (!request) throw notFound('request not found');
  if (!signerRoleFor(request, user.id)) throw forbidden('forbidden');

  const context = await findContractByRequestId(request.id);
  // An approved request without a contract is a normal state the brand's page
  // polls for, so it answers 200 with a null contract rather than 404.
  if (!context) return json({ contract: null });

  return json({ contract: await contractViewWithSignatures(context) });
});
