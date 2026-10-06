import { requireUser } from '@/server/auth/session';
import { badRequest, handle, json, parseBody } from '@/server/http';
import {
  deleteDraftRateCard,
  requireOwnedRateCard,
  updateRateCard,
  type RateCardPatch,
} from '@/server/rate-cards/cards';
import { validForPublish } from '@/server/rate-cards/content';
import { parseId } from '@/server/rate-cards/ids';
import { rateCardBodySchema } from '@/server/rate-cards/schemas';
import { toRateCard } from '@/server/serialize';

type Context = { params: Promise<{ id: string }> };

/** Port of rateCardHandler.Update — every field is optional, blanks keep the stored value. */
export const PUT = handle(async (request: Request, { params }: Context) => {
  const user = await requireUser();
  const id = parseId((await params).id);
  const card = await requireOwnedRateCard(id, user.id);
  const body = await parseBody(request, rateCardBodySchema);

  const patch: RateCardPatch = {};
  if (body.title) patch.title = body.title;
  if (body.currency) patch.currency = body.currency;
  if (body.content) patch.content = body.content;
  if (body.cover_image_url) patch.coverImageUrl = body.cover_image_url;

  if (body.status) {
    // Publishing is checked against the content being written in this same
    // call, so a card can be filled in and published in one request.
    if (body.status === 'published' && !validForPublish(body.content ?? card.content)) {
      throw badRequest('add at least one service with a price before publishing');
    }
    patch.status = body.status;
  }

  return json({ rate_card: toRateCard(await updateRateCard(id, user.id, patch)) });
});

/** Port of rateCardHandler.Delete. */
export const DELETE = handle(async (_request: Request, { params }: Context) => {
  const user = await requireUser();
  const id = parseId((await params).id);

  if (!(await deleteDraftRateCard(id, user.id))) {
    throw badRequest('only draft rate cards can be deleted');
  }
  return json({ message: 'deleted' });
});
