import type { Metadata } from 'next';

import { InfluencerRoute } from '@/components/RoleRoute';
import { buildMetadata } from '@/lib/seo';

import RateCardsView from './rate-cards-view';

export const metadata: Metadata = buildMetadata({
  title: 'Rate Cards — Spotena',
  description: 'Create and manage private influencer rate cards on Spotena.',
  canonicalPath: '/rate-cards',
  index: false,
});

export default function RateCardsPage() {
  return (
    <InfluencerRoute>
      <RateCardsView />
    </InfluencerRoute>
  );
}
