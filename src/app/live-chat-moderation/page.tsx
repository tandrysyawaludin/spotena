import type { Metadata } from 'next';

import JsonLd from '@/components/JsonLd';
import { breadcrumbListLD, buildMetadata, SITE_URL } from '@/lib/seo';

import LiveChatModerationView from './live-chat-moderation-view';

export const metadata: Metadata = buildMetadata({
  title: 'YouTube Live Chat Moderation: Stop Scam Links Before Viewers Click',
  description:
    'Fake giveaway links, impersonator mods, and "you won" bots flood live chat the moment a stream gets viewers. Here is how pattern-based moderation catches them — and how your own viewers help block them.',
  canonicalPath: '/live-chat-moderation',
  ogType: 'article',
  image: `${SITE_URL}/live-chat-moderation/opengraph-image`,
});

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Does Spotena replace YouTube’s own chat moderation?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No — it layers on top of it. YouTube still filters spam and holds messages for review on its side. Spotena adds pattern-based blocking for the scam links YouTube misses: the fake giveaway domains, impersonator accounts, and "you won" messages that are reworded slightly every time to dodge word filters.',
      },
    },
    {
      '@type': 'Question',
      name: 'Who can add a block pattern — only the streamer?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Any signed-in viewer can contribute a pattern, not just the streamer or mods. When a scam link appears mid-stream, the first viewer who spots it can block the pattern for everyone — the streamer does not have to see it first, and the chat does not have to wait for a mod to wake up.',
      },
    },
    {
      '@type': 'Question',
      name: 'What counts as a "pattern" — is it just a banned word?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'A pattern is a shape of a message, not one exact word. Scammers reword the same link a dozen ways — different domains, extra characters, leetspeak — so matching is pattern-tolerant: variations of a blocked scam still get caught instead of slipping through because one letter changed.',
      },
    },
    {
      '@type': 'Question',
      name: 'What happens to a blocked message — can it be appealed?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'A blocked message never reaches the chat, so nobody can click the link in it. Patterns are contributed by the community watching that stream, and the streamer can review what was blocked — a pattern that was added by mistake can be removed and the messages it caught stop being blocked.',
      },
    },
  ],
};

export default function LiveChatModerationPage() {
  return (
    <>
      <JsonLd
        data={[
          faqJsonLd,
          breadcrumbListLD([
            { name: 'Home', path: '/' },
            { name: 'Live Chat Moderation', path: '/live-chat-moderation' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: 'YouTube Live Chat Moderation: Stop Scam Links Before Viewers Click',
            url: `${SITE_URL}/live-chat-moderation`,
            description:
              'Fake giveaway links, impersonator mods, and "you won" bots flood live chat the moment a stream gets viewers. Here is how pattern-based moderation catches them — and how your own viewers help block them.',
            inLanguage: 'en',
          },
        ]}
      />
      <LiveChatModerationView />
    </>
  );
}
