import { z } from 'zod';

import { requireUser } from '@/server/auth/session';
import { handle, json, parseBody } from '@/server/http';
import { createLiveStream, listLiveStreams } from '@/server/live/streams';

/** GET /api/v1/live — port of liveHandler.ListLive. */
export const GET = handle(async () => {
  return json({ streams: await listLiveStreams() });
});

const createSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().max(2000).optional().default(''),
  youtube_url: z.string().min(1),
});

/** POST /api/v1/live — port of liveHandler.CreateStream. */
export const POST = handle(async (request: Request) => {
  const user = await requireUser();
  const body = await parseBody(request, createSchema);

  const stream = await createLiveStream(
    { id: user.id, username: user.username, avatarUrl: user.avatarUrl },
    { title: body.title, description: body.description, youtubeUrl: body.youtube_url },
  );

  return json({ stream }, 201);
});
