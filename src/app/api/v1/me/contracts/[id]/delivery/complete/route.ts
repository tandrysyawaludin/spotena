import { requireUser } from '@/server/auth/session';
import { loadContractWithRole } from '@/server/contracts/access';
import { completeDelivery, sanitizeDelivery } from '@/server/contracts/delivery';
import { handle, json } from '@/server/http';

type Context = { params: Promise<{ id: string }> };

export const POST = handle(async (_request: Request, { params }: Context) => {
  const user = await requireUser();
  const { id } = await params;
  // loadContractWithRole already rejects anyone who is not a party, which is
  // the whole of the Go handler's role check here.
  const { context } = await loadContractWithRole(id, user);
  const delivery = await completeDelivery(context);
  return json({ delivery: sanitizeDelivery(delivery, context, user.id) });
});
