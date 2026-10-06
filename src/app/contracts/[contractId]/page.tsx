import type { Metadata } from 'next';

import ProtectedRoute from '@/components/ProtectedRoute';
import { buildMetadata } from '@/lib/seo';

import ContractView from '../contract-view';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ contractId: string }>;
}): Promise<Metadata> {
  const { contractId } = await params;
  return buildMetadata({
    title: 'Collaboration contract — Spotena',
    canonicalPath: `/contracts/${contractId}`,
    index: false,
  });
}

export default function ContractByIdPage() {
  return (
    <ProtectedRoute>
      <ContractView />
    </ProtectedRoute>
  );
}
