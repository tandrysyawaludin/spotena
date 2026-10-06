import { Suspense } from 'react';
import type { Metadata } from 'next';

import GuestRoute from '@/components/GuestRoute';
import { parseAccountRole } from '@/lib/accountRole';
import { buildMetadata } from '@/lib/seo';

import RegisterForm from './register-form';

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}): Promise<Metadata> {
  const { role: raw } = await searchParams;
  const role = parseAccountRole(raw);
  return buildMetadata({
    title: 'Create your Spotena account',
    description:
      role === 'brand'
        ? 'Register as a brand to request influencer rate cards privately.'
        : 'Register as an influencer to manage your profile and private rate cards.',
    canonicalPath: '/register',
    index: false,
  });
}

export default function RegisterPage() {
  return (
    <Suspense>
      <GuestRoute>
        <RegisterForm />
      </GuestRoute>
    </Suspense>
  );
}
