import { requireRole } from '@/server/auth/session';
import { badRequest, handle, json, parseBody } from '@/server/http';
import { toBlockedWord } from '@/server/serialize';
import {
  blockedWordSchema,
  createBlockedWord,
  listInfluencerWords,
} from '@/server/users/blocked-words';

/**
 * GET /api/v1/me/moderation/blocked-words — port of blockedWordHandler.ListMine.
 *
 * `words` is always an array; the Go handler replaced a nil slice for the
 * same reason, and blocked_word_test.go pins it.
 */
export const GET = handle(async () => {
  const user = await requireRole('influencer');
  const rows = await listInfluencerWords(user.id);
  return json({ words: rows.map(toBlockedWord) });
});

/** POST /api/v1/me/moderation/blocked-words — port of CreateMine. */
export const POST = handle(async (request: Request) => {
  const user = await requireRole('influencer');
  const { word: raw } = await parseBody(request, blockedWordSchema);

  // Length is validated before trimming, as in Go, so "  " fails on the
  // emptiness check rather than on min length.
  const word = raw.trim();
  if (!word) throw badRequest('word required');

  const row = await createBlockedWord({
    word,
    scope: 'influencer',
    influencerId: user.id,
    createdBy: user.id,
  });

  return json({ word: toBlockedWord(row) }, 201);
});
