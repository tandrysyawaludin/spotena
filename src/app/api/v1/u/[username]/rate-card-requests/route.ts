import { requireRequestingBrand } from '@/server/auth/session';
import { notifyRateCardRequest } from '@/server/email/notifier';
import { badRequest, conflict, handle, json, notFound, parseBody } from '@/server/http';
import {
  findBrandName,
  findInfluencerByUsername,
  hasPendingRequest,
  insertRequest,
} from '@/server/rate-cards/requests';
import { createRateCardRequestSchema } from '@/server/rate-cards/schemas';
import { toRateCardRequest } from '@/server/serialize';

type Context = { params: Promise<{ username: string }> };

/**
 * Port of rateCardRequestHandler.Create.
 *
 * The duplicate check runs before the body is validated, so a brand that
 * already has a request open with this influencer gets 409 rather than a
 * validation error on an empty brief.
 */
export const POST = handle(async (request: Request, { params }: Context) => {
  const brand = await requireRequestingBrand();
  const { username } = await params;

  const influencer = await findInfluencerByUsername(username);
  if (!influencer) throw notFound('influencer not found');
  if (influencer.id === brand.id) throw badRequest('cannot request your own rate card');

  if (await hasPendingRequest(brand.id, influencer.id)) {
    throw conflict('you already have a pending request with this influencer');
  }

  const body = await parseBody(request, createRateCardRequestSchema);
  const row = await insertRequest({
    brandId: brand.id,
    influencerId: influencer.id,
    campaignBrief: body.campaign_brief,
  });

  const brandName = await findBrandName(brand.id, brand.username);
  notifyRateCardRequest(influencer, brandName, { id: row.id, campaignBrief: row.campaignBrief });

  return json(
    { request: toRateCardRequest(row), message: 'Request sent successfully.' },
    201,
  );
});
