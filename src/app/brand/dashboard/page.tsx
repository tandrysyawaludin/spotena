import type { Metadata } from 'next';

import { BrandRoute } from '@/components/RoleRoute';
import { buildMetadata } from '@/lib/seo';

import DashboardView from './dashboard-view';

export const metadata: Metadata = buildMetadata({
  title: 'Brand Dashboard — Spotena',
  canonicalPath: '/brand/dashboard',
  index: false,
});

export default function BrandDashboardPage() {
  return (
    <BrandRoute>
      <DashboardView />
    </BrandRoute>
  );
}
