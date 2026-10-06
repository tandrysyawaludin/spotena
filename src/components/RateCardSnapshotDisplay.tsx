'use client';

import { useTranslation } from 'react-i18next';
import { Package } from 'lucide-react';
import type { RateCard } from '@/types';
import { parseRateCardContent } from '@/lib/rateCardContent';
import { formatMoney } from '@/lib/formatMoney';

type Props = {
  snapshot: unknown;
  compact?: boolean;
};

function asRateCard(snapshot: unknown): Partial<RateCard> {
  if (!snapshot || typeof snapshot !== 'object') return {};
  return snapshot as Partial<RateCard>;
}

export default function RateCardSnapshotDisplay({ snapshot, compact }: Props) {
  const { t } = useTranslation();
  const card = asRateCard(snapshot);
  const content = parseRateCardContent(card.content);
  const currency = card.currency || 'IDR';
  const intro = content.introduction || content.description || '';

  return (
    <div className={`rounded-xl border border-gray-100 bg-gray-50/80 ${compact ? 'p-4' : 'p-5'}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
            {t('contracts.rateCardTerms')}
          </p>
          <h3 className="mt-1 text-base font-semibold text-gray-900">{card.title || t('rateCards.defaultTitle')}</h3>
        </div>
        <span className="text-xs font-semibold text-gray-500 bg-white border border-gray-200 rounded-full px-2.5 py-1">
          {currency}
        </span>
      </div>

      {intro ? (
        <p className="mt-3 text-sm text-gray-700 whitespace-pre-wrap">{intro}</p>
      ) : null}

      {content.services.length > 0 ? (
        <div className="mt-4 space-y-3">
          {content.services.map((service, index) => (
            <div key={`${service.name}-${index}`} className="rounded-lg bg-white border border-gray-100 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2 min-w-0">
                  <Package className="w-4 h-4 text-primary-600 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900">{service.name}</p>
                    {service.platform ? (
                      <p className="text-xs text-gray-500 mt-0.5">{service.platform}</p>
                    ) : null}
                  </div>
                </div>
                <p className="text-sm font-bold text-primary-700 shrink-0">
                  {formatMoney(service.price, currency)}
                </p>
              </div>
              {service.description ? (
                <p className="mt-2 text-sm text-gray-600">{service.description}</p>
              ) : null}
              {(service.deliverables || service.quantity || service.estimated_days) ? (
                <div className="mt-2 flex flex-wrap gap-2 text-xs text-gray-500">
                  {service.deliverables ? <span>{service.deliverables}</span> : null}
                  {service.quantity ? <span>× {service.quantity}</span> : null}
                  {service.estimated_days ? (
                    <span>{t('rateCards.turnaround')}: {service.estimated_days}d</span>
                  ) : null}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}

      {content.terms && Object.keys(content.terms).length > 0 ? (
        <dl className="mt-4 grid gap-2 sm:grid-cols-2">
          {Object.entries(content.terms).map(([key, value]) => (
            <div key={key} className="rounded-lg bg-white border border-gray-100 px-3 py-2">
              <dt className="text-[11px] uppercase tracking-wide text-gray-500">{key.replace(/_/g, ' ')}</dt>
              <dd className="mt-0.5 text-sm text-gray-800">{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {content.additional_notes ? (
        <p className="mt-4 text-sm text-gray-600 whitespace-pre-wrap">
          <span className="font-medium text-gray-800">{t('rateCards.notes')}: </span>
          {content.additional_notes}
        </p>
      ) : null}
    </div>
  );
}
