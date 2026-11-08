import type { Metadata } from 'next';

import JsonLd from '@/components/JsonLd';
import { buildMetadata, SITE_URL } from '@/lib/seo';

import HomeView from './home-view';

const HOME_FAQ = [
  {
    q: 'What is Spotena?',
    a: 'Spotena is a free site for influencers. You keep a public channel page, share a private rate card with verified brands, and run moderated chat beside a YouTube live stream.',
  },
  {
    q: 'How do private rate cards work?',
    a: 'You publish your packages and prices. A verified brand sends a request. You approve it before any price is shared, so negotiations stay off public DMs.',
  },
  {
    q: 'How does the YouTube live chat work?',
    a: 'Start your broadcast on YouTube, paste the video link into Spotena, and share your spotena.com/username page. Viewers watch the video with scam-blocked chat on the same page.',
  },
  {
    q: 'How are prices and contracts protected?',
    a: 'Your prices stay off the public channel page. A brand can open the rate card only after you approve their request, and the site is served over HTTPS. A signed contract shows a SHA-256 fingerprint so you can check that the document still matches what was signed.',
  },
];

export const metadata: Metadata = buildMetadata({
  title: 'Spotena — Private rate cards and moderated YouTube live chat',
  titleAsIs: true,
  description:
    'Claim your name, publish a private rate card in 2 minutes, and share one link — brands request access, you approve. Free, with moderated YouTube live chat.',
  canonicalPath: '/',
});

export default function HomePage() {
  return (
    <>
      <HomeView />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          '@id': `${SITE_URL}/#faq`,
          mainEntity: HOME_FAQ.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: item.a },
          })),
        }}
      />
    </>
  );
}
