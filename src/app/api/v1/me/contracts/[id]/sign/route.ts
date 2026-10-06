import { requireUser } from '@/server/auth/session';
import { loadAuthorizedContract } from '@/server/contracts/access';
import { signContract } from '@/server/contracts/lifecycle';
import { handle, json, requestMeta } from '@/server/http';

type Context = { params: Promise<{ id: string }> };

export const POST = handle(async (request: Request, { params }: Context) => {
  const user = await requireUser();
  const { id } = await params;
  const context = await loadAuthorizedContract(id, user);

  // IP and user agent are the evidence recorded against the signature; they
  // are persisted but never serialised back out.
  const result = await signContract(user, context, request, requestMeta(request));
  return json(result);
});
