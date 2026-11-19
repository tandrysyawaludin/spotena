import { ImageResponse } from 'next/og';

/**
 * Share card for /rate-card-screenshot — so a shared link unfurls as the guide
 * itself instead of the generic brand card.
 *
 * Static (no DB): uses the `opengraph-image` file convention (see
 * node_modules/next/dist/docs/.../file-conventions/01-metadata/opengraph-image.md).
 * Satori renders this JSX, not a browser: no emoji, no webfonts, no
 * external images. The page metadata points at this route explicitly
 * (same pattern as the per-channel card in [username]/opengraph-image.tsx).
 */

export const alt = "Why Your Rate Card Shouldn't Be a Screenshot — Spotena";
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
            CREATOR GUIDE
          </div>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>
            Your Rate Card Shouldn&apos;t Be a Screenshot
          </div>
          <div style={{ fontSize: 32, lineHeight: 1.35, color: '#ede9fe', maxWidth: 900 }}>
            Screenshots get forwarded, go stale, and invite lowballing — the private-page fix
            in two minutes.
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
          <div style={{ fontSize: 30, fontWeight: 700 }}>spotena.com/rate-card-screenshot</div>
          <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 1 }}>Spotena</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
