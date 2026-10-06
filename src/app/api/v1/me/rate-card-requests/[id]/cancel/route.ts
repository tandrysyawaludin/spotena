import { requireUser } from '@/server/auth/session';
import { badRequest, handle, json } from '@/server/http';
import { parseId } from '@/server/rate-cards/ids';
import { requireBrandRequest, saveRequest, serializeRequest } from '@/server/rate-cards/requests';

type Context = { params: Promise<{ id: string }> };

/** Port of rateCardRequestHandler.Cancel — withdrawal is the brand's to make. */
export const POST = handle(async (_request: Request, { params }: Context) => {
  const user = await requireUser();
  const record = await requireBrandRequest(parseId((await params).id), user.id);

  if (record.row.status !== 'pending') {
    throw badRequest('only pending requests can be cancelled');
  }

  const updated = await saveRequest(record, { status: 'cancelled' });
  return json({ request: serializeRequest(updated) });
});
