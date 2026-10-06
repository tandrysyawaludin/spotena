import { NextResponse } from 'next/server';

import { requireUser } from '@/server/auth/session';
import { badRequest, handle } from '@/server/http';
import { formatRateCardDownload } from '@/server/rate-cards/download';
import { parseId } from '@/server/rate-cards/ids';
import { requireBrandRequest } from '@/server/rate-cards/requests';

type Context = { params: Promise<{ id: string }> };

/**
 * Port of rateCardRequestHandler.Download. Brand-only: the influencer already
 * owns the card, and the file is rendered from the request's frozen snapshot
 * rather than the live card.
 */
export const GET = handle(async (_request: Request, { params }: Context) => {
  const user = await requireUser();
  const { row, influencerUsername } = await requireBrandRequest(
    parseId((await params).id),
    user.id,
  );

  if (row.status !== 'approved' || !row.rateCardSnapshot) {
    throw badRequest('rate card not available');
  }

  return new NextResponse(formatRateCardDownload(row.rateCardSnapshot, influencerUsername), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': 'attachment; filename=rate-card.txt',
    },
  });
});
