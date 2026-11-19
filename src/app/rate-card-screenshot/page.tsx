import type { Metadata } from 'next';

import JsonLd from '@/components/JsonLd';
import { breadcrumbListLD, buildMetadata, SITE_URL } from '@/lib/seo';

import RateCardScreenshotView from './rate-card-screenshot-view';

export const metadata: Metadata = buildMetadata({
  title: "Why Your Rate Card Shouldn't Be a Screenshot",
  description:
    'A screenshot rate card gets forwarded, goes stale, and tells brands you are easy to lowball. Here is what goes wrong — and how a private rate card page fixes it in two minutes.',
  canonicalPath: '/rate-card-screenshot',
  ogType: 'article',
  image: `${SITE_URL}/rate-card-screenshot/opengraph-image`,
});

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Is sending my rate card as a screenshot really that risky?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes, because you lose control the moment you send it. A screenshot can be forwarded to other brands, posted in a group chat, or kept for months after you raised your prices. A private rate card page shows your prices only to brands you approve, and you can update the numbers in one place.',
      },
    },
    {
      '@type': 'Question',
      name: 'What if a brand insists on seeing my prices before sending a brief?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Ask for the campaign brief first — platform, format, timeline, and budget range. A brand that will not share even that much is usually shopping for the cheapest creator, not the right one. Your rate card page lets them request access with a brief, and you approve before any price is shown.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can I still use the rate card design I already made?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. Your packages, prices, terms, and notes transfer as-is — the design is the least important part. What changes is the delivery: a live page you can update instead of an image frozen in time.',
      },
    },
    {
      '@type': 'Question',
      name: 'Does a private rate card page cost anything?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'On Spotena it is free: claim your name, fill in your rates once, and share one link. Brands request access, you approve who sees the numbers, and you can update the card any time without resending anything.',
      },
    },
  ],
};

export default function RateCardScreenshotPage() {
  return (
    <>
      <JsonLd
        data={[
          faqJsonLd,
          breadcrumbListLD([
            { name: 'Home', path: '/' },
            { name: 'Rate Card Screenshot', path: '/rate-card-screenshot' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: "Why Your Rate Card Shouldn't Be a Screenshot",
            url: `${SITE_URL}/rate-card-screenshot`,
            description:
              'A screenshot rate card gets forwarded, goes stale, and tells brands you are easy to lowball. Here is what goes wrong — and how a private rate card page fixes it in two minutes.',
            inLanguage: 'en',
          },
        ]}
      />
      <RateCardScreenshotView />
    </>
  );
}
