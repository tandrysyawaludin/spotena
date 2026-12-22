'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Download, FileSignature } from 'lucide-react';
import { listSentRequests, cancelRateCardRequest, downloadRateCard } from '@/api/rateCardRequests';
import { getContractByRequest } from '@/api/contracts';
import type { Contract } from '@/api/contracts';
import type { RateCardRequest } from '@/types';
import RateCardSnapshotDisplay from '@/components/RateCardSnapshotDisplay';
import { Button, LinkButton } from '@/components/Button';
import { requestsPageState } from '@/lib/requestsPageState';
import {
  getRequestContractPhase,
  getUnifiedRequestBadge,
  shouldShowContractAction,
} from '@/lib/contractBadges';

export default function BrandRequests() {
  const { t } = useTranslation();
  const [requests, setRequests] = useState<RateCardRequest[]>([]);
  const [contracts, setContracts] = useState<Record<string, Contract | null>>({});
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actingId, setActingId] = useState('');

  // Promise chains: setState stays in callbacks, never synchronous in effect.
  const fetchRequests = () => listSentRequests().then(async ({ data }) => {
    const list = Array.isArray(data.requests) ? data.requests : [];
    setLoadFailed(false);
    setRequests(list);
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
  }).catch(() => setLoadFailed(true)).finally(() => setLoading(false));
  const load = () => { setLoading(true); void fetchRequests(); };

  useEffect(() => { void fetchRequests(); }, []);

  const act = async (id: string, run: () => Promise<unknown>, reload = false) => {
    setActingId(id); setActionError('');
    try { await run(); if (reload) load(); }
    catch { setActionError(t('brandRequests.actionError')); }
    finally { setActingId(''); }
  };
  const pageState = requestsPageState({ loading, loadFailed, requestCount: requests.length });

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <LinkButton href="/brand/dashboard" variant="ghost" size="sm" className="!px-0">
        ← {t('brandRequests.back')}
      </LinkButton>
      <h1 className="mt-2 text-2xl font-bold text-gray-900">{t('brandRequests.title')}</h1>

      {loadFailed && (
        <p className="mt-4 flex flex-wrap items-center gap-3 text-sm text-red-600">
          {t('brandRequests.loadError')}
          <button type="button" onClick={() => load()} disabled={loading} className="font-semibold underline disabled:opacity-60">
            {t('brandRequests.retry')}
          </button>
        </p>
      )}
      {actionError && <p className="mt-4 text-sm text-red-600">{actionError}</p>}

      <div className="mt-6 space-y-4">
        {pageState === 'loading' && (
          <p className="py-10 text-center text-sm text-gray-500">{t('common.loading')}</p>
        )}
        {pageState === 'empty' && (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
            {t('brandRequests.empty')}
          </div>
        )}
        {requests.map((r) => {
          const contract = contracts[r.id];
          const phase = r.status === 'approved' ? getRequestContractPhase(r.status, contract, 'brand') : 'no_contract';
          const contractUrl = contract ? `/contracts/${contract.id}` : `/contracts/request/${r.id}`;
          const showContractLink = r.status === 'approved' && shouldShowContractAction(phase);
          const needsRelease = phase === 'waiting_release' || phase === 'changes_requested';
          const badge = getUnifiedRequestBadge(r.status, phase, 'brand');

          return (
            <div key={r.id} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
              <div className="flex flex-wrap justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-gray-900">@{r.influencer_username}</p>
                    <span className={`text-xs font-semibold uppercase px-2 py-0.5 rounded-full ${badge.className}`}>
                      {t(badge.key, { defaultValue: r.status })}
                    </span>
                  </div>
                  <div className="mt-4 rounded-xl bg-gray-50 border border-gray-100 p-4">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{t('brandRequests.campaignBrief')}</p>
                    <p className="mt-2 text-sm text-gray-700 whitespace-pre-wrap">{r.campaign_brief}</p>
                  </div>
                </div>
              </div>

              {r.status === 'approved' && r.rate_card_snapshot ? (
                <div className="mt-4">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">{t('brandRequests.sharedRateCard')}</p>
                  <RateCardSnapshotDisplay snapshot={r.rate_card_snapshot} compact />
                </div>
              ) : null}

              <div className="mt-4 flex flex-wrap gap-2">
                {r.status === 'pending' && (
                  <Button size="sm" variant="danger" disabled={actingId === r.id} onClick={() => void act(r.id, () => cancelRateCardRequest(r.id), true)}>
                    {t('brandRequests.cancel')}
                  </Button>
                )}
                {r.status === 'approved' && (
                  <>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={actingId === r.id}
                      onClick={() => void act(r.id, () => downloadRateCard(r.id))}
                      icon={<Download className="w-4 h-4" />}
                    >
                      {t('brandRequests.download')}
                    </Button>
                    {needsRelease ? (
                      <LinkButton href={contractUrl} size="sm" icon={<FileSignature className="w-4 h-4" />}>
                        {phase === 'changes_requested' ? t('brandRequests.reviseContract') : t('brandRequests.releaseContract')}
                      </LinkButton>
                    ) : null}
                    {showContractLink && !needsRelease ? (
                      <LinkButton href={contractUrl} size="sm" variant="secondary">
                        {t('brandRequests.viewContract')}
                      </LinkButton>
                    ) : null}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
