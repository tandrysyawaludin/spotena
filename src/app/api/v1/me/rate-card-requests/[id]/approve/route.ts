import { requireUser } from '@/server/auth/session';
import { notifyRateCardApproved } from '@/server/email/notifier';
import { badRequest, handle, json, parseBody } from '@/server/http';
import { getRateCard, incrementShareCount } from '@/server/rate-cards/cards';
import { parseId } from '@/server/rate-cards/ids';
import {
  findUser,
  requireInfluencerRequest,
  saveRequest,
  serializeRequest,
} from '@/server/rate-cards/requests';
import { approveRateCardRequestSchema } from '@/server/rate-cards/schemas';
import { toRateCard } from '@/server/serialize';

type Context = { params: Promise<{ id: string }> };

/** Port of rateCardRequestHandler.Approve — only the addressed influencer may approve. */
export const POST = handle(async (request: Request, { params }: Context) => {
  const user = await requireUser();
  const record = await requireInfluencerRequest(parseId((await params).id), user.id);

  if (record.row.status !== 'pending') throw badRequest('request is not pending');

  const body = await parseBody(request, approveRateCardRequestSchema);
  const cardId = parseId(body.rate_card_id, 'invalid rate card id');

  const card = await getRateCard(cardId);
  if (!card || card.influencerId !== user.id || card.status !== 'published') {
    throw badRequest('published rate card required');
  }

  const updated = await saveRequest(record, {
    status: 'approved',
    rateCardId: cardId,
    // The snapshot freezes the card as it stood at approval, so later edits —
    // or archiving it outright — cannot alter what the brand was shown.
    rateCardSnapshot: toRateCard(card),
    influencerMessage: body.influencer_message,
  });

  await incrementShareCount(cardId);

  const brand = await findUser(record.row.brandId);
  if (brand) notifyRateCardApproved(brand, user.username, record.row.id);

  return json({ request: serializeRequest(updated) });
});
