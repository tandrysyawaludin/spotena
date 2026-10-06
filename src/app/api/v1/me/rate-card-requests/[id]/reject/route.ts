import { requireUser } from '@/server/auth/session';
import { notifyRateCardRejected } from '@/server/email/notifier';
import { badRequest, handle, json } from '@/server/http';
import { parseId } from '@/server/rate-cards/ids';
import {
  findUser,
  requireInfluencerRequest,
  saveRequest,
  serializeRequest,
} from '@/server/rate-cards/requests';

type Context = { params: Promise<{ id: string }> };

/** Port of rateCardRequestHandler.Reject. */
export const POST = handle(async (_request: Request, { params }: Context) => {
  const user = await requireUser();
  const record = await requireInfluencerRequest(parseId((await params).id), user.id);

  if (record.row.status !== 'pending') throw badRequest('request is not pending');

  const updated = await saveRequest(record, { status: 'rejected' });

  const brand = await findUser(record.row.brandId);
  if (brand) notifyRateCardRejected(brand, user.username, record.row.id);

  return json({ request: serializeRequest(updated) });
});
