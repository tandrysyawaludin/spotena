import Link from 'next/link';
import type { Metadata } from 'next';

import { buildMetadata } from '@/lib/seo';

export const metadata: Metadata = buildMetadata({
  title: 'Page not found',
  description: 'The page you requested does not exist on Spotena.',
  index: false,
});

// A mistyped channel URL lands here. Instead of a dead end, point at the
// pages a visitor most likely wanted — claiming a name, or the free
// rate-card tools — with descriptive anchors.
const RECOVERY_LINKS: [string, string][] = [
  ['/register?role=influencer', 'Claim your name and publish a private rate card'],
  ['/rate-card-template', 'Free creator rate card template'],
  ['/rate-calculator', 'Creator rate calculator'],
  ['/rate-card-guide', 'Creator rate card guide'],
  ['/live', 'Browse live channels'],
];

export default function NotFound() {
  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <h1 className="text-2xl font-bold text-gray-900">Page not found</h1>
      <p className="mt-2 text-gray-600">
        We could not find that page. It may have been a mistyped channel name.
      </p>
      <ul className="mt-8 space-y-3 text-left">
        {RECOVERY_LINKS.map(([href, label]) => (
          <li key={href}>
            <Link
              href={href}
              className="block rounded-xl border border-gray-200 px-4 py-3 font-medium text-primary-700 hover:bg-primary-50"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/" className="inline-block mt-6 text-primary-600 font-medium hover:text-primary-700">
        Back to home
      </Link>
    </div>
  );
}
