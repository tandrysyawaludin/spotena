import { badRequest } from '@/server/http';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * The one UUID guard for every /api/v1 route. Two copies used to exist —
 * `src/server/rate-cards/ids.ts` (returned the id unchanged) and
 * `src/server/contracts/access.ts` (lowercased it) — and both are now thin
 * re-exports of this function, so the divergence Phase 14 pinned is gone.
 *
 * Canonical form is lowercase: Postgres compares uuids case-insensitively,
 * so lowercasing changes nothing the database sees, and every caller now
 * gets the same string back for the same id.
 *
 * Postgres raises a syntax error — surfacing as a 500 — when a malformed
 * value is compared against a uuid column, so path and body ids are
 * screened first and a bad one fails as the 400 the Go handlers returned.
 */
export function parseId(value: string, message = 'invalid id'): string {
  if (!UUID.test(value)) throw badRequest(message);
  return value.toLowerCase();
}
