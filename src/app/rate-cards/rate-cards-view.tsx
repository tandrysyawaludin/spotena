'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { FileText, Inbox, Sparkles } from 'lucide-react';
import { createRateCard, listRateCards } from '@/api/rateCards';
import type { RateCard } from '@/types';
import RateCardEditor from '@/components/RateCardEditor';
import { rateCardsPageState } from '@/lib/rateCardsPageState';

export default function RateCards() {
  const { t } = useTranslation();
  const [cards, setCards] = useState<RateCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [createError, setCreateError] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchCards = () =>
    listRateCards()
      .then(({ data }) => {
        setCards(Array.isArray(data.rate_cards) ? data.rate_cards : []);
        setLoadFailed(false);
      })
      .catch(() => setLoadFailed(true))
      .finally(() => setLoading(false));
  // Reloads (retry, after create/edit) announce themselves; the mount
  // effect uses the bare promise chain — loading already starts true,
  // and a synchronous setState in the effect trips the lint rule.
  const load = () => {
    setLoading(true);
    void fetchCards();
  };
  useEffect(() => { void fetchCards(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const create = async (useTemplate: boolean) => {
    setCreating(true);
    setCreateError('');
    try {
      await createRateCard({ title: t('rateCards.defaultTitle'), use_template: useTemplate });
      load();
    } catch {
      // A failed create used to vanish silently — say so, so the creator
      // retries instead of wondering where their card went.
      setCreateError(t('rateCards.createError'));
    } finally {
      setCreating(false);
    }
  };

  const pageState = rateCardsPageState({ loading, loadFailed, cardCount: cards.length });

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

      {loadFailed && (
        <p className="mt-4 flex flex-wrap items-center gap-3 text-sm text-red-600">
          {t('rateCards.loadError')}
          <button
            type="button"
            onClick={() => load()}
            disabled={loading}
            className="font-semibold underline disabled:opacity-60"
          >
            {t('rateCards.retry')}
          </button>
        </p>
      )}
      {createError && <p className="mt-4 text-sm text-red-600">{createError}</p>}

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => create(true)}
          disabled={creating || loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-semibold disabled:opacity-60"
        >
          <Sparkles className="w-4 h-4" />
          {t('rateCards.useTemplate')}
        </button>
        <button
          type="button"
          onClick={() => create(false)}
          disabled={creating || loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 text-sm font-semibold disabled:opacity-60"
        >
          <FileText className="w-4 h-4" />
          {t('rateCards.startBlank')}
        </button>
      </div>

      <div className="mt-8 space-y-6">
        {pageState === 'loading' && (
          <p className="py-10 text-center text-sm text-gray-500">{t('common.loading')}</p>
        )}
        {pageState === 'empty' && (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-10 text-center">
            <PackageIcon />
            <p className="mt-3 text-gray-600">{t('rateCards.empty')}</p>
            <p className="mt-1 text-sm text-gray-500">{t('rateCards.emptyHint')}</p>
          </div>
        )}
        {cards.map((card) => (
          <RateCardEditor key={card.id} card={card} onChange={() => load()} />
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
