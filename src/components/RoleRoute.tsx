'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from './auth-provider';
import { loginPath, userHasRole } from '@/lib/accountRole';

/**
 * The SPA's guards were <Route element> wrappers that returned <Navigate>.
 * App Router resolves the route before any component renders, so the guards
 * are now client components that wrap the page body, hold a spinner while the
 * Supabase session resolves, and navigate away from an effect when the auth
 * state turns out to be wrong. The children-wrapping API is unchanged.
 */
export function Loading() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
    </div>
  );
}

export function InfluencerRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const allowed = Boolean(user) && userHasRole(user, 'influencer');

  useEffect(() => {
    if (isLoading || allowed) return;
    if (!user) {
      router.replace(loginPath(pathname, 'influencer'));
      return;
    }
    router.replace(userHasRole(user, 'brand') ? '/brand/dashboard' : '/login');
  }, [allowed, isLoading, pathname, router, user]);

  if (isLoading || !allowed) return <Loading />;
  return <>{children}</>;
}

export function BrandRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const allowed = Boolean(user) && userHasRole(user, 'brand');

  useEffect(() => {
    if (isLoading || allowed) return;
    if (!user) {
      router.replace(loginPath(pathname, 'brand'));
      return;
    }
    router.replace(userHasRole(user, 'influencer') ? '/profile' : '/login');
  }, [allowed, isLoading, pathname, router, user]);

  if (isLoading || !allowed) return <Loading />;
  return <>{children}</>;
}

export { getActiveRole, loginPath, homeForUser } from '@/lib/accountRole';
