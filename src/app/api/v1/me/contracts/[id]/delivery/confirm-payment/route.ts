import { requireUser } from '@/server/auth/session';
import { loadContractWithRole } from '@/server/contracts/access';
import { confirmPayment, sanitizeDelivery } from '@/server/contracts/delivery';
import { handle, json } from '@/server/http';

type Context = { params: Promise<{ id: string }> };

export const POST = handle(async (_request: Request, { params }: Context) => {
  const user = await requireUser();
  const { id } = await params;
  const { context, role } = await loadContractWithRole(id, user);
  const delivery = await confirmPayment(context, role);
  return json({ delivery: sanitizeDelivery(delivery, context, user.id) });
});
