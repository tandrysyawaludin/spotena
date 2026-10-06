import 'server-only';

import { and, asc, eq, sql } from 'drizzle-orm';
import { z } from 'zod';

import { db } from '@/db';
import { blockedWords, type BlockedWordRow } from '@/db/schema';
import { conflict } from '@/server/http';

/** Port of handler.blockedWordRequest's binding tags. */
export const blockedWordSchema = z.object({
  word: z.string().min(2).max(64),
});

const byWord = asc(sql`lower(${blockedWords.word})`);

export function listGlobalWords(): Promise<BlockedWordRow[]> {
  return db.select().from(blockedWords).where(eq(blockedWords.scope, 'global')).orderBy(byWord);
}

export function listInfluencerWords(influencerId: string): Promise<BlockedWordRow[]> {
  return db
    .select()
    .from(blockedWords)
    .where(
      and(eq(blockedWords.scope, 'influencer'), eq(blockedWords.influencerId, influencerId)),
    )
    .orderBy(byWord);
}

export async function findBlockedWord(id: string): Promise<BlockedWordRow | null> {
  const [row] = await db.select().from(blockedWords).where(eq(blockedWords.id, id)).limit(1);
  return row ?? null;
}

/**
 * Inserts a word, reporting any failure as 409.
 *
 * Partial unique indexes on lower(word) — one for the global scope, one per
 * influencer — are what make a duplicate fail, and the Go handler mapped
 * every insert error to "word already blocked" rather than distinguishing
 * them. Kept as-is: the only realistic failure here is the duplicate.
 */
export async function createBlockedWord(values: {
  word: string;
  scope: 'global' | 'influencer';
  influencerId?: string | null;
  createdBy: string;
}): Promise<BlockedWordRow> {
  try {
    const [row] = await db
      .insert(blockedWords)
      .values({
        word: values.word,
        scope: values.scope,
        influencerId: values.influencerId ?? null,
        createdBy: values.createdBy,
      })
      .returning();
    return row;
  } catch {
    throw conflict('word already blocked');
  }
}

export async function deleteBlockedWord(id: string): Promise<void> {
  await db.delete(blockedWords).where(eq(blockedWords.id, id));
}
