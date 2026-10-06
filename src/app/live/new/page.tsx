import type { Metadata } from 'next';

import { InfluencerRoute } from '@/components/RoleRoute';
import { buildMetadata } from '@/lib/seo';

import LiveCreateView from './live-create-view';

export const metadata: Metadata = buildMetadata({
  title: 'Go Live',
  description: 'Embed your YouTube live stream and host a healthier chat next to it.',
  canonicalPath: '/live/new',
  index: false,
});

export default function LiveCreatePage() {
  return (
    <InfluencerRoute>
      <LiveCreateView />
    </InfluencerRoute>
  );
}
