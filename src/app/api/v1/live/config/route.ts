import { env } from '@/lib/env';
import { handle, json } from '@/server/http';
import { MAX_MESSAGE_LEN } from '@/server/live/moderation';
import type { LiveConfig } from '@/types';

/**
 * GET /api/v1/live/config — port of liveHandler.Config.
 *
 * Static segment, so Next matches this ahead of /live/[id].
 */
export const GET = handle(async () => {
  const config: LiveConfig = {
    ai_moderation_enabled: env.moderation.aiEnabled,
    max_message_length: MAX_MESSAGE_LEN,
  };
  return json(config);
});
