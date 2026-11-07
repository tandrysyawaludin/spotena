'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { trackFunnelEvent } from '@/lib/analytics';

/**
 * Fires `signup_completed` once for accounts created via the OAuth /
 * email-confirmation path, where provisioning happens server-side in
 * /auth/callback and no client code runs at completion time.
 *
 * The callback route appends `?new_account=1` to the redirect only for a
 * genuinely new user (not on later logins). This component consumes the
 * marker: it fires the event, then strips the param so a refresh or a
 * shared link never double-counts the signup.
 *
 * Mounted in the root layout inside a <Suspense> boundary — per the Next.js
 * docs, `useSearchParams` must sit under Suspense so the rest of the page
 * can still prerender.
 */
export default function SignupCompletedTracker() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const firedRef = useRef(false);

  useEffect(() => {
    if (firedRef.current) return;
    if (searchParams.get('new_account') !== '1') return;
    firedRef.current = true;

    trackFunnelEvent('signup_completed');

    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.delete('new_account');
    const query = nextParams.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  }, [searchParams, router, pathname]);

  return null;
}
