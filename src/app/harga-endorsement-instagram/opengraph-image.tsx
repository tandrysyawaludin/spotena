import { ImageResponse } from 'next/og';

/**
 * Share card for /harga-endorsement-instagram — so a shared link unfurls as
 * the guide itself instead of the generic brand card.
 *
 * Static (no DB): uses the `opengraph-image` file convention (see
 * node_modules/next/dist/docs/.../file-conventions/01-metadata/opengraph-image.md).
 * Satori renders this JSX, not a browser: no emoji, no webfonts, no
 * external images. The page metadata points at this route explicitly
 * (same pattern as the other guides).
 */

export const alt =
  'Harga Endorsement Instagram 2026 — tarif per jumlah followers — Spotena';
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
            HARGA ENDORSEMENT INSTAGRAM 2026
          </div>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>
            Harga Endorsement Instagram
          </div>
          <div style={{ fontSize: 32, lineHeight: 1.35, color: '#ede9fe', maxWidth: 900 }}>
            Feed · Story · Reel — tarif per jumlah followers, dalam rupiah.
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
          <div style={{ fontSize: 30, fontWeight: 700 }}>spotena.com/harga-endorsement-instagram</div>
          <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 1 }}>Spotena</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
