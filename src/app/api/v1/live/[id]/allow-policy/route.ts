import { z } from 'zod';

import { requireUser } from '@/server/auth/session';
import { handle, json, parseBody } from '@/server/http';
import { requireHostedStream, updateAllowPolicy } from '@/server/live/streams';
import { toAllowPolicy } from '@/server/serialize';

const FORBIDDEN = 'only the host can manage chat policy';

type RouteContext = { params: Promise<{ id: string }> };

/** GET /api/v1/live/:id/allow-policy — host only. */
export const GET = handle(async (_request: Request, { params }: RouteContext) => {
  const { id } = await params;
  const user = await requireUser();
  const { row } = await requireHostedStream(id, user.id, FORBIDDEN);

  return json({ policy: toAllowPolicy(row) });
});

/**
 * Every flag is optional: an omitted flag keeps its current value, matching
 * the pointer fields on the Gin DTO, so the host panel can PUT one checkbox.
 */
const patchSchema = z.object({
  allow_alphabet: z.boolean().optional(),
  allow_numeric: z.boolean().optional(),
  allow_symbol: z.boolean().optional(),
  allow_emoji: z.boolean().optional(),
});

/** PUT /api/v1/live/:id/allow-policy — host only, partial body. */
export const PUT = handle(async (request: Request, { params }: RouteContext) => {
  const { id } = await params;
  const user = await requireUser();
  await requireHostedStream(id, user.id, FORBIDDEN);

  const patch = await parseBody(request, patchSchema);
  return json({ policy: await updateAllowPolicy(id, patch) });
});
