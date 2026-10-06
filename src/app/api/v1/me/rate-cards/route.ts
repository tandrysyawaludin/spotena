import { requireRole } from '@/server/auth/session';
import { handle, json, parseBody } from '@/server/http';
import { insertRateCard, listRateCards } from '@/server/rate-cards/cards';
import { defaultRateCardContent } from '@/server/rate-cards/content';
import { rateCardBodySchema } from '@/server/rate-cards/schemas';
import { toRateCard } from '@/server/serialize';

/** Port of rateCardHandler.ListMine. */
export const GET = handle(async () => {
  const user = await requireRole('influencer');
  const rows = await listRateCards(user.id);
  return json({ rate_cards: rows.map(toRateCard) });
});

/** Port of rateCardHandler.Create. */
export const POST = handle(async (request: Request) => {
  const user = await requireRole('influencer');
  const body = await parseBody(request, rateCardBodySchema);

  const row = await insertRateCard({
    influencerId: user.id,
    title: body.title || 'My Rate Card',
    currency: body.currency || 'IDR',
    // New cards always start as drafts; `status` in the body is ignored here
    // and only honoured by PUT, which gates the publish transition.
    status: 'draft',
    content: body.use_template || !body.content ? defaultRateCardContent() : body.content,
    coverImageUrl: body.cover_image_url ?? '',
  });

  return json({ rate_card: toRateCard(row) }, 201);
});
