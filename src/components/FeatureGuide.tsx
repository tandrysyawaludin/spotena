'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';

import { guideIntro, guideLocale, guidesFor } from '@/content/featureGuide';

export default function FeatureGuide({ variant }: { variant: 'index' | 'full' }) {
  const { i18n } = useTranslation();
  const locale = guideLocale(i18n.language);
  const intro = guideIntro[locale];
  const guides = guidesFor(i18n.language);

  if (variant === 'index') {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-900">{intro.heading}</h2>
          <p className="mt-3 text-gray-500 max-w-2xl mx-auto">{intro.lede}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {guides.map((guide) => (
            <Link
              key={guide.id}
              href={`/help#${guide.id}`}
              className="block rounded-2xl border border-gray-100 bg-white p-5 hover:border-primary-200 hover:shadow-sm"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-primary-700">{guide.audience}</p>
              <h3 className="mt-1 text-lg font-semibold text-gray-900">{guide.title}</h3>
              <p className="mt-2 text-sm text-gray-600 leading-relaxed">{guide.summary}</p>
              <p className="mt-3 text-sm font-semibold text-primary-700">{intro.stepsLabel}</p>
            </Link>
          ))}
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-gray-600 leading-relaxed">{intro.lede}</p>
      <nav aria-label={intro.heading} className="flex flex-wrap gap-2">
        {guides.map((guide) => (
          <a
            key={guide.id}
            href={`#${guide.id}`}
            className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 hover:border-primary-300 hover:text-primary-800"
          >
            {guide.title}
          </a>
        ))}
      </nav>
      <div className="space-y-8 pt-4">
        {guides.map((guide) => (
          <section key={guide.id} id={guide.id} className="scroll-mt-20 rounded-2xl border border-gray-100 bg-white p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary-700">{guide.audience}</p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">{guide.title}</h2>
            <p className="mt-3 text-gray-700 leading-relaxed">{guide.summary}</p>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-gray-700 leading-relaxed">
              {guide.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            {guide.notes.length > 0 && (
              <ul className="mt-4 space-y-2 border-t border-gray-100 pt-4 text-sm text-gray-600 leading-relaxed">
                {guide.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
