import { requireUser } from '@/server/auth/session';
import { releaseContract } from '@/server/contracts/lifecycle';
import { handle, json } from '@/server/http';

type Context = { params: Promise<{ id: string }> };

export const POST = handle(async (_request: Request, { params }: Context) => {
  const user = await requireUser();
  const { id } = await params;
  const result = await releaseContract(user, id);

  if (result.kind === 'conflict') {
    // The conflict body carries the contract that blocked the release so the
    // brand's page can switch straight to it; ApiError only models `error`,
    // hence the direct response.
    return json({ error: result.message, contract: result.contract }, 409);
  }
  return json({ contract: result.contract }, 201);
});
