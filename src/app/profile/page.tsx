import type { Metadata } from 'next';

import ProtectedRoute from '@/components/ProtectedRoute';
import { buildMetadata } from '@/lib/seo';

import ProfileView from './profile-view';

export const metadata: Metadata = buildMetadata({
  title: 'Your profile',
  description: 'Manage your Spotena profile.',
  canonicalPath: '/profile',
  index: false,
});

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileView />
    </ProtectedRoute>
  );
}
