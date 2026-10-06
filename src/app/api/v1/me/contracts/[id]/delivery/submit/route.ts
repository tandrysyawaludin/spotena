import { requireUser } from '@/server/auth/session';
import { loadContractWithRole } from '@/server/contracts/access';
import { sanitizeDelivery, submitWork } from '@/server/contracts/delivery';
import { handle, json } from '@/server/http';

type Context = { params: Promise<{ id: string }> };

export const POST = handle(async (request: Request, { params }: Context) => {
  const user = await requireUser();
  const { id } = await params;
  const { context, role } = await loadContractWithRole(id, user);
  const form = await request.formData();
  const delivery = await submitWork(context, role, form);
  return json({ delivery: sanitizeDelivery(delivery, context, user.id) });
});
