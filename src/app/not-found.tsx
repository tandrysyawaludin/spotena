import Link from 'next/link';
import type { Metadata } from 'next';

import { buildMetadata } from '@/lib/seo';

export const metadata: Metadata = buildMetadata({
  title: 'Page not found — Spotena',
  description: 'The page you requested does not exist on Spotena.',
  index: false,
});

export default function NotFound() {
  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <h1 className="text-2xl font-bold text-gray-900">Page not found</h1>
      <p className="mt-2 text-gray-600">We could not find that page.</p>
      <Link href="/" className="inline-block mt-6 text-primary-600 font-medium hover:text-primary-700">
        Back to home
      </Link>
    </div>
  );
}
