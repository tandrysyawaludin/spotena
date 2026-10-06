import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';

import JsonLd from '@/components/JsonLd';
import { buildChannelMetadata } from '@/server/og/channel';
import { isReservedUsername, RESERVED_REDIRECTS } from '@/server/users/reserved-paths';

import ChannelView from './channel-view';

const loadChannelOg = cache(buildChannelMetadata);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  if (isReservedUsername(username)) {
    return { title: 'Spotena' };
  }
  const { metadata } = await loadChannelOg(username);
  return metadata;
}

export default async function ChannelPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const reserved = RESERVED_REDIRECTS[username.toLowerCase()];
  if (reserved) redirect(reserved);
  if (isReservedUsername(username)) notFound();

  const { jsonLd, profile, stream } = await loadChannelOg(username);
  if (!profile) notFound();

  return (
    <>
      {Object.keys(jsonLd).length > 0 ? <JsonLd data={jsonLd} /> : null}
      <ChannelView username={profile.username} initialProfile={profile} initialStream={stream} />
    </>
  );
}
