import { badRequest } from '@/server/http';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Port of the `uuid.Parse(c.Param(...))` guard in front of every :id route. */
export function parseUuidParam(raw: string, message = 'invalid id'): string {
  if (!UUID_RE.test(raw)) throw badRequest(message);
  return raw.toLowerCase();
}

/**
 * Port of `strconv.Atoi(c.DefaultQuery(...))` with the error ignored: Go got
 * 0 back from a malformed value, which then fell through to the handler's
 * clamp. Returning NaN instead would make those comparisons silently false.
 */
export function atoi(raw: string | null, fallback: string): number {
  const value = raw ?? fallback;
  return /^[+-]?\d+$/.test(value) ? Number(value) : 0;
}
