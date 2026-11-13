import { ImageResponse } from 'next/og';
import { eq, sql } from 'drizzle-orm';

import { db } from '@/db';
import { users } from '@/db/schema';
import { env } from '@/lib/env';

/**
 * Per-channel share card: the OG image for /<username>, showing the
 * creator's name — so a shared link unfurls as "@name · Spotena" instead
 * of the generic brand card.
 *
 * Uses the `opengraph-image` file convention (see
 * node_modules/next/dist/docs/.../file-conventions/01-metadata/opengraph-image.md):
 * the default export receives the route params as a promise and returns
 * an ImageResponse. Node runtime because the render reads the profile
 * from Postgres; the query makes the route dynamic, so a renamed bio or
 * username shows up on the next share without a rebuild.
 *
 * Satori renders this JSX, not a browser: no emoji, no webfonts (the
 * bundled fallback font is used), no external images — the avatar is a
 * plain initial circle, which also keeps the render independent of the
 * creator's avatar host being reachable.
 */

export const runtime = 'nodejs';

export const alt = 'Spotena channel page';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const MAX_BIO_LENGTH = 110;

export default async function Image({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;

  const [user] = await db
    .select({ username: users.username, bio: users.bio })
    .from(users)
    .where(eq(sql`lower(${users.username})`, username.toLowerCase()))
    .limit(1);

  // Unknown usernames still get a valid card (crawlers request the image
  // for any /<username> URL); the name from the URL is shown, the bio
  // falls back to the brand line.
  const displayName = user ? `@${user.username}` : `@${username}`;
  const bio = user?.bio.trim() || '';
  const tagline =
    bio.length > MAX_BIO_LENGTH ? `${bio.slice(0, MAX_BIO_LENGTH - 1)}…` : bio || 'Private rate card on Spotena';
  const initial = displayName.replace(/^@/, '').charAt(0).toUpperCase() || 'S';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          background: 'linear-gradient(135deg, #4c1d95 0%, #7c3aed 55%, #8b5cf6 100%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
          <div
            style={{
              width: 128,
              height: 128,
              borderRadius: 64,
              background: 'rgba(255,255,255,0.18)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 64,
              fontWeight: 700,
            }}
          >
            {initial}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1, letterSpacing: -2 }}>{displayName}</div>
            <div style={{ fontSize: 32, lineHeight: 1.3, color: '#ede9fe', maxWidth: 780 }}>{tagline}</div>
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '2px solid rgba(255,255,255,0.25)',
            paddingTop: 28,
          }}
        >
          <div style={{ fontSize: 30, fontWeight: 700 }}>{`${env.canonicalUrl.replace(/^https?:\/\//, '')}/${username}`}</div>
          <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 1 }}>Spotena</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
