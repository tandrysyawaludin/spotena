import type { Metadata } from 'next';

import JsonLd from '@/components/JsonLd';
import { breadcrumbListLD, buildMetadata, SITE_URL } from '@/lib/seo';

import RateCardTemplateView from './rate-card-template-view';

export const metadata: Metadata = buildMetadata({
  title: 'Free Influencer Rate Card Template',
  description:
    'Copy-paste influencer rate card template for Instagram, TikTok and YouTube — example prices, usage rights, and a free private page on Spotena.',
  canonicalPath: '/rate-card-template',
  ogType: 'article',
  image: `${SITE_URL}/rate-card-template/opengraph-image`,
});

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'What is a rate card?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'A rate card is a one-page list of what a creator charges for each kind of sponsored content — a Reel, a Story set, a TikTok, a dedicated video — plus the terms: usage rights, exclusivity, payment, and turnaround. Brands use it to compare creators and to budget a campaign.',
      },
    },
    {
      '@type': 'Question',
      name: 'Should I publish my prices publicly?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Most creators should not. Public prices get anchored low and invite bargain-hunting. Keep the numbers private and share them only with a brand you have checked — that is exactly what Spotena does: your rate card stays hidden until you approve a verified brand.',
      },
    },
    {
      '@type': 'Question',
      name: 'How do I price a sponsored post?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Start from your reach and engagement, not your follower count alone. A common starting point is $10–$25 per 1,000 followers for a feed post, more for video, and more again for YouTube. Then add for usage rights, exclusivity, and rush work — and raise the rate every time a brand accepts without negotiating.',
      },
    },
    {
      '@type': 'Question',
      name: 'What should I include besides prices?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Usage rights and exclusivity are where creators lose the most money, so spell them out: 30 days of reuse included, extra months at a percentage, and what exclusivity costs. Add payment terms (50% upfront is standard), turnaround, and how many revisions are included.',
      },
    },
  ],
};

export default function RateCardTemplatePage() {
  return (
    <>
      <JsonLd
        data={[
          faqJsonLd,
          breadcrumbListLD([
            { name: 'Home', path: '/' },
            { name: 'Rate Card Template', path: '/rate-card-template' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: 'Free Influencer Rate Card Template',
            url: `${SITE_URL}/rate-card-template`,
            description:
              'Copy-paste influencer rate card template for Instagram, TikTok and YouTube — example prices, usage rights, and a free private page on Spotena.',
            inLanguage: 'en',
          },
        ]}
      />
      <RateCardTemplateView />
    </>
  );
}
