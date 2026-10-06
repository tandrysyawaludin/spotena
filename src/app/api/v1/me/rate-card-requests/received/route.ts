import { requireUser } from '@/server/auth/session';
import { handle, json } from '@/server/http';
import {
  listReceivedRequests,
  loadBrandSummaries,
  serializeRequest,
} from '@/server/rate-cards/requests';

/** Port of rateCardRequestHandler.ListReceived. */
export const GET = handle(async (request: Request) => {
  const user = await requireUser();
  const includeArchived = new URL(request.url).searchParams.get('archived') === '1';

  const records = await listReceivedRequests(user.id, includeArchived);
  const summaries = await loadBrandSummaries(records.map((record) => record.row.brandId));

  return json({
    requests: records.map((record) =>
      serializeRequest(record, summaries.get(record.row.brandId)),
    ),
  });
});
