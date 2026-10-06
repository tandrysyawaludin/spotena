import type { Metadata } from 'next';

import ProtectedRoute from '@/components/ProtectedRoute';
import { buildMetadata } from '@/lib/seo';

import SignatureHistoryView from './signature-history-view';

export const metadata: Metadata = buildMetadata({
  title: 'Signature history — Spotena',
  canonicalPath: '/signatures',
  index: false,
});

export default function SignatureHistoryPage() {
  return (
    <ProtectedRoute>
      <SignatureHistoryView />
    </ProtectedRoute>
  );
}
