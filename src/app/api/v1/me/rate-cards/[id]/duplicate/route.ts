import { requireUser } from '@/server/auth/session';
import { handle, json } from '@/server/http';
import { insertRateCard, requireOwnedRateCard } from '@/server/rate-cards/cards';
import { parseId } from '@/server/rate-cards/ids';
import { toRateCard } from '@/server/serialize';

type Context = { params: Promise<{ id: string }> };

/** Port of rateCardHandler.Duplicate. */
export const POST = handle(async (_request: Request, { params }: Context) => {
  const user = await requireUser();
  const id = parseId((await params).id);
  const source = await requireOwnedRateCard(id, user.id);

  const row = await insertRateCard({
    influencerId: user.id,
    title: `${source.title} — Copy`,
    currency: source.currency,
    // A copy starts unpublished and with share_count reset, so duplicating a
    // live card does not immediately expose an unreviewed edit of it.
    status: 'draft',
    content: source.content,
    coverImageUrl: source.coverImageUrl,
    validityDate: source.validityDate,
  });

  return json({ rate_card: toRateCard(row) }, 201);
});
