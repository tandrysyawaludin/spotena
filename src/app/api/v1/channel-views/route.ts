import { NextResponse } from 'next/server';
import { z } from 'zod';

import { getCurrentUser } from '@/server/auth/session';
import { recordChannelView } from '@/server/channel/views';
import { handle, parseBody } from '@/server/http';

const recordSchema = z.object({
  username: z.string().min(1).max(255),
});

/**
 * POST /api/v1/channel-views — records one channel page view.
 *
 * Public on purpose: anonymous visitors are the views that matter. The
 * owner is excluded server-side (their own visits never count), and the
 * response is always 204 — the counter is best-effort telemetry, never
 * something the page waits on or surfaces an error for.
 */
export const POST = handle(async (request: Request) => {
  const { username } = await parseBody(request, recordSchema);
  const viewer = await getCurrentUser();
  await recordChannelView(username, viewer?.id ?? null);
  return new NextResponse(null, { status: 204 });
});
