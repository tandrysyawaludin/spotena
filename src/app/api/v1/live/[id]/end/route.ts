import { requireUser } from '@/server/auth/session';
import { handle, json } from '@/server/http';
import { endLiveStream } from '@/server/live/streams';

/** POST /api/v1/live/:id/end — port of liveHandler.EndStream. */
export const POST = handle(
  async (_request: Request, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;
    const user = await requireUser();
    await endLiveStream(id, user.id);
    return json({ status: 'ended' });
  },
);
