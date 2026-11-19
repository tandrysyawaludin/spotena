import type { Metadata } from 'next';

import JsonLd from '@/components/JsonLd';
import { breadcrumbListLD, buildMetadata, SITE_URL } from '@/lib/seo';

import HowMuchToChargeView from './how-much-to-charge-view';

export const metadata: Metadata = buildMetadata({
  title: 'How Much to Charge for a TikTok, Reel, or YouTube Live Mention',
  description:
    'What to charge for a TikTok video, an Instagram Reel, or a YouTube live mention: benchmark price ranges, what moves your rate up or down, and how to quote a live mention without undercharging.',
  canonicalPath: '/how-much-to-charge',
  ogType: 'article',
  image: `${SITE_URL}/how-much-to-charge/opengraph-image`,
});

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'How much should a creator with 50,000 followers charge for a TikTok video?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'A typical range is $150–$500 for a TikTok video at around 50,000 followers with solid engagement. Creators in a narrow, high-spending niche or with engagement above 6% often charge above that; broad, low-engagement accounts charge below it. Raise the price when the brand asks for usage rights, exclusivity, or a rush deadline.',
      },
    },
    {
      '@type': 'Question',
      name: 'Why does a YouTube live mention cost less than a dedicated video?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'A live mention is ephemeral: it happens once, inside a stream, and most viewers never replay it. A dedicated video keeps working for months in search and recommendations, so it commands $500–$2,000 at the same audience size while a live mention typically runs $100–$300. Price the mention for the moment, not for the shelf life it does not have.',
      },
    },
    {
      '@type': 'Question',
      name: 'Should I charge per mention or per stream for a live mention?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Charge per mention, and say how many mentions the price covers. One 60-second mention is the unit; a second mention, a pinned comment, or a link in the description are separate line items. Bundling them into one vague "live mention" price is how creators end up doing three mentions for the price of one.',
      },
    },
    {
      '@type': 'Question',
      name: 'What raises my rate the most?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Engagement rate and niche beat follower count. A 20,000-follower creator with 8% engagement in a niche brands pay to reach (finance, B2B software, premium skincare) can out-charge a 100,000-follower generalist. After that, usage rights — letting the brand run your content as ads — and exclusivity add the most on top of the base fee.',
      },
    },
  ],
};

export default function HowMuchToChargePage() {
  return (
    <>
      <JsonLd
        data={[
          faqJsonLd,
          breadcrumbListLD([
            { name: 'Home', path: '/' },
            { name: 'How Much to Charge', path: '/how-much-to-charge' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: 'How Much to Charge for a TikTok, Reel, or YouTube Live Mention',
            url: `${SITE_URL}/how-much-to-charge`,
            description:
              'What to charge for a TikTok video, an Instagram Reel, or a YouTube live mention: benchmark price ranges, what moves your rate up or down, and how to quote a live mention without undercharging.',
            inLanguage: 'en',
          },
        ]}
      />
      <HowMuchToChargeView />
    </>
  );
}
