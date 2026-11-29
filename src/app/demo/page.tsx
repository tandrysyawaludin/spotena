import type { Metadata } from 'next';

import JsonLd from '@/components/JsonLd';
import { breadcrumbListLD, buildMetadata, SITE_URL } from '@/lib/seo';
import { DEMO_PROFILE } from '@/lib/demoChannel';

import DemoChannelView from './demo-channel-view';

export const metadata: Metadata = buildMetadata({
  title: 'Example Creator Channel — See a Rate Card on Spotena',
  description:
    'An example Spotena channel: a public creator page with a private rate card. See what brands see — and what stays hidden until the creator approves them.',
  canonicalPath: '/demo',
  ogType: 'profile',
  image: `${SITE_URL}/demo/opengraph-image`,
});

export default function DemoPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbListLD([
            { name: 'Home', path: '/' },
            { name: 'Example Channel', path: '/demo' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'ProfilePage',
            mainEntity: {
              '@type': 'Person',
              name: `@${DEMO_PROFILE.username}`,
              alternateName: DEMO_PROFILE.username,
              description: DEMO_PROFILE.bio,
              url: `${SITE_URL}/demo`,
            },
          },
        ]}
      />
      <DemoChannelView />
    </>
  );
}
