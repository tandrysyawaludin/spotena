import { requireAdmin } from '@/server/auth/session';
import { badRequest, handle, json, parseBody } from '@/server/http';
import { toBlockedWord } from '@/server/serialize';
import {
  blockedWordSchema,
  createBlockedWord,
  listGlobalWords,
} from '@/server/users/blocked-words';

/** GET /api/v1/admin/blocked-words — port of blockedWordHandler.ListAdmin. */
export const GET = handle(async () => {
  await requireAdmin();
  const rows = await listGlobalWords();
  return json({ words: rows.map(toBlockedWord) });
});

/** POST /api/v1/admin/blocked-words — port of CreateAdmin. */
export const POST = handle(async (request: Request) => {
  const admin = await requireAdmin();
  const { word: raw } = await parseBody(request, blockedWordSchema);

  const word = raw.trim();
  if (!word) throw badRequest('word required');

  const row = await createBlockedWord({ word, scope: 'global', createdBy: admin.id });

  return json({ word: toBlockedWord(row) }, 201);
});
