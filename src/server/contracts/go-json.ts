import 'server-only';

/**
 * Re-export of the Go `encoding/json` encoder (`src/lib/goJson.ts`).
 * Kept so the contract modules keep importing from here; the
 * implementation — and its tests — live in the lib module, which has no
 * `server-only` import for the tsx test runner to trip over.
 */
export { RawJson, rawJson, goCompact, goTime, goMarshal } from '@/lib/goJson';
