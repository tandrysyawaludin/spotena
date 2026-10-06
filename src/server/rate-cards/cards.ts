import 'server-only';

import { and, desc, eq, sql } from 'drizzle-orm';

import { db } from '@/db';
import { rateCards, type RateCardRow } from '@/db/schema';
import { notFound } from '@/server/http';

/** Queries behind /me/rate-cards, ported from internal/repository/rate_card.go. */

export type RateCardPatch = Partial<
  Pick<RateCardRow, 'title' | 'currency' | 'status' | 'content' | 'coverImageUrl'>
>;

export type NewRateCard = Pick<RateCardRow, 'influencerId' | 'title' | 'currency' | 'content'> &
  Partial<Pick<RateCardRow, 'status' | 'coverImageUrl' | 'validityDate'>>;

export function listRateCards(influencerId: string): Promise<RateCardRow[]> {
  return db
    .select()
    .from(rateCards)
    .where(eq(rateCards.influencerId, influencerId))
    .orderBy(desc(rateCards.updatedAt));
}

export async function getRateCard(id: string): Promise<RateCardRow | null> {
  const [row] = await db.select().from(rateCards).where(eq(rateCards.id, id)).limit(1);
  return row ?? null;
}

/**
 * A card belonging to somebody else is reported as missing rather than
 * forbidden, so ids cannot be probed for existence.
 */
export async function requireOwnedRateCard(id: string, influencerId: string): Promise<RateCardRow> {
  const row = await getRateCard(id);
  if (!row || row.influencerId !== influencerId) throw notFound('rate card not found');
  return row;
}

export async function insertRateCard(values: NewRateCard): Promise<RateCardRow> {
  const [row] = await db.insert(rateCards).values(values).returning();
  return row;
}

export async function updateRateCard(
  id: string,
  influencerId: string,
  patch: RateCardPatch,
): Promise<RateCardRow> {
  const [row] = await db
    .update(rateCards)
    .set({ ...patch, updatedAt: new Date() })
    .where(and(eq(rateCards.id, id), eq(rateCards.influencerId, influencerId)))
    .returning();
  if (!row) throw notFound('rate card not found');
  return row;
}

/**
 * Restricted to drafts: a published card may already be frozen into an
 * approved request's snapshot, and deleting the row would orphan that
 * reference.
 */
export async function deleteDraftRateCard(id: string, influencerId: string): Promise<boolean> {
  const deleted = await db
    .delete(rateCards)
    .where(
      and(
        eq(rateCards.id, id),
        eq(rateCards.influencerId, influencerId),
        eq(rateCards.status, 'draft'),
      ),
    )
    .returning({ id: rateCards.id });
  return deleted.length > 0;
}

export async function incrementShareCount(id: string): Promise<void> {
  await db
    .update(rateCards)
    .set({ shareCount: sql`${rateCards.shareCount} + 1`, updatedAt: new Date() })
    .where(eq(rateCards.id, id));
}
