'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { createRateCardRequest } from '@/api/rateCardRequests';
interface Props {
  open: boolean;
  onClose: () => void;
  influencer: { username: string };
}

/**
 * Brand-facing rate-card request (the wedge's money step): a verified
 * brand asks the creator to share pricing. Fully localized (EN/ID/JA) —
 * it was hardcoded English while the channel page around it was not.
 * Closing resets brief/error/success, so reopening after a sent request
 * starts a fresh request instead of showing the stale "sent" state.
 */
export default function RateCardRequestModal({ open, onClose, influencer }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const [brief, setBrief] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!open) return null;

  const close = () => {
    setBrief('');
    setError('');
    setSuccess(false);
    onClose();
  };

  const submit = async () => {
    if (!brief.trim()) {
      setError(t('requestModal.briefRequired'));
      return;
    }
    setLoading(true);
    setError('');
    try {
      await createRateCardRequest(influencer.username, brief.trim());
      setSuccess(true);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      if (msg?.includes('verify your email')) {
        router.push('/brand/dashboard');
      }
      setError(msg || t('requestModal.sendFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t('requestModal.title')}
        className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6"
      >
        <h2 className="text-xl font-bold text-gray-900">{t('requestModal.title')}</h2>
        <p className="mt-2 text-sm text-gray-600">
          {t('requestModal.subtitle', { username: influencer.username })}
        </p>

        {success ? (
          <div className="mt-6">
            <p className="text-green-700 bg-green-50 border border-green-100 rounded-lg px-4 py-3 text-sm">
              {t('requestModal.sent')}
            </p>
            <button type="button" onClick={close} className="mt-4 w-full py-2.5 rounded-lg bg-primary-600 text-white font-semibold">
              {t('requestModal.close')}
            </button>
          </div>
        ) : (
          <>
            {error && <p className="mt-4 text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
            <textarea
              className="mt-4 w-full min-h-[140px] rounded-lg border border-gray-200 px-3 py-2 text-sm"
              placeholder={t('requestModal.briefPlaceholder')}
              aria-label={t('requestModal.briefPlaceholder')}
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
            />
            <div className="mt-4 flex gap-3">
              <button type="button" onClick={close} className="flex-1 py-2.5 rounded-lg border border-gray-200 text-gray-700">
                {t('common.cancel')}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={submit}
                className="flex-1 py-2.5 rounded-lg bg-primary-600 text-white font-semibold disabled:opacity-60"
              >
                {loading ? t('requestModal.sending') : t('requestModal.send')}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
