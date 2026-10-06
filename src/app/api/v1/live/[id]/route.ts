import { handle, json } from '@/server/http';
import { requireLiveStream, serializeStream } from '@/server/live/streams';

/** GET /api/v1/live/:id — port of liveHandler.GetStream. */
export const GET = handle(
  async (_request: Request, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;
    return json({ stream: serializeStream(await requireLiveStream(id)) });
  },
);
