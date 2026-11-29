import { ImageResponse } from 'next/og';

import { DEMO_PROFILE } from '@/lib/demoChannel';

/**
 * Share card for /demo — so a shared link to the example channel unfurls
 * as Aisha's page instead of the generic brand card. The demo is linked
 * from the homepage hero and the /live empty state, and it is the page
 * outreach DMs point at, so its unfurl is the first impression for most
 * visitors who arrive via a shared link.
 *
 * Static (no DB): uses the `opengraph-image` file convention (see
 * node_modules/next/dist/docs/.../file-conventions/01-metadata/opengraph-image.md).
 * Satori renders this JSX, not a browser: no emoji, no webfonts, no
 * external images. The page metadata points at this route explicitly
 * (same pattern as the per-channel card in [username]/opengraph-image.tsx
 * and the guide cards).
 */

export const alt = 'Example Creator Channel — Aisha Rahma on Spotena';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 2, color: '#ddd6fe' }}>
            EXAMPLE CHANNEL
          </div>
          <div style={{ fontSize: 72, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>
            {`@${DEMO_PROFILE.username}`}
          </div>
          <div style={{ fontSize: 32, lineHeight: 1.35, color: '#ede9fe', maxWidth: 900 }}>
            {`${DEMO_PROFILE.displayName} — lifestyle & beauty, Jakarta. See a real rate card, and what brands see before you approve them.`}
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
          <div style={{ fontSize: 30, fontWeight: 700 }}>spotena.com/demo</div>
          <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 1 }}>Spotena</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
