import api from './client';
import type { AllowPolicy, BlockPattern, LiveConfig, PricingResponse, Stream } from '@/types';

export type { AllowPolicy, BlockPattern, LiveConfig, PricingResponse, Stream };

export const listLiveStreams = () =>
  api.get<{ streams: Stream[] }>('/live');

export const getLiveStream = (id: string) =>
  api.get<{ stream: Stream }>(`/live/${id}`);

// Backs the channel page at spotena.com/{username}. The endpoint always
// returns 200 — `stream` is `null` when the user is not currently live, so
// the channel page can render either branch without a second round-trip.
export const getLiveStreamByUsername = (username: string) =>
  api.get<{ stream: Stream | null }>(`/u/${encodeURIComponent(username)}/live`);

export const getLiveConfig = () =>
  api.get<LiveConfig>('/live/config');

export const createLiveStream = (payload: {
  title: string;
  description?: string;
  youtube_url: string;
}) => api.post<{ stream: Stream }>('/live', payload);

export const endLiveStream = (id: string) =>
  api.post<{ status: string }>(`/live/${id}/end`);

// Host-only chat moderation. The backend accepts the host's full updated
// list (replace, not diff) and returns the post-validation list back so
// the UI shows exactly what the room is enforcing — empties, dupes, and
// too-short inputs are silently dropped. Viewer-contributed attribution
// is preserved across host edits when the same normalised pattern is
// retained.
export const getBlockPatterns = (streamId: string) =>
  api.get<{ patterns: BlockPattern[] }>(`/live/${streamId}/block-patterns`);

export const updateBlockPatterns = (streamId: string, patterns: string[]) =>
  api.put<{ patterns: BlockPattern[] }>(`/live/${streamId}/block-patterns`, { patterns });

// Viewer (or host) contribution: append a single pattern to the host's
// block list. Effective immediately — the host doesn't need to confirm.
//
// Server-side outcomes:
//   - 200 added=true   pattern was new and is now active
//   - 200 added=false  pattern was already present (silent dedupe)
//   - 400 too_short    normalised form < 3 characters
//   - 409 room_full    host's list is at the global cap
//   - 429 viewer_quota the requester has already contributed their max
export const contributeBlockPattern = (streamId: string, pattern: string) =>
  api.post<{ added: boolean; patterns: BlockPattern[] }>(
    `/live/${streamId}/block-patterns/contribute`,
    { pattern },
  );

export const getAllowPolicy = (streamId: string) =>
  api.get<{ policy: AllowPolicy }>(`/live/${streamId}/allow-policy`);

export const updateAllowPolicy = (
  streamId: string,
  patch: Partial<AllowPolicy>,
) => api.put<{ policy: AllowPolicy }>(`/live/${streamId}/allow-policy`, patch);

export const getPricing = () =>
  api.get<PricingResponse>('/pricing');
