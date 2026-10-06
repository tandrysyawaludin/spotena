import 'server-only';

/** Postgres unique_violation. */
const UNIQUE_VIOLATION = '23505';

/**
 * Uniqueness that the Go room enforced by being single-threaded is now an
 * index, so a lost race surfaces as a driver error instead of a branch.
 * Narrowed by constraint name where one endpoint cares about one index.
 *
 * Drizzle re-throws driver failures wrapped in DrizzleQueryError, so the
 * Postgres fields live somewhere down the cause chain rather than on the error
 * the caller catches.
 */
export function isUniqueViolation(error: unknown, constraint?: string): boolean {
  for (let current = error; current != null; current = (current as { cause?: unknown }).cause) {
    if (typeof current !== 'object') break;

    const { code, constraint_name: name } = current as {
      code?: string;
      constraint_name?: string;
    };
    if (code === UNIQUE_VIOLATION && (!constraint || name === constraint)) return true;
  }
  return false;
}
