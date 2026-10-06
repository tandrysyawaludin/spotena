import { requireUser } from '@/server/auth/session';
import { handle, json } from '@/server/http';
import { listSentRequests, serializeRequest } from '@/server/rate-cards/requests';

/** Port of rateCardRequestHandler.ListSent. */
export const GET = handle(async (request: Request) => {
  const user = await requireUser();
  const includeArchived = new URL(request.url).searchParams.get('archived') === '1';

  const records = await listSentRequests(user.id, includeArchived);
  return json({ requests: records.map((record) => serializeRequest(record)) });
});
