import { requireUser } from '@/server/auth/session';
import { listSignatureHistory } from '@/server/contracts/repository';
import { toSignatureView } from '@/server/contracts/view';
import { handle, json } from '@/server/http';

export const GET = handle(async () => {
  const user = await requireUser();
  const history = await listSignatureHistory(user.id);
  return json({ signatures: history.map(toSignatureView) });
});
