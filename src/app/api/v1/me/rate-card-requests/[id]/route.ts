import { requireUser } from '@/server/auth/session';
import { badRequest, forbidden, handle, json, parseBody } from '@/server/http';
import { parseId } from '@/server/rate-cards/ids';
import {
  loadBrandSummary,
  requireBrandRequest,
  requireRequest,
  saveRequest,
  serializeRequest,
} from '@/server/rate-cards/requests';
import { updateRateCardRequestSchema } from '@/server/rate-cards/schemas';

type Context = { params: Promise<{ id: string }> };

/** Port of rateCardRequestHandler.Get — readable by either party. */
export const GET = handle(async (_request: Request, { params }: Context) => {
  const user = await requireUser();
  const record = await requireRequest(parseId((await params).id));

  if (record.row.brandId !== user.id && record.row.influencerId !== user.id) {
    throw forbidden();
  }

  return json({ request: serializeRequest(record, await loadBrandSummary(record.row.brandId)) });
});

/** Port of rateCardRequestHandler.Update — the brief belongs to the brand. */
export const PUT = handle(async (request: Request, { params }: Context) => {
  const user = await requireUser();
  const record = await requireBrandRequest(parseId((await params).id), user.id);

  // Once the influencer has answered, the brief is part of what they answered
  // to and can no longer be rewritten.
  if (record.row.status !== 'pending') {
    throw badRequest('only pending requests can be edited');
  }

  const body = await parseBody(request, updateRateCardRequestSchema);
  const updated = await saveRequest(record, { campaignBrief: body.campaign_brief });

  return json({ request: serializeRequest(updated) });
});
