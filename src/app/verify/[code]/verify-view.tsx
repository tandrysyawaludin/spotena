'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Loader2, ShieldAlert, ShieldCheck, ShieldX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { verifyContract, type ContractVerification } from '@/api/contracts';
import VerificationBadge from '@/components/VerificationBadge';
import {
  parseVerification,
  verifyOutcomeForError,
  verifyPageState,
  type VerifyOutcome,
} from '@/lib/verifyPageState';

export default function VerifyContract() {
  const { t } = useTranslation();
  const { code } = useParams<{ code: string }>();
  const [data, setData] = useState<ContractVerification | null>(null);
  const [loading, setLoading] = useState(true);
  const [outcome, setOutcome] = useState<VerifyOutcome>('pending');

  // Promise chains: setState stays in callbacks, never synchronous in effect.
  // Only the API's 404 may say "not found / may be forged"; a network or
  // server failure (or a malformed payload) is "could not check" + retry.
  const fetchVerification = useCallback(() => {
    if (!code) return Promise.resolve();
    return verifyContract(code.toUpperCase())
      .then(({ data: payload }) => {
        const parsed = parseVerification<ContractVerification>(payload);
        if (parsed === null) throw new Error('malformed verification');
        setData(parsed);
        setOutcome('valid');
      })
      .catch((error: unknown) => setOutcome(verifyOutcomeForError(error)))
      .finally(() => setLoading(false));
  }, [code]);
  const load = () => { setLoading(true); void fetchVerification(); };

  useEffect(() => { void fetchVerification(); }, [fetchVerification]);

  const state = verifyPageState({ loading, outcome });

  if (state === 'loading') {
    return (
      <div className="flex justify-center py-20" aria-label={t('verifyContract.loading')}>
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (state === 'not-found' || state === 'load-error') {
    const notFound = state === 'not-found';
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        {notFound ? (
          <ShieldX className="w-12 h-12 text-red-500 mx-auto" />
        ) : (
          <ShieldAlert className="w-12 h-12 text-amber-500 mx-auto" />
        )}
        <h1 className="mt-4 text-xl font-bold text-gray-900">
          {t(notFound ? 'verifyContract.notFoundTitle' : 'verifyContract.loadErrorTitle')}
        </h1>
        <p className="mt-2 text-gray-600">
          {t(notFound ? 'verifyContract.notFound' : 'verifyContract.loadError')}
        </p>
        {!notFound && (
          <button
            type="button"
            onClick={load}
            className="mt-6 mr-4 font-medium text-primary-600 underline"
          >
            {t('verifyContract.retry')}
          </button>
        )}
        <Link href="/" className="mt-6 inline-block text-primary-600">
          {t('verifyContract.back')}
        </Link>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3">
        <ShieldCheck className="w-10 h-10 text-green-600" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('verifyContract.authenticTitle')}</h1>
          <p className="text-sm text-gray-600">{t('verifyContract.authentic')}</p>
        </div>
      </div>

      <div className="mt-6 bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
        <div>
          <p className="text-xs text-gray-500 uppercase">{t('verifyContract.title')}</p>
          <p className="font-semibold text-gray-900">{data.title}</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-gray-500 uppercase">{t('verifyContract.brand')}</p>
            <p>@{data.brand_username}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase">{t('verifyContract.influencer')}</p>
            <p>@{data.influencer_username}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase">{t('verifyContract.status')}</p>
            <p className="capitalize">{data.status.replace('_', ' ')}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase">{t('verifyContract.released')}</p>
            <p>{new Date(data.released_at).toLocaleString()}</p>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-gray-900 mb-2">{t('verifyContract.auditTrail')}</p>
          <ul className="space-y-3">
            {data.signatures.map((s) => (
              <li key={s.id} className="flex gap-3 items-start border border-gray-100 rounded-lg p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.signature_image_url} alt="" className="h-10 object-contain" />
                <div className="text-sm">
                  <p className="font-medium capitalize">{s.signer_role} — @{s.signer_name}</p>
                  <p className="font-mono text-xs text-gray-600">{s.signature_code}</p>
                  <p className="text-xs text-gray-500">{new Date(s.signed_at).toLocaleString()}</p>
                </div>
              </li>
            ))}
            {data.signatures.length === 0 && (
              <li className="text-sm text-gray-500">{t('verifyContract.noSignatures')}</li>
            )}
          </ul>
        </div>

        <VerificationBadge verificationCode={data.verification_code} documentHash={data.document_hash} />
      </div>
    </div>
  );
}
