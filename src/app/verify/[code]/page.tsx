import type { Metadata } from 'next';

import { buildMetadata } from '@/lib/seo';

import VerifyView from './verify-view';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  return buildMetadata({
    title: `Verify ${code} — Spotena`,
    description: 'Verify the authenticity of a Spotena digital contract.',
    canonicalPath: `/verify/${code}`,
    index: false,
  });
}

export default function VerifyContractPage() {
  return <VerifyView />;
}
