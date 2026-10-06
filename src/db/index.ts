import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import { env } from '@/lib/env';
import * as schema from './schema';

declare global {
  // eslint-disable-next-line no-var
  var __spotenaSql: ReturnType<typeof postgres> | undefined;
  // eslint-disable-next-line no-var
  var __spotenaDb: ReturnType<typeof drizzle<typeof schema>> | undefined;
}

/**
 * Supabase's pooler runs in transaction mode, which cannot hold the
 * server-side state that prepared statements need, so `prepare` is off.
 * `max: 1` keeps a single serverless invocation from opening a fan of
 * connections against a pool that is shared across every running function.
 *
 * The global cache survives dev-server hot reloads; without it each reload
 * leaks a connection until the pooler starts refusing new ones.
 */
function createClient() {
  return postgres(env.database.url, {
    prepare: false,
    max: 1,
    idle_timeout: 20,
    connect_timeout: 10,
  });
}

function getDb() {
  if (!globalThis.__spotenaDb) {
    const client = globalThis.__spotenaSql ?? createClient();
    if (!env.isProduction) globalThis.__spotenaSql = client;
    globalThis.__spotenaDb = drizzle(client, { schema });
  }
  return globalThis.__spotenaDb;
}

/**
 * The client is created on first query, not at import. Next.js evaluates
 * route modules during `next build`, and a missing POSTGRES_URL must not
 * fail the build of pages that never touch the database.
 */
export const db = new Proxy({} as ReturnType<typeof getDb>, {
  get(_target, prop, receiver) {
    const real = getDb();
    const value = Reflect.get(real, prop, receiver);
    return typeof value === 'function' ? value.bind(real) : value;
  },
});

export { schema };
export type Database = ReturnType<typeof getDb>;
