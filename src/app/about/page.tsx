import type { Metadata } from 'next';

import JsonLd from '@/components/JsonLd';
import { breadcrumbListLD, buildMetadata, SITE_URL } from '@/lib/seo';

import AboutView from './about-view';

const DESCRIPTION =
  'Spotena is a free channel page for influencers: private rate cards for verified brands, and scam-blocked chat next to YouTube live.';

export const metadata: Metadata = buildMetadata({
  title: 'About',
  description: DESCRIPTION,
  canonicalPath: '/about',
});

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbListLD([
            { name: 'Home', path: '/' },
            { name: 'About', path: '/about' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'AboutPage',
            '@id': `${SITE_URL}/about#about`,
            url: `${SITE_URL}/about`,
            name: 'About Spotena',
            description: DESCRIPTION,
            isPartOf: { '@type': 'WebSite', url: SITE_URL },
          },
        ]}
      />
      <AboutView />
    </>
  );
}
