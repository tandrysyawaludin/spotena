'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { AlertCircle, CheckCircle2, Clock, FileSignature, Loader2, MessageSquare } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import {
  getContract,
  getContractByRequest,
  releaseContract,
  reviewContract,
  signContract,
  voidContract,
  type Contract,
} from '@/api/contracts';
import { getRateCardRequest } from '@/api/rateCardRequests';
import type { RateCardRequest } from '@/types';
import SignaturePad from '@/components/SignaturePad';
import VerificationBadge from '@/components/VerificationBadge';
import RateCardSnapshotDisplay from '@/components/RateCardSnapshotDisplay';
import ContractProgress from '@/components/ContractProgress';
import { Button, LinkButton } from '@/components/Button';
import ContractDeliveryPanel from '@/components/ContractDeliveryPanel';
import { brandSigned, getContractPhase } from '@/lib/contractWorkflow';
import { getContractDelivery, type ContractDelivery } from '@/api/channelTheme';
import {
  contractDeliveryState,
  parseContractDelivery,
  type DeliveryOutcome,
} from '@/lib/contractDeliveryState';

function hasSigned(contract: Contract, role: 'brand' | 'influencer') {
  return contract.signatures?.some((s) => s.signer_role === role);
}

function apiErrorMessage(err: unknown, fallback: string): string {
  const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
  return msg || fallback;
}

function StateCard({
  icon,
  title,
  body,
  children,
  tone = 'default',
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  children?: React.ReactNode;
  tone?: 'default' | 'warning' | 'success';
}) {
  const toneClass =
    tone === 'warning'
      ? 'border-amber-200 bg-amber-50'
      : tone === 'success'
        ? 'border-green-200 bg-green-50'
        : 'border-gray-100 bg-white';
  return (
    <div className={`max-w-2xl mx-auto px-4 py-10`}>
      <div className={`rounded-2xl border shadow-sm p-8 text-center ${toneClass}`}>
        <div className="mx-auto w-12 h-12 rounded-full bg-white border border-gray-100 flex items-center justify-center">
          {icon}
        </div>
        <h1 className="mt-4 text-xl font-bold text-gray-900">{title}</h1>
        <p className="mt-2 text-gray-600">{body}</p>
        {children ? <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div> : null}
      </div>
    </div>
  );
}

export default function ContractPage() {
  const { requestId, contractId } = useParams<{ requestId?: string; contractId?: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { t } = useTranslation();
  const [contract, setContract] = useState<Contract | null>(null);
  const [request, setRequest] = useState<RateCardRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [accessError, setAccessError] = useState('');
  const [signature, setSignature] = useState<string | null>(null);
  const [signing, setSigning] = useState(false);
  const [releasing, setReleasing] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [voiding, setVoiding] = useState(false);
  const [changeMessage, setChangeMessage] = useState('');
  const [showChangeForm, setShowChangeForm] = useState(false);
  const [delivery, setDelivery] = useState<ContractDelivery | null>(null);
  const [deliveryOutcome, setDeliveryOutcome] = useState<DeliveryOutcome>('pending');

  // Reset the per-page load state when navigating between contracts/requests,
  // adjusted during render (the sanctioned "adjust state when a prop
  // changes" pattern) so the effect below never has to set state
  // synchronously.
  const [prevRequestId, setPrevRequestId] = useState(requestId);
  const [prevContractId, setPrevContractId] = useState(contractId);
  if (prevRequestId !== requestId || prevContractId !== contractId) {
    setPrevRequestId(requestId);
    setPrevContractId(contractId);
    setLoading(true);
    setError('');
    setAccessError('');
    setDelivery(null);
    setDeliveryOutcome('pending');
  }

  // A failed/malformed delivery load is an error with a retry, never
  // "agreement complete": keep any delivery already on screen.
  const loadDelivery = async (id: string) => {
    try {
      const { data } = await getContractDelivery(id);
      const parsed = parseContractDelivery<ContractDelivery>(data);
      if (!parsed) throw new Error('malformed delivery payload');
      setDelivery(parsed);
      setDeliveryOutcome('loaded');
    } catch {
      setDeliveryOutcome('error');
    }
  };

  // Plain promise chains (not async/await): every setState lives in a
  // .then/.catch/.finally callback, so calling load() from the effect below
  // never sets state synchronously in the effect. The per-page reset
  // (loading/error/accessError) happens in the render adjustment above.
  const load = () => {
    const loadPage = contractId
      ? getContract(contractId).then(({ data }) =>
          getRateCardRequest(data.contract.rate_card_request_id).then(({ data: reqData }) => ({
            contract: data.contract,
            request: reqData.request,
          })),
        )
      : requestId
        ? Promise.all([getRateCardRequest(requestId), getContractByRequest(requestId)]).then(
            ([reqRes, contractRes]) => ({
              contract: contractRes.data.contract,
              request: reqRes.data.request,
            }),
          )
        : Promise.resolve({ contract: null, request: null });
    loadPage
      .then(({ contract, request }) => {
        setContract(contract);
        setRequest(request);
        if (contract?.status === 'executed') {
          return getContractDelivery(contract.id)
            .then(({ data }) => {
              const parsed = parseContractDelivery<ContractDelivery>(data);
              if (!parsed) throw new Error('malformed delivery payload');
              setDelivery(parsed);
              setDeliveryOutcome('loaded');
            })
            .catch(() => setDeliveryOutcome('error'));
        }
        return undefined;
      })
      .catch((err: unknown) => {
        setAccessError(apiErrorMessage(err, t('contracts.errors.load')));
        setRequest(null);
        setContract(null);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    load();
  }, [requestId, contractId]); // eslint-disable-line react-hooks/exhaustive-deps


  const isBrandParty = Boolean(user && request && request.brand_id === user.id);
  const isInfluencerParty = Boolean(user && request && request.influencer_id === user.id);
  const myRole = isBrandParty ? 'brand' : isInfluencerParty ? 'influencer' : null;
  const phase = getContractPhase(request?.status || '', contract, myRole || 'influencer', delivery);
  const alreadySigned = contract && myRole ? hasSigned(contract, myRole) : false;
  const canRelease =
    isBrandParty &&
    request?.status === 'approved' &&
    (!contract || contract.status === 'voided' || contract.review_status === 'changes_requested' || contract.review_status === 'declined');

  const handleRelease = async () => {
    const id = request?.id || requestId;
    if (!id) return;
    setReleasing(true);
    setError('');
    try {
      const { data } = await releaseContract(id);
      setContract(data.contract);
      router.replace(`/contracts/${data.contract.id}`);
    } catch (err: unknown) {
      setError(apiErrorMessage(err, t('contracts.errors.release')));
    } finally {
      setReleasing(false);
    }
  };

  const handleReview = async (action: 'accept' | 'request_changes' | 'decline') => {
    if (!contract) return;
    setReviewing(true);
    setError('');
    try {
      const { data } = await reviewContract(contract.id, action, changeMessage);
      setContract(data.contract);
      setShowChangeForm(false);
      setChangeMessage('');
    } catch (err: unknown) {
      setError(apiErrorMessage(err, t('contracts.errors.review')));
    } finally {
      setReviewing(false);
    }
  };

  const handleVoid = async () => {
    if (!contract) return;
    setVoiding(true);
    setError('');
    try {
      const { data } = await voidContract(contract.id);
      setContract(data.contract);
    } catch (err: unknown) {
      setError(apiErrorMessage(err, t('contracts.errors.void')));
    } finally {
      setVoiding(false);
    }
  };

  const handleSign = async () => {
    if (!contract || !signature) return;
    setSigning(true);
    setError('');
    try {
      const { data } = await signContract(contract.id, signature);
      setContract(data.contract);
      setSignature(null);
      if (data.contract.status === 'executed') {
        await loadDelivery(data.contract.id);
      }
    } catch (err: unknown) {
      setError(apiErrorMessage(err, t('contracts.errors.sign')));
    } finally {
      setSigning(false);
    }
  };

  const backLink = isBrandParty ? '/brand/requests' : '/rate-card-requests';

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (accessError) {
    return (
      <StateCard
        icon={<AlertCircle className="w-6 h-6 text-red-500" />}
        title={t('contracts.cannotOpen')}
        body={accessError}
      >
        <p className="w-full text-sm text-gray-500">{t('contracts.accessHint')}</p>
        <LinkButton href="/" variant="secondary">{t('contracts.backHome')}</LinkButton>
      </StateCard>
    );
  }

  if (canRelease && !contract) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10">
        <ContractProgress phase="waiting_release" />
        <div className="mt-6 rounded-2xl border border-gray-100 bg-white shadow-sm p-8">
          <h1 className="text-2xl font-bold text-gray-900">{t('contracts.releaseTitle')}</h1>
          <p className="mt-2 text-gray-600">
            {t('contracts.releaseBody', { username: request?.influencer_username })}
          </p>
          {request?.rate_card_snapshot ? (
            <div className="mt-6">
              <RateCardSnapshotDisplay snapshot={request.rate_card_snapshot} compact />
            </div>
          ) : null}
          {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={handleRelease} loading={releasing} icon={<FileSignature className="w-4 h-4" />}>
              {t('contracts.releaseAction')}
            </Button>
            <LinkButton href={backLink} variant="secondary">{t('contracts.backRequests')}</LinkButton>
          </div>
        </div>
      </div>
    );
  }

  if (!contract && request) {
    if (request.status !== 'approved') {
      return (
        <StateCard
          icon={<Clock className="w-6 h-6 text-gray-500" />}
          title={t('contracts.notAvailableTitle')}
          body={t('contracts.notAvailableBody', { status: request.status })}
        >
          <LinkButton href={backLink} variant="secondary">{t('contracts.backRequests')}</LinkButton>
        </StateCard>
      );
    }

    if (isInfluencerParty) {
      return (
        <StateCard
          icon={<Clock className="w-6 h-6 text-primary-500" />}
          title={t('contracts.waitingReleaseTitle')}
          body={t('contracts.waitingReleaseBody', { brand: request.brand_username })}
        >
          <LinkButton href={backLink} variant="secondary">{t('contracts.backRequests')}</LinkButton>
        </StateCard>
      );
    }
  }

  if (!contract) {
    return (
      <StateCard
        icon={<AlertCircle className="w-6 h-6 text-gray-500" />}
        title={t('contracts.notFound')}
        body=""
      >
        <LinkButton href="/" variant="secondary">{t('contracts.backHome')}</LinkButton>
      </StateCard>
    );
  }

  const body = contract.body_json || {};
  const showReviewPanel = isInfluencerParty && contract.review_status === 'pending_review';
  const showBrandRevision =
    isBrandParty &&
    (contract.review_status === 'changes_requested' ||
      contract.review_status === 'declined' ||
      contract.status === 'voided');
  const canSign =
    contract.review_status === 'accepted' &&
    contract.status !== 'executed' &&
    contract.status !== 'voided' &&
    !alreadySigned &&
    myRole &&
    (myRole === 'brand' || brandSigned(contract));

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <ContractProgress phase={phase} />

      {phase === 'review_contract' && isInfluencerParty ? (
        <div className="mt-4 rounded-xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900">
          <strong>{t('contracts.reviewPromptTitle')}</strong> — {t('contracts.reviewPromptBody')}
        </div>
      ) : null}

      {phase === 'ready_to_sign' && myRole ? (
        <div className="mt-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900">
          {myRole === 'brand' ? t('contracts.awaitingBrandSign') : t('contracts.awaitingCreatorSign')}
        </div>
      ) : null}

      <div className="mt-6 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-primary-600 to-primary-800 px-6 py-5 text-white">
          <p className="text-xs uppercase tracking-wider opacity-80">{t('contracts.digitalContract')}</p>
          <h1 className="text-xl font-bold mt-1">{contract.title}</h1>
          <p className="text-sm mt-2 opacity-90">
            @{contract.brand_username} × @{contract.influencer_username}
          </p>
          <p className="mt-2 inline-flex text-xs font-semibold uppercase tracking-wide bg-white/15 rounded-full px-3 py-1">
            {t(`contracts.phase.${phase}`, { defaultValue: phase })}
          </p>
        </div>

        <div className="p-6 space-y-6">
          <section>
            <h2 className="text-sm font-semibold text-gray-900">{t('contracts.campaignBrief')}</h2>
            <p className="mt-2 text-sm text-gray-700 whitespace-pre-wrap rounded-xl bg-gray-50 border border-gray-100 p-4">
              {String(body.campaign_brief || '')}
            </p>
          </section>

          {body.influencer_message ? (
            <section>
              <h2 className="text-sm font-semibold text-gray-900">{t('contracts.influencerNote')}</h2>
              <p className="mt-2 text-sm text-gray-700 whitespace-pre-wrap">{String(body.influencer_message)}</p>
            </section>
          ) : null}

          <section>
            <RateCardSnapshotDisplay snapshot={body.rate_card_snapshot} />
          </section>

          {contract.review_message ? (
            <section className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <div className="flex items-center gap-2 text-amber-900 font-semibold text-sm">
                <MessageSquare className="w-4 h-4" />
                {t('contracts.changeMessageLabel')}
              </div>
              <p className="mt-2 text-sm text-amber-900 whitespace-pre-wrap">{contract.review_message}</p>
            </section>
          ) : null}

          {showReviewPanel ? (
            <section className="border-t border-gray-100 pt-6 space-y-4">
              <h2 className="text-sm font-semibold text-gray-900">{t('contracts.reviewPromptTitle')}</h2>
              <p className="text-sm text-gray-600">{t('contracts.reviewPromptBody')}</p>
              {showChangeForm ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t('contracts.changeMessageLabel')}</label>
                  <textarea
                    value={changeMessage}
                    onChange={(e) => setChangeMessage(e.target.value)}
                    rows={4}
                    placeholder={t('contracts.changeMessagePlaceholder')}
                    className="mt-2 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                  />
                </div>
              ) : null}
              {error && <p className="text-sm text-red-600">{error}</p>}
              <div className="flex flex-wrap gap-3">
                <Button onClick={() => handleReview('accept')} loading={reviewing} icon={<CheckCircle2 className="w-4 h-4" />}>
                  {t('contracts.acceptTerms')}
                </Button>
                {!showChangeForm ? (
                  <Button variant="secondary" onClick={() => setShowChangeForm(true)}>
                    {t('contracts.requestChanges')}
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    onClick={() => handleReview('request_changes')}
                    loading={reviewing}
                    disabled={!changeMessage.trim()}
                  >
                    {t('contracts.requestChanges')}
                  </Button>
                )}
                <Button variant="danger" onClick={() => handleReview('decline')} loading={reviewing}>
                  {t('contracts.declineContract')}
                </Button>
              </div>
            </section>
          ) : null}

          {showBrandRevision ? (
            <section className="border-t border-gray-100 pt-6 space-y-4">
              <h2 className="text-sm font-semibold text-gray-900">
                {contract.review_status === 'changes_requested'
                  ? t('contracts.changesRequestedTitle')
                  : contract.review_status === 'declined'
                    ? t('contracts.declinedTitle')
                    : t('contracts.voidedTitle')}
              </h2>
              <p className="text-sm text-gray-600">
                {contract.review_status === 'changes_requested'
                  ? t('contracts.changesRequestedBody')
                  : contract.review_status === 'declined'
                    ? t('contracts.declinedBody')
                    : t('contracts.voidedBody')}
              </p>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <div className="flex flex-wrap gap-3">
                <Button onClick={handleRelease} loading={releasing} icon={<FileSignature className="w-4 h-4" />}>
                  {t('brandRequests.reviseContract')}
                </Button>
                {contract.status !== 'voided' ? (
                  <Button variant="danger" onClick={handleVoid} loading={voiding}>
                    {t('brandRequests.endProcess')}
                  </Button>
                ) : null}
              </div>
            </section>
          ) : null}

          <section>
            <h2 className="text-sm font-semibold text-gray-900 mb-3">{t('contracts.signatures')}</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {(['brand', 'influencer'] as const).map((role) => {
                const sig = contract.signatures?.find((s) => s.signer_role === role);
                return (
                  <div key={role} className="rounded-xl border border-gray-100 p-4 min-h-[120px] bg-gray-50/50">
                    <p className="text-xs uppercase text-gray-500 font-medium">
                      {role === 'brand' ? t('contracts.brand') : t('contracts.creator')}
                    </p>
                    {sig ? (
                      <div className="mt-2">
                        <img src={sig.signature_image_url} alt="" className="h-16 object-contain" />
                        <p className="mt-2 text-[10px] font-mono text-gray-500">{sig.signature_code}</p>
                        <p className="text-[10px] text-gray-400">{new Date(sig.signed_at).toLocaleString()}</p>
                      </div>
                    ) : (
                      <p className="mt-4 text-sm text-gray-400 italic">{t('contracts.awaitingSignature')}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {canSign ? (
            <section className="border-t border-gray-100 pt-6">
              <SignaturePad onChange={setSignature} disabled={signing} />
              {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
              <Button
                className="mt-4"
                onClick={handleSign}
                disabled={!signature}
                loading={signing}
                icon={<FileSignature className="w-4 h-4" />}
              >
                {t('rateCardRequests.signContract')}
              </Button>
            </section>
          ) : null}

          {alreadySigned && (
            <p className="inline-flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-100 rounded-lg px-4 py-3">
              <CheckCircle2 className="w-4 h-4" /> {t('contracts.signed')}
            </p>
          )}

          {contract.status === 'executed' && delivery && myRole ? (
            <ContractDeliveryPanel
              contractId={contract.id}
              delivery={delivery}
              role={myRole}
              onUpdate={(d) => setDelivery(d)}
            />
          ) : null}

          {contract.status === 'executed' &&
          contractDeliveryState({ outcome: deliveryOutcome, hasDelivery: Boolean(delivery) }) ===
            'loading' ? (
            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 text-sm text-gray-600">
              {t('contracts.deliveryLoading')}
            </div>
          ) : null}

          {contract.status === 'executed' &&
          contractDeliveryState({ outcome: deliveryOutcome, hasDelivery: Boolean(delivery) }) ===
            'load-error' ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <strong>{t('contracts.executedTitle')}</strong> — {t('contracts.deliveryLoadError')}
              <div className="mt-3">
                <Button variant="secondary" onClick={() => loadDelivery(contract.id)}>
                  {t('contracts.retry')}
                </Button>
              </div>
            </div>
          ) : null}

          <VerificationBadge
            verificationCode={contract.verification_code}
            documentHash={contract.document_hash}
          />
        </div>
      </div>

      <p className="mt-4 text-center text-sm text-gray-500">
        <Link href="/signatures" className="text-primary-600 hover:underline">{t('contracts.signatureHistory')}</Link>
      </p>
    </div>
  );
}
