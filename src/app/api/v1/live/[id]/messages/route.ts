import { z } from 'zod';

import { requireUser } from '@/server/auth/session';
import { handle, json, parseBody } from '@/server/http';
import { listRecentMessages, postMessage } from '@/server/live/messages';
import { MAX_MESSAGE_LEN } from '@/server/live/moderation';
import { requireLiveStream } from '@/server/live/streams';

type RouteContext = { params: Promise<{ id: string }> };

/**
 * GET /api/v1/live/:id/messages — replay for a client that just joined,
 * replacing the room's history ring. Public: browsing live chat needs no
 * account, exactly as the read-only WebSocket viewer did not.
 */
export const GET = handle(async (_request: Request, { params }: RouteContext) => {
  const { id } = await params;
  await requireLiveStream(id);

  return json({ messages: await listRecentMessages(id) });
});

const sendSchema = z.object({
  // Over-length text is rejected by the moderation pipeline with the
  // too_long code the client already localises, so this bound only stops
  // absurd payloads from reaching it.
  text: z.string().max(MAX_MESSAGE_LEN * 4),
});

/**
 * POST /api/v1/live/:id/messages — the send path the WebSocket used to carry.
 * Authenticated only; anonymous viewers stay read-only.
 */
export const POST = handle(async (request: Request, { params }: RouteContext) => {
  const { id } = await params;
  const user = await requireUser();
  const { row } = await requireLiveStream(id);
  const { text } = await parseBody(request, sendSchema);

  const message = await postMessage(
    row,
    { id: user.id, username: user.username, avatarUrl: user.avatarUrl },
    text,
  );

  return json({ message }, 201);
});
