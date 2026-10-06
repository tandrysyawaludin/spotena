import { Suspense } from 'react';
import type { Metadata } from 'next';

import GuestRoute from '@/components/GuestRoute';
import { parseAccountRole } from '@/lib/accountRole';
import { buildMetadata } from '@/lib/seo';

import LoginForm from './login-form';

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}): Promise<Metadata> {
  const { role: raw } = await searchParams;
  const role = parseAccountRole(raw);
  return buildMetadata({
    title: role === 'brand' ? 'Log in — Spotena for Brands' : 'Welcome to Spotena',
    description:
      role === 'brand'
        ? 'Sign in to your Spotena brand account to request influencer rate cards privately.'
        : 'Sign in to Spotena as an influencer to manage your profile and private rate cards.',
    canonicalPath: '/login',
    index: false,
  });
}

export default function LoginPage() {
  return (
    <Suspense>
      <GuestRoute>
        <LoginForm />
      </GuestRoute>
    </Suspense>
  );
}
