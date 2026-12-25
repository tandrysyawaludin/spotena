'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { getBrandVerification, submitBrandVerification } from '@/api/brand';
import {
  brandVerificationFormState,
  canSubmitBrandVerification,
  verificationStatusDisplay,
} from '@/lib/brandVerificationState';
import type { BrandVerification } from '@/types';

export default function BrandVerificationPage() {
  const { t } = useTranslation();
  const [form, setForm] = useState<Partial<BrandVerification>>({ document_urls: [] });
  const [docs, setDocs] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Promise chains: setState stays in callbacks, never synchronous in effect.
  const fetchVerification = () => getBrandVerification()
    .then(({ data }) => {
      const v = data.verification ?? { document_urls: [], status: 'unverified' as const };
      setForm(v);
      setDocs(Array.isArray(v.document_urls) ? v.document_urls.join('\n') : '');
      setLoadFailed(false);
      setHasLoaded(true);
    })
    .catch(() => setLoadFailed(true))
    .finally(() => setLoading(false));
  const load = () => { setLoading(true); void fetchVerification(); };

  useEffect(() => { void fetchVerification(); }, []);

  const formState = brandVerificationFormState({ loading, loadFailed, hasLoaded });
  const statusState = verificationStatusDisplay({ formState, status: form.status ?? '' });
  const statusText = statusState.kind === 'known'
    ? statusState.status
    : t(statusState.kind === 'loading'
      ? 'brandVerification.statusLoading'
      : 'brandVerification.statusUnknown');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmitBrandVerification({ formState, submitting })) return;
    const urls = docs.split('\n').map((s) => s.trim()).filter(Boolean);
    setError('');
    setMessage('');
    setSubmitting(true);
    try {
      const { data } = await submitBrandVerification({ ...form, document_urls: urls });
      setForm(data.verification);
      setMessage(data.message || t('brandVerification.submitted'));
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg || t('brandVerification.submitFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  const fields: Array<[keyof BrandVerification, string]> = [
    ['legal_company_name', t('brandVerification.legalCompanyName')],
    ['trade_name', t('brandVerification.tradeName')],
    ['business_type', t('brandVerification.businessType')],
    ['registered_address', t('brandVerification.registeredAddress')],
    ['website', t('brandVerification.website')],
    ['authorized_rep_name', t('brandVerification.authorizedRep')],
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <Link href="/brand/dashboard" className="text-sm text-primary-600">← {t('brandVerification.back')}</Link>
      <h1 className="mt-2 text-2xl font-bold text-gray-900">{t('brandVerification.title')}</h1>
      <p className="text-sm text-gray-600 mt-1">{t('brandVerification.status', { status: statusText })}</p>
      {formState === 'ready' && form.rejection_reason && (
        <p className="mt-2 text-sm text-red-700">{t('brandVerification.reason', { reason: form.rejection_reason })}</p>
      )}

      {formState === 'loading' && (
        <p className="mt-6 text-sm text-gray-500">{t('brandVerification.loading')}</p>
      )}

      {formState === 'failed' && (
        <p className="mt-6 flex flex-wrap items-center gap-3 text-sm text-red-600">
          {t('brandVerification.loadError')}
          <button type="button" onClick={() => load()} disabled={loading} className="font-semibold underline disabled:opacity-60">
            {t('brandVerification.retry')}
          </button>
        </p>
      )}

      {formState === 'ready' && (
        <form onSubmit={submit} className="mt-6 space-y-3 bg-white border rounded-2xl p-6">
          {message && <p className="text-sm text-green-700 bg-green-50 rounded-lg px-3 py-2">{message}</p>}
          {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
          {fields.map(([k, label]) => (
            <div key={k}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
              <input
                required
                value={String(form[k] ?? '')}
                onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
              />
            </div>
          ))}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('brandVerification.documentUrls')}</label>
            <textarea value={docs} onChange={(e) => setDocs(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm min-h-[80px]" />
          </div>
          <button
            type="submit"
            disabled={!canSubmitBrandVerification({ formState, submitting })}
            className="w-full py-2.5 rounded-lg bg-primary-600 text-white font-semibold disabled:opacity-60"
          >
            {t(submitting ? 'brandVerification.submitting' : 'brandVerification.submit')}
          </button>
        </form>
      )}
    </div>
  );
}
