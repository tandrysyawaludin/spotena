import type { Metadata } from 'next';

import { buildMetadata } from '@/lib/seo';
import { listLiveStreams } from '@/server/live/streams';

import LiveBrowseView from './live-browse-view';

export const metadata: Metadata = buildMetadata({
  title: 'Live channels — Spotena',
  titleAsIs: true,
  description:
    'Discover YouTube live streams running on Spotena moderated chat. Free for streamers and viewers, AI plus community scam blocking built in.',
  canonicalPath: '/live',
});

export default async function LiveBrowsePage() {
  let streams: Awaited<ReturnType<typeof listLiveStreams>> = [];
  try {
    streams = await listLiveStreams();
  } catch (error) {
    console.error('[live] could not list streams', error);
  }
  return <LiveBrowseView initialStreams={streams} />;
}
