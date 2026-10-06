import type { NextConfig } from 'next';

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : undefined;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // Avatars, channel backgrounds, rate card covers, contract deliverables.
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      // Stream thumbnails used on the live browse page and in OG cards.
      { protocol: 'https', hostname: 'i.ytimg.com' },
      // Google account photos, adopted as the avatar on first OAuth sign-in.
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
      ...(supabaseHost ? [{ protocol: 'https' as const, hostname: supabaseHost }] : []),
    ],
  },

  async redirects() {
    return [
      // Paths the SPA handled with <Navigate>. They are kept as real 308s so
      // existing inbound links and crawler-held URLs do not break.
      { source: '/brand', destination: '/brand/dashboard', permanent: true },
      { source: '/video-requests', destination: '/rate-card-requests', permanent: true },
      { source: '/wallet', destination: '/', permanent: true },
      { source: '/messages/:path*', destination: '/', permanent: true },
      // Legacy role-scoped auth routes became query parameters on /login.
      { source: '/brand/login', destination: '/login?role=brand', permanent: true },
      { source: '/brand/register', destination: '/register?role=brand', permanent: true },
      { source: '/influencer/register', destination: '/register?role=influencer', permanent: true },
    ];
  },
};

export default nextConfig;
