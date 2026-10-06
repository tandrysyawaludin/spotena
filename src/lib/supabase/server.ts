import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

import { env } from '@/lib/env';

/**
 * Request-scoped Supabase client that reads and refreshes the auth cookie.
 * Use this anywhere you need to know who is calling; never cache it across
 * requests, since it closes over one request's cookie jar.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(env.supabase.url, env.supabase.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Components cannot set cookies. The middleware refreshes
          // the session on every request, so losing the write here is safe.
        }
      },
    },
  });
}
