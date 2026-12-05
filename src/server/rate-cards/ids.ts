/**
 * Re-export of the one shared UUID guard (`src/lib/parseId.ts`). Kept so
 * the ten rate-card and rate-card-request routes keep importing from here;
 * the implementation — and its tests — live in the lib module.
 */
export { parseId } from '@/lib/parseId';
