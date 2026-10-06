import { requireUser } from '@/server/auth/session';
import { loadAuthorizedContract } from '@/server/contracts/access';
import { reviewContract } from '@/server/contracts/lifecycle';
import { handle, json } from '@/server/http';

type Context = { params: Promise<{ id: string }> };

export const POST = handle(async (request: Request, { params }: Context) => {
  const user = await requireUser();
  const { id } = await params;
  const context = await loadAuthorizedContract(id, user);
  return json({ contract: await reviewContract(user, context, request) });
});
