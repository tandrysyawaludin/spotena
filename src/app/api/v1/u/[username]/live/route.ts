import { handle, json } from '@/server/http';
import { findLiveStreamByUsername } from '@/server/live/streams';

/**
 * GET /api/v1/u/:username/live — port of liveHandler.GetStreamByUsername.
 *
 * Always 200: `stream` is null when the user isn't live, and an unknown
 * username is not a 404 either, because the channel page pairs this with the
 * public user lookup and lets whichever fails first drive the redirect.
 */
export const GET = handle(
  async (_request: Request, { params }: { params: Promise<{ username: string }> }) => {
    const { username } = await params;
    return json({ stream: await findLiveStreamByUsername(username) });
  },
);
