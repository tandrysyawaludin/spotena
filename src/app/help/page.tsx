import type { Metadata } from 'next';

import { buildMetadata } from '@/lib/seo';

import HelpView from './help-view';

export const metadata: Metadata = buildMetadata({
  title: 'Help Center',
  description:
    'Step-by-step guides for Spotena accounts, rate cards, brand requests, contracts, delivery, YouTube live, and chat moderation.',
  canonicalPath: '/help',
});

export default function HelpPage() {
  return <HelpView />;
}
