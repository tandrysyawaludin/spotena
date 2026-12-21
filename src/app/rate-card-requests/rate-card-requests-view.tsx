'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Building2, Check, Inbox, X } from 'lucide-react';
import { approveRateCardRequest, archiveRateCardRequest, listReceivedRequests, rejectRateCardRequest } from '@/api/rateCardRequests';
import { getContractByRequest } from '@/api/contracts';
import type { Contract } from '@/api/contracts';
import { listRateCards } from '@/api/rateCards';
import type { RateCard, RateCardRequest } from '@/types';
import { Button } from '@/components/Button';
import { LinkButton } from '@/components/Button';
import {
  contractActionLabel,
  getRequestContractPhase,
  getUnifiedRequestBadge,
  shouldShowContractAction,
} from '@/lib/contractBadges';
import { phaseNeedsAttention } from '@/lib/contractWorkflow';
import { publishFirstWarning, requestsPageState } from '@/lib/requestsPageState';

export default function RateCardRequests() {
  const { t } = useTranslation();
  const [requests, setRequests] = useState<RateCardRequest[]>([]);
  const [contracts, setContracts] = useState<Record<string, Contract | null>>({});
  const [published, setPublished] = useState<RateCard[]>([]);
  const [selectedCard, setSelectedCard] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [cardsLoading, setCardsLoading] = useState(true);
  const [cardsLoadFailed, setCardsLoadFailed] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actingId, setActingId] = useState('');

  // Plain promise chains (not async/await): every setState lives in a
  // .then/.catch/.finally callback, so calling these from the effect
  // below never sets state synchronously in the effect.
  const fetchRequests = () =>
    listReceivedRequests()
      .then(async ({ data }) => {
        const list = Array.isArray(data.requests) ? data.requests : [];
        setRequests(list);
        setLoadFailed(false);
        const contractMap: Record<string, Contract | null> = {};
        await Promise.all(
          list.filter((r) => r.status === 'approved').map(async (r) => {
            try {
              const { data: c } = await getContractByRequest(r.id);
              contractMap[r.id] = c.contract;
            } catch {
              contractMap[r.id] = null;
            }
          }),
        );
        setContracts(contractMap);
      })
      .catch(() => setLoadFailed(true))
      .finally(() => setLoading(false));
  const fetchCards = () =>
    listRateCards()
      .then(({ data }) => {
        const cards = Array.isArray(data.rate_cards) ? data.rate_cards : [];
        setPublished(cards.filter((c) => c.status === 'published'));
        setCardsLoadFailed(false);
      })
      .catch(() => setCardsLoadFailed(true))
      .finally(() => setCardsLoading(false));
  // Reloads (retry, after an action) announce themselves; the mount
  // effect uses the bare promise chains — loading already starts true.
  const load = () => {
    setLoading(true);
    setCardsLoading(true);
    void fetchRequests();
    void fetchCards();
  };
  useEffect(() => { void fetchRequests(); void fetchCards(); }, []);

  // Approve/decline/archive failures used to drop the rejected promise —
  // the creator saw nothing change and no reason. Say so, and block
  // double-clicks on the same request while an action is in flight.
  const act = async (id: string, run: () => Promise<unknown>) => {
    setActingId(id);
    setActionError('');
    try {
      await run();
      load();
    } catch {
      setActionError(t('rateCardRequests.actionError'));
    } finally {
      setActingId('');
    }
  };
  const approve = (id: string) => {
    const rate_card_id = selectedCard[id];
    if (!rate_card_id) return;
    void act(id, () => approveRateCardRequest(id, rate_card_id));
  };

  const pageState = requestsPageState({ loading, loadFailed, requestCount: requests.length });
  const showPublishFirst = publishFirstWarning({
    cardsLoading,
    cardsLoadFailed,
    publishedCount: published.length,
  });

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <LinkButton href="/rate-cards" variant="ghost" size="sm" className="!px-0">
        ← {t('rateCards.title')}
      </LinkButton>
      <h1 className="mt-2 text-2xl font-bold text-gray-900">{t('rateCardRequests.title')}</h1>
      <p className="mt-1 text-sm text-gray-600">{t('rateCardRequests.subtitle')}</p>

      {(loadFailed || cardsLoadFailed) && (
        <p className="mt-4 flex flex-wrap items-center gap-3 text-sm text-red-600">
          {t('rateCardRequests.loadError')}
          <button
            type="button"
            onClick={() => load()}
            disabled={loading || cardsLoading}
            className="font-semibold underline disabled:opacity-60"
          >
            {t('rateCardRequests.retry')}
          </button>
        </p>
      )}
      {actionError && <p className="mt-4 text-sm text-red-600">{actionError}</p>}

      <div className="mt-6 space-y-4">
        {pageState === 'loading' && (
          <p className="py-10 text-center text-sm text-gray-500">{t('common.loading')}</p>
        )}
        {pageState === 'empty' && (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-10 text-center">
            <Inbox className="w-10 h-10 text-gray-300 mx-auto" />
            <p className="mt-3 text-gray-600">{t('rateCardRequests.empty')}</p>
          </div>
        )}
        {requests.map((r) => {
          const contract = contracts[r.id];
          const phase = r.status === 'approved' ? getRequestContractPhase(r.status, contract, 'influencer') : 'no_contract';
          const showContractCta = r.status === 'approved' && shouldShowContractAction(phase);
          const actionLabel = contractActionLabel(t, phase);
          const contractUrl = contract ? `/contracts/${contract.id}` : `/contracts/request/${r.id}`;
          const highlight = phaseNeedsAttention(phase, 'influencer');
          const badge = getUnifiedRequestBadge(r.status, phase, 'influencer');

          return (
            <div
              key={r.id}
              className={`bg-white border rounded-2xl p-5 shadow-sm ${
                highlight ? 'border-primary-300 ring-2 ring-primary-100' : 'border-gray-100'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5 text-primary-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-gray-900">{r.brand_summary?.brand_name || r.brand_username}</p>
                    <span className={`text-xs font-semibold uppercase px-2 py-0.5 rounded-full ${badge.className}`}>
                      {t(badge.key, { defaultValue: r.status })}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {[r.brand_summary?.verification_status, r.brand_summary?.industry].filter(Boolean).join(' · ')}
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-xl bg-gray-50 border border-gray-100 p-4">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{t('rateCardRequests.campaignBrief')}</p>
                <p className="mt-2 text-sm text-gray-700 whitespace-pre-wrap">{r.campaign_brief}</p>
              </div>

              {r.status === 'pending' && (
                <div className="mt-4 flex flex-wrap gap-2 items-center">
                  <select
                    value={selectedCard[r.id] || ''}
                    onChange={(e) => setSelectedCard((s) => ({ ...s, [r.id]: e.target.value }))}
                    className="rounded-lg border border-gray-200 text-sm px-3 py-2 min-w-[200px]"
                  >
                    <option value="">{t('rateCardRequests.selectRateCard')}</option>
                    {published.map((c) => (
                      <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                  </select>
                  <Button
                    size="sm"
                    onClick={() => approve(r.id)}
                    icon={<Check className="w-4 h-4" />}
                    disabled={!selectedCard[r.id] || actingId === r.id}
                  >
                    {t('rateCardRequests.approve')}
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => void act(r.id, () => rejectRateCardRequest(r.id))}
                    disabled={actingId === r.id}
                    icon={<X className="w-4 h-4" />}
                  >
                    {t('rateCardRequests.reject')}
                  </Button>
                </div>
              )}
              {showPublishFirst && r.status === 'pending' && (
                <p className="mt-3 text-sm text-amber-700">{t('rateCardRequests.publishFirst')}</p>
              )}

              <div className="mt-4 flex flex-wrap gap-2 items-center">
                {showContractCta && actionLabel ? (
                  <LinkButton href={contractUrl} size="sm" className={highlight ? 'animate-pulse' : ''}>
                    {actionLabel}
                  </LinkButton>
                ) : null}
                <Button size="sm" variant="ghost" disabled={actingId === r.id} onClick={() => void act(r.id, () => archiveRateCardRequest(r.id))}>
                  {t('rateCardRequests.archive')}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
