/**
 * What the /live browse page may claim about who is streaming.
 *
 * The page used to turn every failure into an empty list: the server
 * component caught a failed stream query and passed `[]`, and the
 * client poll had no rejection handler and coerced a malformed payload
 * with `?? []` — so a database hiccup told every visitor "No live
 * streams right now" while creators were live. A failed or malformed
 * load is "could not load", with a retry; empty is only for a
 * successful load that really found nobody.
 */
export type LiveLoadOutcome = 'pending' | 'loaded' | 'error';

export type LiveBrowseState = 'loading' | 'list' | 'empty' | 'load-error';

export function liveBrowseState(input: {
  outcome: LiveLoadOutcome;
  streamCount: number;
}): LiveBrowseState {
  if (input.streamCount > 0) return 'list';
  if (input.outcome === 'error') return 'load-error';
  if (input.outcome === 'loaded') return 'empty';
  return 'loading';
}

/**
 * A payload without a well-formed stream list is a failed load, not an
 * empty room. Returns the streams or null.
 */
export function parseLiveStreams<
  T extends { id: string; host_username: string; youtube_video_id: string; title: string },
>(data: unknown): T[] | null {
  if (!data || typeof data !== 'object') return null;
  const streams = (data as { streams?: unknown }).streams;
  if (!Array.isArray(streams)) return null;
  for (const stream of streams) {
    if (!stream || typeof stream !== 'object') return null;
    const s = stream as Partial<T>;
    if (typeof s.id !== 'string' || s.id.length === 0) return null;
    if (typeof s.host_username !== 'string' || s.host_username.length === 0) return null;
    if (typeof s.youtube_video_id !== 'string' || s.youtube_video_id.length === 0) return null;
    if (typeof s.title !== 'string' || s.title.length === 0) return null;
  }
  return streams as T[];
}
