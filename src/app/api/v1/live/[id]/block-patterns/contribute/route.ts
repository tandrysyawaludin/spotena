import { z } from 'zod';

import { requireUser } from '@/server/auth/session';
import { handle, json, parseBody } from '@/server/http';
import { contributeBlockPattern } from '@/server/live/block-patterns';
import { MAX_BLOCK_PATTERN_RAW_LEN } from '@/server/live/moderation';
import { requireLiveStream } from '@/server/live/streams';

const contributeSchema = z.object({
  pattern: z.string().min(1).max(MAX_BLOCK_PATTERN_RAW_LEN),
});

/**
 * POST /api/v1/live/:id/block-patterns/contribute — port of
 * liveHandler.ContributeBlockPattern. Any authenticated user, including the
 * host, may append a single phrase; it takes effect immediately.
 */
export const POST = handle(
  async (request: Request, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;
    const user = await requireUser();
    const { row } = await requireLiveStream(id);
    const { pattern } = await parseBody(request, contributeSchema);

    const result = await contributeBlockPattern(
      id,
      { userId: user.id, username: user.username, isHost: user.id === row.hostId },
      pattern,
    );

    return json(result);
  },
);
