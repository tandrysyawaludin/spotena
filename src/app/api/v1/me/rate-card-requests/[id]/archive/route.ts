import { requireUser } from '@/server/auth/session';
import { forbidden, handle, json } from '@/server/http';
import { parseId } from '@/server/rate-cards/ids';
import {
  requireRequest,
  saveRequest,
  serializeRequest,
  type RequestPatch,
} from '@/server/rate-cards/requests';

type Context = { params: Promise<{ id: string }> };

/** Port of rateCardRequestHandler.Archive. */
export const POST = handle(async (_request: Request, { params }: Context) => {
  const user = await requireUser();
  const record = await requireRequest(parseId((await params).id));

  // Archiving is per-side: hiding a request from one inbox leaves it visible
  // in the other party's.
  let patch: RequestPatch;
  if (record.row.brandId === user.id) {
    patch = { archivedByBrand: true };
  } else if (record.row.influencerId === user.id) {
    patch = { archivedByInfluencer: true };
  } else {
    throw forbidden();
  }

  const updated = await saveRequest(record, patch);
  return json({ request: serializeRequest(updated) });
});
