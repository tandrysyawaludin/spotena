/**
 * What a channel-page refresh may claim.
 *
 * The server already rendered this channel, so the browser refresh only
 * updates it. It used to run profile + live-stream as one Promise.all
 * and trust both payloads blindly: one failing half discarded the good
 * half, and a malformed profile payload set the profile to undefined —
 * telling a brand "Profile not found" about a page that exists. Each
 * half is now validated on its own; a failed or malformed half keeps
 * the server-rendered value and is reported as a failed refresh, never
 * as absence.
 */

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function nonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0;
}

/**
 * Validate the /u/{username} payload. Returns the user, or null when the
 * payload is malformed (a failed load, not a missing profile).
 */
export function parseChannelProfile<T extends { id: string; username: string }>(
  data: unknown,
): T | null {
  if (!isRecord(data)) return null;
  const user = data.user;
  if (!isRecord(user)) return null;
  if (!nonEmptyString(user.id) || !nonEmptyString(user.username)) return null;
  return user as T;
}

export type ChannelStreamParse<T> = { ok: true; stream: T | null } | { ok: false };

/**
 * Validate the /u/{username}/live payload. `stream: null` is a real
 * answer ("not live"); a missing or malformed stream field is a failed
 * load and must not end a live view or hide a stream that just started.
 */
export function parseChannelStream<
  T extends { id: string; host_username: string; youtube_video_id: string; title: string },
>(data: unknown): ChannelStreamParse<T> {
  if (!isRecord(data) || !('stream' in data)) return { ok: false };
  const stream = data.stream;
  if (stream === null) return { ok: true, stream: null };
  if (!isRecord(stream)) return { ok: false };
  if (
    !nonEmptyString(stream.id) ||
    !nonEmptyString(stream.host_username) ||
    !nonEmptyString(stream.youtube_video_id) ||
    !nonEmptyString(stream.title)
  ) {
    return { ok: false };
  }
  return { ok: true, stream: stream as T };
}
