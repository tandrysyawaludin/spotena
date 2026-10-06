import type { Metadata } from 'next';

import { InfluencerRoute } from '@/components/RoleRoute';
import { buildMetadata } from '@/lib/seo';

import RateCardRequestsView from './rate-card-requests-view';

export const metadata: Metadata = buildMetadata({
  title: 'Incoming Requests — Spotena',
  description: 'Review and approve incoming brand requests for your private rate cards on Spotena.',
  canonicalPath: '/rate-card-requests',
  index: false,
});

export default function RateCardRequestsPage() {
  return (
    <InfluencerRoute>
      <RateCardRequestsView />
    </InfluencerRoute>
  );
}
