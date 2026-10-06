import { z } from 'zod';

import { requireUser } from '@/server/auth/session';
import { handle, json, parseBody } from '@/server/http';
import { listBlockPatterns, replaceBlockPatterns } from '@/server/live/block-patterns';
import { requireHostedStream } from '@/server/live/streams';

const FORBIDDEN = 'only the host can manage block patterns';

type RouteContext = { params: Promise<{ id: string }> };

/** GET /api/v1/live/:id/block-patterns — host only. */
export const GET = handle(async (_request: Request, { params }: RouteContext) => {
  const { id } = await params;
  const user = await requireUser();
  await requireHostedStream(id, user.id, FORBIDDEN);

  return json({ patterns: await listBlockPatterns(id) });
});

const updateSchema = z.object({
  patterns: z.array(z.string()).nullish().transform((v) => v ?? []),
});

/**
 * PUT /api/v1/live/:id/block-patterns — host only, wholesale replace.
 *
 * The response is the post-validation list, so the host UI shows exactly what
 * the stream enforces after empties, dupes, and too-short entries are dropped.
 */
export const PUT = handle(async (request: Request, { params }: RouteContext) => {
  const { id } = await params;
  const user = await requireUser();
  await requireHostedStream(id, user.id, FORBIDDEN);

  const { patterns } = await parseBody(request, updateSchema);
  const saved = await replaceBlockPatterns(
    id,
    { userId: user.id, username: user.username, isHost: true },
    patterns,
  );

  return json({ patterns: saved });
});
