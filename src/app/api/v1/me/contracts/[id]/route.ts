import { requireUser } from '@/server/auth/session';
import { loadAuthorizedContract } from '@/server/contracts/access';
import { contractViewWithSignatures } from '@/server/contracts/view';
import { handle, json } from '@/server/http';

type Context = { params: Promise<{ id: string }> };

export const GET = handle(async (_request: Request, { params }: Context) => {
  const user = await requireUser();
  const { id } = await params;
  const context = await loadAuthorizedContract(id, user);
  return json({ contract: await contractViewWithSignatures(context) });
});
