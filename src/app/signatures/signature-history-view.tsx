'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { listSignatureHistory, type ContractSignature } from '@/api/contracts';
import { parseSignatureHistory, signaturesPageState } from '@/lib/signaturesPageState';

export default function SignatureHistory() {
  const { t } = useTranslation();
  const [signatures, setSignatures] = useState<ContractSignature[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);

  // Promise chains: setState stays in callbacks, never synchronous in effect.
  const fetchSignatures = () => listSignatureHistory()
    .then(({ data }) => {
      const parsed = parseSignatureHistory<ContractSignature>(data);
      if (parsed === null) throw new Error('malformed signature history');
      setSignatures(parsed);
      setLoadFailed(false);
      setHasLoaded(true);
    })
    .catch(() => setLoadFailed(true))
    .finally(() => setLoading(false));
  const load = () => { setLoading(true); void fetchSignatures(); };

  useEffect(() => { void fetchSignatures(); }, []);

  const state = signaturesPageState({
    loading,
    loadFailed,
    hasLoaded,
    signatureCount: signatures.length,
  });

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900">{t('signatures.title')}</h1>
      <p className="mt-2 text-sm text-gray-600">{t('signatures.subtitle')}</p>
      {state === 'loading' && (
        <div className="flex justify-center py-20" aria-label={t('signatures.loading')}>
          <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
        </div>
      )}
      {state === 'load-error' && (
        <div className="mt-6 text-sm text-red-700">
          {t('signatures.loadError')}{' '}
          <button type="button" onClick={load} className="font-medium underline">
            {t('signatures.retry')}
          </button>
        </div>
      )}
      {(state === 'empty' || state === 'list') && (
        <div className="mt-6 space-y-3">
          {state === 'empty' && <p className="text-gray-500 text-sm">{t('signatures.empty')}</p>}
          {signatures.map((s) => (
            <div key={s.id} className="bg-white border rounded-xl p-4 flex gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.signature_image_url} alt="" className="h-12 object-contain shrink-0" />
              <div className="min-w-0">
                <p className="font-medium text-gray-900 truncate">{s.contract_title}</p>
                <p className="text-xs font-mono text-primary-700 mt-1">{s.signature_code}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {t('signatures.contract', { code: s.verification_code })} ·{' '}
                  {new Date(s.signed_at).toLocaleString()}
                </p>
                {s.verification_code && (
                  <Link href={`/verify/${s.verification_code}`} className="text-xs text-primary-600 hover:underline mt-1 inline-block">
                    {t('signatures.verify')}
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
