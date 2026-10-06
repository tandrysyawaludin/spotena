import { requireUser } from '@/server/auth/session';
import { handle, json } from '@/server/http';
import { requireOwnedRateCard, updateRateCard } from '@/server/rate-cards/cards';
import { parseId } from '@/server/rate-cards/ids';
import { toRateCard } from '@/server/serialize';

type Context = { params: Promise<{ id: string }> };

/** Port of rateCardHandler.Archive. */
export const POST = handle(async (_request: Request, { params }: Context) => {
  const user = await requireUser();
  const id = parseId((await params).id);
  await requireOwnedRateCard(id, user.id);

  const row = await updateRateCard(id, user.id, { status: 'archived' });
  return json({ rate_card: toRateCard(row) });
});
