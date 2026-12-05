/**
 * Re-export of the Postgres unique-violation check (`src/lib/pgErrors.ts`).
 * Kept so the live-chat modules keep importing from here; the
 * implementation — and its tests — live in the lib module, which has no
 * `server-only` import for the tsx test runner to trip over.
 */
export { isUniqueViolation } from '@/lib/pgErrors';
