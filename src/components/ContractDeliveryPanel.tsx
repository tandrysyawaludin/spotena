'use client';

import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, FileUp, Loader2, MessageSquare } from 'lucide-react';
import type { ContractDelivery } from '@/types';
import { Button } from './Button';
import {
  acceptContractPreview,
  completeContractDelivery,
  confirmContractPayment,
  requestContractChanges,
  submitContractPayment,
  submitContractWork,
} from '@/api/channelTheme';

type Props = {
  contractId: string;
  delivery: ContractDelivery;
  role: 'brand' | 'influencer';
  onUpdate: (delivery: ContractDelivery) => void;
};

export default function ContractDeliveryPanel({ contractId, delivery, role, onUpdate }: Props) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [title, setTitle] = useState('');
  const [workType, setWorkType] = useState<'image' | 'video' | 'file'>('image');
  const fileRef = useRef<HTMLInputElement>(null);
  const payRef = useRef<HTMLInputElement>(null);

  const run = async (fn: () => Promise<{ data: { delivery: ContractDelivery } }>) => {
    setBusy(true);
    setError('');
    try {
      const { data } = await fn();
      onUpdate(data.delivery);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg || t('common.error'));
    } finally {
      setBusy(false);
    }
  };

  const submitWork = async (file: File) => {
    await run(() => submitContractWork(contractId, file, workType, title, message));
  };

  return (
    <section className="border-t border-gray-100 pt-6 space-y-4">
      <h2 className="text-sm font-semibold text-gray-900">{t('contracts.delivery.title')}</h2>
      <p className="text-sm text-gray-600">{t(`contracts.delivery.status.${delivery.status}`)}</p>

      {delivery.preview_url ? (
        <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
          <p className="text-xs font-semibold uppercase text-gray-500 mb-2">{t('contracts.delivery.preview')}</p>
          {delivery.work_type === 'video' ? (
            <video src={delivery.preview_url} controls className="w-full max-h-80 rounded-lg bg-black" />
          ) : delivery.work_type === 'image' ? (
            <img src={delivery.preview_url} alt="" className="w-full max-h-80 object-contain rounded-lg" />
          ) : (
            <a href={delivery.preview_url} target="_blank" rel="noreferrer" className="text-primary-600 font-medium text-sm">
              {t('contracts.delivery.downloadPreview')}
            </a>
          )}
          {delivery.preview_message ? <p className="mt-2 text-sm text-gray-600">{delivery.preview_message}</p> : null}
        </div>
      ) : null}

      {delivery.final_url && (delivery.status === 'payment_confirmed' || delivery.status === 'completed') ? (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4">
          <p className="text-xs font-semibold uppercase text-green-800 mb-2">{t('contracts.delivery.final')}</p>
          {delivery.work_type === 'video' ? (
            <video src={delivery.final_url} controls className="w-full max-h-80 rounded-lg bg-black" />
          ) : delivery.work_type === 'image' ? (
            <img src={delivery.final_url} alt="" className="w-full max-h-80 object-contain rounded-lg" />
          ) : (
            <a href={delivery.final_url} target="_blank" rel="noreferrer" className="text-green-800 font-medium text-sm">
              {t('contracts.delivery.downloadFinal')}
            </a>
          )}
        </div>
      ) : null}

      {delivery.brand_feedback ? (
        <p className="text-sm text-amber-800 bg-amber-50 border border-amber-100 rounded-lg p-3">
          <MessageSquare className="w-4 h-4 inline mr-1" />
          {delivery.brand_feedback}
        </p>
      ) : null}

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      {role === 'influencer' && delivery.status === 'pending_submission' ? (
        <div className="space-y-3">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('contracts.delivery.workTitle')} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" />
          <select value={workType} onChange={(e) => setWorkType(e.target.value as typeof workType)} className="rounded-lg border border-gray-200 px-3 py-2 text-sm">
            <option value="image">{t('contracts.delivery.typeImage')}</option>
            <option value="video">{t('contracts.delivery.typeVideo')}</option>
            <option value="file">{t('contracts.delivery.typeFile')}</option>
          </select>
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={2} placeholder={t('contracts.delivery.workNote')} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" />
          <input ref={fileRef} type="file" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) submitWork(f); }} />
          <Button icon={<FileUp className="w-4 h-4" />} loading={busy} onClick={() => fileRef.current?.click()}>
            {t('contracts.delivery.submitWork')}
          </Button>
          <p className="text-xs text-gray-500">{t('contracts.delivery.watermarkNote')}</p>
        </div>
      ) : null}

      {role === 'brand' && delivery.status === 'preview_submitted' ? (
        <div className="flex flex-wrap gap-2">
          <Button icon={<CheckCircle2 className="w-4 h-4" />} loading={busy} onClick={() => run(() => acceptContractPreview(contractId))}>
            {t('contracts.delivery.acceptPreview')}
          </Button>
          <Button variant="secondary" loading={busy} onClick={() => run(() => requestContractChanges(contractId, message))}>
            {t('contracts.delivery.requestChanges')}
          </Button>
          <input value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t('contracts.delivery.changePlaceholder')} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" />
        </div>
      ) : null}

      {role === 'brand' && delivery.status === 'preview_accepted' ? (
        <div>
          <input ref={payRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) run(() => submitContractPayment(contractId, f)); }} />
          <Button loading={busy} onClick={() => payRef.current?.click()}>{t('contracts.delivery.submitPayment')}</Button>
        </div>
      ) : null}

      {role === 'influencer' && delivery.status === 'payment_submitted' ? (
        <div className="space-y-3">
          {delivery.payment_proof_url ? (
            <img src={delivery.payment_proof_url} alt="" className="max-h-48 rounded-lg border border-gray-100" />
          ) : null}
          <Button loading={busy} onClick={() => run(() => confirmContractPayment(contractId))}>
            {t('contracts.delivery.confirmPayment')}
          </Button>
        </div>
      ) : null}

      {delivery.status === 'payment_confirmed' ? (
        <Button variant="secondary" loading={busy} onClick={() => run(() => completeContractDelivery(contractId))}>
          {t('contracts.delivery.markDone')}
        </Button>
      ) : null}

      {delivery.status === 'completed' ? (
        <p className="inline-flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-100 rounded-lg px-4 py-3">
          <CheckCircle2 className="w-4 h-4" /> {t('contracts.delivery.completed')}
        </p>
      ) : null}

      {busy ? <Loader2 className="w-5 h-5 animate-spin text-primary-600" /> : null}
    </section>
  );
}
