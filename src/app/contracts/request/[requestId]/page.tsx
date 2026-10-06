import type { Metadata } from 'next';

import ProtectedRoute from '@/components/ProtectedRoute';
import { buildMetadata } from '@/lib/seo';

import ContractView from '../../contract-view';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ requestId: string }>;
}): Promise<Metadata> {
  const { requestId } = await params;
  return buildMetadata({
    title: 'Collaboration contract — Spotena',
    canonicalPath: `/contracts/request/${requestId}`,
    index: false,
  });
}

export default function ContractByRequestPage() {
  return (
    <ProtectedRoute>
      <ContractView />
    </ProtectedRoute>
  );
}
