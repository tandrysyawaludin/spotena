import type { Metadata } from 'next';

import JsonLd from '@/components/JsonLd';
import { breadcrumbListLD, buildMetadata, SITE_URL } from '@/lib/seo';

import RateCalculatorView from './rate-calculator-view';

export const metadata: Metadata = buildMetadata({
  title: 'Influencer Rate Calculator',
  description:
    'Free influencer rate calculator — enter followers, platform and engagement to get a suggested price range for Reels, TikToks and YouTube videos.',
  canonicalPath: '/rate-calculator',
  ogType: 'article',
  image: `${SITE_URL}/rate-calculator/opengraph-image`,
});

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'How is my rate calculated?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Each format has a base rate per 1,000 followers — for example $3–$8 per 1,000 for an Instagram Reel — which is multiplied by your follower count and then adjusted for engagement: below 1% engagement pays less, above 6% pays more. The result is a range, not a single number, because niche, audience quality, and the brand all move the real price.',
      },
    },
    {
      '@type': 'Question',
      name: 'Why does engagement change the price?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Brands pay for attention, not headcount. A creator with 20,000 followers and 8% engagement usually drives more clicks and sales than one with 100,000 followers and 0.5% engagement, so the calculator pays a premium for high engagement and discounts low engagement.',
      },
    },
    {
      '@type': 'Question',
      name: 'Should I charge the low end or the high end?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Start near the middle and move up when a brand accepts without negotiating. Charge the high end when the brief adds usage rights beyond 30 days, exclusivity, a rush deadline, or a niche audience the brand cannot reach elsewhere. Charge the low end only for a first test with a brand you want a long-term relationship with.',
      },
    },
    {
      '@type': 'Question',
      name: 'Do usage rights and exclusivity cost extra?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes, and they are the most common place creators undercharge. The ranges on this page are for one post with 30 days of reuse included. Extra months of usage, whitelisting, and exclusivity are usually charged on top — commonly +25–50% for exclusivity and a percentage per extra month of usage.',
      },
    },
  ],
};

export default function RateCalculatorPage() {
  return (
    <>
      <JsonLd
        data={[
          faqJsonLd,
          breadcrumbListLD([
            { name: 'Home', path: '/' },
            { name: 'Rate Calculator', path: '/rate-calculator' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: 'Influencer Rate Calculator',
            url: `${SITE_URL}/rate-calculator`,
            description:
              'Free influencer rate calculator — enter followers, platform and engagement to get a suggested price range for Reels, TikToks and YouTube videos.',
            inLanguage: 'en',
          },
        ]}
      />
      <RateCalculatorView />
    </>
  );
}
