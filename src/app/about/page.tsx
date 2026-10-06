import type { Metadata } from 'next';

import { buildMetadata } from '@/lib/seo';

import AboutView from './about-view';

export const metadata: Metadata = buildMetadata({
  title: 'About Spotena',
  description:
    'Spotena is a free channel page for influencers: private rate cards for verified brands, and scam-blocked chat next to YouTube live.',
  canonicalPath: '/about',
});

export default function AboutPage() {
  return <AboutView />;
}
