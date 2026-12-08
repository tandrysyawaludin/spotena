import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';

import { db } from '@/db';
import { users } from '@/db/schema';
import { createClient } from '@/lib/supabase/server';
import { ensureProfile } from '@/server/auth/profile';
import { notifyNewUser } from '@/server/email/notifier';
import { handle } from '@/server/http';
import type { AccountType } from '@/types';

/**
 * Supabase redirects here after Google OAuth and after an email confirmation
 * link is clicked. Exchanging the code sets the session cookie, which is what
 * replaces the hand-rolled JWT the Go service issued from
 * /auth/google, /auth/{brand,influencer}/login and /auth/brand/verify-email.
 *
 * Provisioning happens here rather than in a database trigger because the
 * `role` the user signed up for only exists in this redirect, and because
 * username allocation retries on collision.
 */
export const GET = handle(async (request: Request) => {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const role: AccountType = url.searchParams.get('role') === 'brand' ? 'brand' : 'influencer';
  const next = safeNext(url.searchParams.get('next'));
  const requestedUsername =
    role === 'influencer' ? (url.searchParams.get('username') ?? undefined) : undefined;

  if (!code) return redirectTo(url, '/login', 'missing_code');

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error || !data.user) return redirectTo(url, '/login', 'exchange_failed');

    // ensureProfile is idempotent and cannot report which branch it took, so
    // the row is probed first: the admin notification must fire once, on the
    // first sign-in, not on every subsequent login.
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, data.user.id))
      .limit(1);

    const profile = await ensureProfile(data.user, role, requestedUsername);
    if (!existing) notifyNewUser(profile);

    // New accounts only: the client-side SignupCompletedTracker consumes
    // this marker to fire the `signup_completed` funnel event once.
    const target = new URL(next, url.origin);
    if (!existing) target.searchParams.set('new_account', '1');
    return NextResponse.redirect(target);
  } catch (error) {
    console.error('[auth/callback] provisioning failed', error);
    return redirectTo(url, '/login', 'callback_failed');
  }
});

/** Only same-origin paths, so `next` cannot be turned into an open redirect. */
function safeNext(raw: string | null): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return '/';
  return raw;
}

function redirectTo(base: URL, path: string, error: string) {
  const target = new URL(path, base.origin);
  target.searchParams.set('error', error);
  return NextResponse.redirect(target);
}
