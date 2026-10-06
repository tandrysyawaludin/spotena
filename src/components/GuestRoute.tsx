'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from './auth-provider';
import { homeForUser } from './RoleRoute';

interface Props {
  children: React.ReactNode;
}

export default function GuestRoute({ children }: Props) {
  const { user, isLoading } = useAuth();
  const params = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    if (isLoading || !user) return;
    const raw = params.get('next');
    // Only same-origin absolute paths; "//evil.com" is a protocol-relative URL.
    const next = raw && raw.startsWith('/') && !raw.startsWith('//') ? raw : homeForUser(user);
    router.replace(next);
  }, [isLoading, params, router, user]);

  if (isLoading || user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );
  }

  return <>{children}</>;
}
