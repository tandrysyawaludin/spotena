'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { getBrandProfile } from '@/api/brand';
import { useAuth } from '@/components/auth-provider';
import {
  showCompleteProfileBanner,
  verificationStatusDisplay,
} from '@/lib/brandDashboardState';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

export default function BrandDashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [completion, setCompletion] = useState('');
  const [verificationStatus, setVerificationStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [message, setMessage] = useState('');

  // Promise chains: setState stays in callbacks, never synchronous in effect.
  const fetchProfile = () => getBrandProfile()
    .then(({ data }) => {
      setLoadFailed(false);
      setCompletion(data.completion ?? '');
      setVerificationStatus(data.verification_status ?? '');
    })
    .catch(() => setLoadFailed(true))
    .finally(() => setLoading(false));
  const load = () => { setLoading(true); void fetchProfile(); };

  useEffect(() => { void fetchProfile(); }, []);

  const resend = async () => {
    setMessage('');
    if (!user?.email) {
      setMessage(t('brandDashboard.resendError'));
      return;
    }
    const { error } = await getSupabaseBrowserClient().auth.resend({
      type: 'signup',
      email: user.email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?role=brand&next=${encodeURIComponent('/brand/dashboard')}`,
      },
    });
    setMessage(error ? t('brandDashboard.resendError') : t('brandDashboard.resendSent'));
  };

  const unverified = !user?.email_verified_at;
  const statusDisplay = verificationStatusDisplay({ loading, loadFailed, verificationStatus });
  const statusText = statusDisplay.kind === 'known'
    ? statusDisplay.status
    : t(statusDisplay.kind === 'loading' ? 'brandDashboard.statusLoading' : 'brandDashboard.statusUnknown');

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">{t('brandDashboard.title')}</h1>

      {unverified && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-semibold">{t('brandDashboard.verifyEmailTitle')}</p>
          <button type="button" onClick={resend} className="mt-2 text-primary-700 font-medium underline">
            {t('brandDashboard.resend')}
          </button>
          {message && <p className="mt-2">{message}</p>}
        </div>
      )}

      {loadFailed && (
        <p className="flex flex-wrap items-center gap-3 text-sm text-red-600">
          {t('brandDashboard.loadError')}
          <button type="button" onClick={() => load()} disabled={loading} className="font-semibold underline disabled:opacity-60">
            {t('brandDashboard.retry')}
          </button>
        </p>
      )}

      {showCompleteProfileBanner({ loading, loadFailed, completion }) && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
          {t('brandDashboard.completeProfile')}
          <Link href="/brand/profile" className="ml-2 font-semibold text-primary-700">{t('brandDashboard.completeProfileAction')}</Link>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        <DashCard title={t('brandDashboard.myProfile')} desc={t('brandDashboard.myProfileDesc')} href="/brand/profile" />
        <DashCard title={t('brandDashboard.requests')} desc={t('brandDashboard.requestsDesc')} href="/brand/requests" />
        <DashCard title={t('brandDashboard.getVerified')} desc={t('brandDashboard.status', { status: statusText })} href="/brand/verification" />
      </div>
    </div>
  );
}

function DashCard({ title, desc, href }: { title: string; desc: string; href: string }) {
  return (
    <Link href={href} className="block rounded-2xl border border-gray-100 bg-white p-5 shadow-sm hover:border-primary-200">
      <h2 className="font-semibold text-gray-900">{title}</h2>
      <p className="mt-1 text-sm text-gray-600">{desc}</p>
    </Link>
  );
}
