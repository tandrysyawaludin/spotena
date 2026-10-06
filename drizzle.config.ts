import { config } from 'dotenv';
import { defineConfig } from 'drizzle-kit';

config({ path: '.env.local' });

/**
 * Configuration for `drizzle-kit studio` only.
 *
 * DDL is NOT generated from this schema. `supabase/migrations/*.sql` is the
 * single source of truth, because drizzle-kit cannot represent row level
 * security: `drizzle-kit push` sees the policies as drift and resolves it by
 * dropping every policy and disabling RLS on every table, which would leave
 * the whole database readable with the anon key. `db:push` and `db:generate`
 * are deliberately absent from package.json for that reason.
 *
 * To change the schema: write the SQL migration, apply it with
 * `supabase db push`, then mirror the change into src/db/schema.ts by hand.
 */
export default defineConfig({
  schema: './src/db/schema.ts',
  out: './supabase/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.POSTGRES_URL_NON_POOLING ?? process.env.POSTGRES_URL ?? '',
  },
  schemaFilter: ['public'],
});
