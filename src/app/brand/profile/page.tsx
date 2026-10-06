import type { Metadata } from 'next';

import { BrandRoute } from '@/components/RoleRoute';
import { buildMetadata } from '@/lib/seo';

import BrandProfileView from './profile-view';

export const metadata: Metadata = buildMetadata({
  title: 'Brand Profile — Spotena',
  canonicalPath: '/brand/profile',
  index: false,
});

export default function BrandProfilePage() {
  return (
    <BrandRoute>
      <BrandProfileView />
    </BrandRoute>
  );
}
