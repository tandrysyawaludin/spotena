import type { Metadata } from 'next';

import { buildMetadata } from '@/lib/seo';
import { listLiveStreams } from '@/server/live/streams';

import LiveBrowseView from './live-browse-view';

export const metadata: Metadata = buildMetadata({
  title: 'Live channels',
  description:
    'Discover YouTube live streams running on Spotena moderated chat. Free for streamers and viewers, AI plus community scam blocking built in.',
  canonicalPath: '/live',
});

export default async function LiveBrowsePage() {
  let streams: Awaited<ReturnType<typeof listLiveStreams>> = [];
  let loadFailed = false;
  try {
    streams = await listLiveStreams();
  } catch (error) {
    console.error('[live] could not list streams', error);
    loadFailed = true;
  }
  return <LiveBrowseView initialStreams={streams} initialLoadFailed={loadFailed} />;
}
