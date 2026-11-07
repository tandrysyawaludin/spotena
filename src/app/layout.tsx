import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import { Inter } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';

import ErrorBoundary from '@/components/ErrorBoundary';
import Footer from '@/components/Footer';
import JsonLd from '@/components/JsonLd';
import Navbar from '@/components/Navbar';
import Providers from '@/components/providers';
import SignupCompletedTracker from '@/components/SignupCompletedTracker';
import { BRAND, DEFAULT_OG_IMAGE, DEFAULT_OG_IMAGE_ALT, SITE_URL } from '@/lib/seo';

import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

const TITLE = 'Spotena — Private rate cards and moderated YouTube live chat';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description:
    'Influencers share private rate cards with verified brands, and host scam-blocked chat next to YouTube live streams. Free.',
  keywords: [
    'influencer rate card',
    'private influencer pricing',
    'brand influencer collaboration',
    'YouTube live chat moderation',
    'scam block live chat',
    'rate card for brands',
  ],
  authors: [{ name: BRAND }],
  applicationName: BRAND,
  referrer: 'strict-origin-when-cross-origin',
  formatDetection: { telephone: false },
  manifest: '/site.webmanifest',
  icons: {
    icon: [
      { url: '/favicon-32.png', type: 'image/png', sizes: '32x32' },
      { url: '/spotena-icon-192.png', type: 'image/png', sizes: '192x192' },
    ],
    apple: [{ url: '/spotena-icon-180.png', sizes: '180x180' }],
  },
  appleWebApp: { capable: true, title: BRAND, statusBarStyle: 'default' },
  robots: {
    index: true,
    follow: true,
    'max-image-preview': 'large',
    'max-snippet': -1,
    'max-video-preview': -1,
  },
  // All three locales are served from the same URL; the alternates advertise
  // that rather than claiming per-locale paths that do not exist.
  alternates: {
    canonical: '/',
    languages: {
      en: '/',
      id: '/',
      ja: '/',
      'x-default': '/',
    },
  },
  openGraph: {
    type: 'website',
    siteName: BRAND,
    url: SITE_URL,
    title: TITLE,
    description:
      'Private rate cards for verified brands, and scam-blocked chat next to a YouTube live stream.',
    locale: 'en_US',
    alternateLocale: ['id_ID', 'ja_JP'],
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        secureUrl: DEFAULT_OG_IMAGE,
        type: 'image/png',
        width: 1200,
        height: 630,
        alt: DEFAULT_OG_IMAGE_ALT,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description:
      'Private rate cards for verified brands, and scam-blocked chat next to a YouTube live stream.',
    images: [{ url: DEFAULT_OG_IMAGE, alt: DEFAULT_OG_IMAGE_ALT }],
  },
  other: {
    'msapplication-TileColor': '#b45309',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  colorScheme: 'light',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#b45309' },
    { media: '(prefers-color-scheme: dark)', color: '#78350f' },
  ],
};

const siteJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#org`,
      name: BRAND,
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/spotena-icon-512.png`,
      description:
        'Public channel pages for influencers, private rate cards for verified brands, and moderated chat beside YouTube live streams.',
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: BRAND,
      publisher: { '@id': `${SITE_URL}/#org` },
      inLanguage: ['en', 'id', 'ja'],
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${SITE_URL}/#app`,
      name: BRAND,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      description:
        'Private rate cards for influencer and brand collaborations, plus moderated YouTube live chat.',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <link rel="dns-prefetch" href="https://www.youtube.com" />
        <link rel="dns-prefetch" href="https://i.ytimg.com" />
        <link rel="dns-prefetch" href="https://accounts.google.com" />
        <link rel="sitemap" type="application/xml" href="/sitemap.xml" />
      </head>
      <body className="min-h-screen bg-gray-50 flex flex-col">
        <Providers>
          <Navbar />
          <main className="flex-1">
            <ErrorBoundary>{children}</ErrorBoundary>
          </main>
          <Footer />
          {/* Fires `signup_completed` once when /auth/callback marks a new
              account (?new_account=1). Suspense is required: the tracker
              reads search params, and the rest of the page must prerender. */}
          <Suspense fallback={null}>
            <SignupCompletedTracker />
          </Suspense>
        </Providers>
        <JsonLd data={siteJsonLd} />
        <Analytics />
      </body>
    </html>
  );
}
