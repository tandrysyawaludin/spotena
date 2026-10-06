import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { legalDocuments, legalPathToKind } from '@/content/legalDocuments';
import { buildMetadata } from '@/lib/seo';

import LegalView from './legal-view';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const kind = legalPathToKind[slug];
  const doc = kind ? legalDocuments.en[kind] : undefined;
  return buildMetadata({
    title: doc?.title ?? 'Legal',
    description:
      doc?.sections[0]?.paragraphs[0]?.slice(0, 160) ??
      'Spotena legal documents — terms, privacy, cookies.',
    canonicalPath: `/legal/${slug}`,
    index: !!doc,
  });
}

export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!legalPathToKind[slug]) redirect('/');
  return <LegalView />;
}
