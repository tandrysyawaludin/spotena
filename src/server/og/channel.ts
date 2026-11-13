import 'server-only';

import type { Metadata } from 'next';
import { and, eq, sql } from 'drizzle-orm';

import { db } from '@/db';
import { liveStreams, users } from '@/db/schema';
import { env } from '@/lib/env';
import { findLiveStreamByUsername } from '@/server/live/streams';
import { toPublicUser } from '@/server/serialize';
import type { PublicUser, Stream } from '@/types';

/**
 * Channel metadata and JSON-LD for /<username>.
 *
 * This replaces internal/handler/og.go, which existed only because the Vite
 * SPA could not server-render meta tags: deploy/Caddyfile sniffed social
 * crawler user-agents and rewrote /<username> to a separate HTML endpoint so
 * bots would see the right og:* tags. Next.js renders metadata on the server
 * for every request, so the crawler detection, the duplicate HTML template,
 * and the `Vary: User-Agent` header are all unnecessary — this builds the same
 * payload for everyone.
 *
 * Content is otherwise unchanged: a live channel gets the red-dot title,
 * og:type=video.other, the YouTube thumbnail, and BroadcastEvent JSON-LD; an
 * offline channel gets the profile card and ProfilePage JSON-LD.
 */

const DEFAULT_OG_IMAGE = `${env.canonicalUrl}/og-spotena.png`;

export interface ChannelOg {
  metadata: Metadata;
  jsonLd: Record<string, unknown>;
  /** Null when the username does not match a profile. The page should 404. */
  profile: PublicUser | null;
  stream: Stream | null;
}

export async function buildChannelMetadata(username: string): Promise<ChannelOg> {
  const canonical = `${env.canonicalUrl}/${username}`;

  const [user] = await db
    .select()
    .from(users)
    .where(eq(sql`lower(${users.username})`, username.toLowerCase()))
    .limit(1);

  // Unknown usernames must not be indexed. A soft 200 with the brand card
  // would create an infinite set of duplicate pages.
  if (!user) return fallback(canonical);

  const profile = toPublicUser(user);

  const [stream] = await db
    .select()
    .from(liveStreams)
    .where(and(eq(liveStreams.hostId, user.id), eq(liveStreams.status, 'live')))
    .limit(1);

  if (stream) {
    const title = `🔴 @${user.username} live: ${stream.title}`;
    const description =
      `@${user.username} is live now: ${stream.title}. ` +
      `Join the moderated, scam-blocked chat on Spotena.`;
    // maxresdefault is YouTube's 1280x720 thumb; their edge falls back to
    // hqdefault when a video has no maxres rendition.
    const image = stream.youtubeVideoId
      ? `https://i.ytimg.com/vi/${stream.youtubeVideoId}/maxresdefault.jpg`
      : DEFAULT_OG_IMAGE;

    const live = await findLiveStreamByUsername(user.username);
    return {
      metadata: {
        title,
        description,
        alternates: { canonical },
        robots: { index: true, follow: true },
        openGraph: {
          // video.other makes Discord and a few other clients render the
          // unfurl with a video badge.
          type: 'video.other',
          url: canonical,
          title,
          description,
          images: [image],
        },
        twitter: { card: 'summary_large_image', title, description, images: [image] },
      },
      jsonLd: broadcastEventJsonLd(user.username, stream, canonical),
      profile,
      stream: live,
    };
  }

  const title = `@${user.username} on Spotena`;
  // The author's own bio beats our generic copy for share-time relevance.
  const description =
    user.bio.trim() ||
    `@${user.username} on Spotena — private rate cards for verified brands, ` +
      `and moderated live chat when they go live on YouTube.`;
  // The per-channel share card (opengraph-image.tsx) shows the creator's
  // name; the avatar alone does not. It renders from the same profile row.
  const image = `${canonical}/opengraph-image`;

  return {
    metadata: {
      title,
      description,
      alternates: { canonical },
      robots: { index: true, follow: true },
      openGraph: { type: 'profile', url: canonical, title, description, images: [image] },
      twitter: { card: 'summary_large_image', title, description, images: [image] },
    },
    jsonLd: profilePageJsonLd(user.username, user.bio, image, canonical),
    profile,
    stream: null,
  };
}

function fallback(canonical: string): ChannelOg {
  const title = 'Spotena — Moderated live chat for YouTube creators';
  const description =
    'Free moderated live chat for YouTube live streamers. ' +
    'AI plus community-driven scam blocking.';
  return {
    metadata: {
      title,
      description,
      alternates: { canonical },
      robots: { index: false, follow: false },
      openGraph: {
        type: 'website',
        url: canonical,
        title,
        description,
        images: [DEFAULT_OG_IMAGE],
      },
      twitter: { card: 'summary_large_image', title, description, images: [DEFAULT_OG_IMAGE] },
    },
    jsonLd: {},
    profile: null,
    stream: null,
  };
}

function broadcastEventJsonLd(
  username: string,
  stream: typeof liveStreams.$inferSelect,
  canonical: string,
): Record<string, unknown> {
  const startDate = stream.startedAt.toISOString();
  return {
    '@context': 'https://schema.org',
    '@type': 'BroadcastEvent',
    name: stream.title,
    description: stream.description.trim() || `@${username} live on Spotena`,
    isLiveBroadcast: true,
    startDate,
    videoFormat: 'HD',
    url: canonical,
    publishedOn: {
      '@type': 'BroadcastService',
      name: 'YouTube',
      url: `https://www.youtube.com/watch?v=${stream.youtubeVideoId}`,
    },
    broadcastOfEvent: {
      '@type': 'Event',
      name: stream.title,
      startDate,
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode',
      location: { '@type': 'VirtualLocation', url: canonical },
    },
  };
}

function profilePageJsonLd(
  username: string,
  bio: string,
  image: string,
  canonical: string,
): Record<string, unknown> {
  const mainEntity: Record<string, unknown> = {
    '@type': 'Person',
    name: `@${username}`,
    alternateName: username,
    url: canonical,
  };
  if (bio.trim()) mainEntity.description = bio.trim();
  if (image && image !== DEFAULT_OG_IMAGE) mainEntity.image = image;

  return { '@context': 'https://schema.org', '@type': 'ProfilePage', mainEntity };
}
