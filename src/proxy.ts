import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Refreshes the Supabase auth cookie on every request.
 *
 * Access tokens are short-lived. Without a refresh here, a Server Component
 * rendering a page would see an expired session and bounce a signed-in user
 * to /login. Route protection itself stays in the handlers and layouts — this
 * only keeps the token fresh.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  // Public pages must still render before Supabase is linked. The getters on
  // `env.supabase` throw when those variables are absent, which would 500
  // every request including the marketing site.
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseAnonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) return response;

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  // getUser() revalidates against the auth server, unlike getSession() which
  // trusts whatever the cookie claims. Do not swap it for the cheaper call.
  await supabase.auth.getUser();

  return response;
}

export const config = {
  matcher: [
    /*
     * Everything except static assets and image files. Chat's Realtime
     * traffic goes straight to Supabase and never passes through here.
     *
     * Proxy runs before rendering and may be deployed to the CDN, so it must
     * not rely on shared module state — it only touches the cookie jar.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|xml|txt|webmanifest)$).*)',
  ],
};
