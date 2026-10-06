import { requireUser } from '@/server/auth/session';
import { listContractsForUser } from '@/server/contracts/repository';
import { contractViewWithSignatures } from '@/server/contracts/view';
import { handle, json } from '@/server/http';

export const GET = handle(async () => {
  const user = await requireUser();
  const rows = await listContractsForUser(user.id);
  const contracts = await Promise.all(rows.map(contractViewWithSignatures));
  return json({ contracts });
});
