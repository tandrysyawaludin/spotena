'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { FileText, Inbox, Sparkles } from 'lucide-react';
import { createRateCard, listRateCards } from '@/api/rateCards';
import type { RateCard } from '@/types';
import RateCardEditor from '@/components/RateCardEditor';

export default function RateCards() {
  const { t } = useTranslation();
  const [cards, setCards] = useState<RateCard[]>([]);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);

  const load = () => {
    listRateCards()
      .then(({ data }) => setCards(Array.isArray(data.rate_cards) ? data.rate_cards : []))
      .catch(() => setError(t('rateCards.loadError')));
  };
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const create = async (useTemplate: boolean) => {
    setCreating(true);
    try {
      await createRateCard({ title: t('rateCards.defaultTitle'), use_template: useTemplate });
      load();
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('rateCards.title')}</h1>
          <p className="mt-1 text-sm text-gray-600">{t('rateCards.subtitle')}</p>
        </div>
        <Link
          href="/rate-card-requests"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 text-sm font-semibold text-gray-700 hover:border-primary-200 hover:text-primary-700"
        >
          <Inbox className="w-4 h-4" />
          {t('rateCards.incomingRequests')}
        </Link>
      </div>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => create(true)}
          disabled={creating}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-semibold disabled:opacity-60"
        >
          <Sparkles className="w-4 h-4" />
          {t('rateCards.useTemplate')}
        </button>
        <button
          type="button"
          onClick={() => create(false)}
          disabled={creating}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 text-sm font-semibold disabled:opacity-60"
        >
          <FileText className="w-4 h-4" />
          {t('rateCards.startBlank')}
        </button>
      </div>

      <div className="mt-8 space-y-6">
        {cards.length === 0 && !error && (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-10 text-center">
            <PackageIcon />
            <p className="mt-3 text-gray-600">{t('rateCards.empty')}</p>
            <p className="mt-1 text-sm text-gray-500">{t('rateCards.emptyHint')}</p>
          </div>
        )}
        {cards.map((card) => (
          <RateCardEditor key={card.id} card={card} onChange={load} />
        ))}
      </div>
    </div>
  );
}

function PackageIcon() {
  return (
    <div className="mx-auto w-12 h-12 rounded-full bg-primary-50 flex items-center justify-center">
      <FileText className="w-6 h-6 text-primary-600" />
    </div>
  );
}
