'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { legalDocuments, legalPathToKind, type LegalKind } from '@/content/legalDocuments';

export default function LegalView() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const lang = i18n.language.startsWith('id') ? 'id' : 'en';

  const kind: LegalKind | undefined = slug ? legalPathToKind[slug] : undefined;
  const doc = kind ? legalDocuments[lang][kind] : undefined;

  useEffect(() => {
    if (!doc) router.replace('/');
  }, [doc, router]);

  if (!doc) {
    return null;
  }

  return (
    <div className="min-h-[70vh] max-w-3xl mx-auto px-4 py-10 sm:py-14">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        {t('legal.backHome')}
      </Link>

      <article className="max-w-none">
        <h1 className="text-3xl font-bold text-gray-900">{doc.title}</h1>
        <p className="text-sm text-gray-500 not-prose mt-1 mb-10">{doc.lastUpdated}</p>

        {doc.sections.map((section, i) => (
          <section key={i} className="mb-10">
            {section.title ? (
              <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-3">{section.title}</h2>
            ) : null}
            {section.paragraphs.map((p, j) => (
              <p key={j} className="text-gray-600 leading-relaxed mb-4 text-[15px] sm:text-base">
                {p}
              </p>
            ))}
          </section>
        ))}
      </article>
    </div>
  );
}
