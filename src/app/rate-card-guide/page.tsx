import type { Metadata } from 'next';

import JsonLd from '@/components/JsonLd';
import { breadcrumbListLD, buildMetadata, SITE_URL } from '@/lib/seo';

import RateCardGuideView from './rate-card-guide-view';

export const metadata: Metadata = buildMetadata({
  title: 'Creator Rate Card Guide: What to Include and How to Price Each Format',
  description:
    'How to make a rate card that wins brand deals: what to include, how to price a Reel, TikTok, Story set or YouTube video, and the usage-rights terms creators forget.',
  canonicalPath: '/rate-card-guide',
  ogType: 'article',
  image: `${SITE_URL}/rate-card-guide/opengraph-image`,
});

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'How much should I charge for my first sponsored post?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Start from your reach, not your follower count alone: a common starting point is $10–$25 per 1,000 followers for a feed post, more for video and more again for YouTube, adjusted up for high engagement and a niche audience. Put that number on your rate card, then raise it every time a brand accepts without negotiating — that is the market telling you the price was too low.',
      },
    },
    {
      '@type': 'Question',
      name: 'Should my rate card be public?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Most creators should not publish their prices. Public prices get anchored low and invite bargain-hunting. Keep the numbers private and share them only with a brand you have checked — that is exactly what Spotena does: your rate card stays hidden until you approve a verified brand.',
      },
    },
    {
      '@type': 'Question',
      name: 'What are usage rights and why do they matter?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Usage rights say how long a brand may reuse your content — in their ads, on their website, in a store. Thirty days of reuse is a common inclusion; every extra month should cost more, typically 10–20% of the post fee per month. Creators lose the most money here by leaving it out: a brand can otherwise run your face in ads for a year at the price of one post.',
      },
    },
    {
      '@type': 'Question',
      name: 'How often should I update my rate card?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Revisit it whenever your audience grows by about 25%, after a post goes viral, or every three months — whichever comes first. Raise the price when brands accept without negotiating, when you add a new format, or when a brand asks for usage rights or exclusivity. A rate card that never changes is a rate card that is too cheap.',
      },
    },
  ],
};

export default function RateCardGuidePage() {
  return (
    <>
      <JsonLd
        data={[
          faqJsonLd,
          breadcrumbListLD([
            { name: 'Home', path: '/' },
            { name: 'Rate Card Guide', path: '/rate-card-guide' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: 'Creator Rate Card Guide: What to Include and How to Price Each Format',
            url: `${SITE_URL}/rate-card-guide`,
            description:
              'How to make a rate card that wins brand deals: what to include, how to price a Reel, TikTok, Story set or YouTube video, and the usage-rights terms creators forget.',
            inLanguage: 'en',
          },
        ]}
      />
      <RateCardGuideView />
    </>
  );
}
