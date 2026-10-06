import { z } from 'zod';

import { requireUser } from '@/server/auth/session';
import { loadContractWithRole } from '@/server/contracts/access';
import { requestChanges, sanitizeDelivery } from '@/server/contracts/delivery';
import { handle, json, parseBody } from '@/server/http';

type Context = { params: Promise<{ id: string }> };

// The Go handler discarded its binding error, so an absent or unusable
// message leaves the feedback empty instead of rejecting the request.
const bodySchema = z.object({ message: z.string().optional().default('') }).catch({ message: '' });

export const POST = handle(async (request: Request, { params }: Context) => {
  const user = await requireUser();
  const { id } = await params;
  const { context, role } = await loadContractWithRole(id, user);
  const { message } = await parseBody(request, bodySchema);
  const delivery = await requestChanges(context, role, message);
  return json({ delivery: sanitizeDelivery(delivery, context, user.id) });
});
