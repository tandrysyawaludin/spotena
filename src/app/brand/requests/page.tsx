import type { Metadata } from 'next';

import { BrandRoute } from '@/components/RoleRoute';
import { buildMetadata } from '@/lib/seo';

import RequestsView from './requests-view';

export const metadata: Metadata = buildMetadata({
  title: 'Rate Card Requests — Spotena',
  canonicalPath: '/brand/requests',
  index: false,
});

export default function BrandRequestsPage() {
  return (
    <BrandRoute>
      <RequestsView />
    </BrandRoute>
  );
}
