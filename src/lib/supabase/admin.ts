import 'server-only';

import { createClient } from '@supabase/supabase-js';

import { env } from '@/lib/env';

let cached: ReturnType<typeof createClient> | undefined;

/**
 * Service-role client. Bypasses RLS and can administer auth.users, so it must
 * never be constructed in code that ships to the browser — hence `server-only`.
 *
 * Only needed for things the user's own session cannot do: deleting an auth
 * user, reading another account's identities, broadcasting as the system.
 */
export function getSupabaseAdminClient() {
  cached ??= createClient(env.supabase.url, env.supabase.serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  return cached;
}
