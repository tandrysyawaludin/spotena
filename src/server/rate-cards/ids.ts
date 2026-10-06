import { badRequest } from '@/server/http';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Postgres raises a syntax error — surfacing as a 500 — when a malformed value
 * is compared against a uuid column, so path and body ids are screened first.
 */
export function parseId(value: string, message = 'invalid id'): string {
  if (!UUID.test(value)) throw badRequest(message);
  return value;
}
