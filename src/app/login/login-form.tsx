'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Trans, useTranslation } from 'react-i18next';

import api, { ApiError } from '@/api/client';
import { useAuth } from '@/components/auth-provider';
import GoogleSignInButton, { isGoogleSignInConfigured } from '@/components/GoogleSignInButton';
import RoleToggle from '@/components/RoleToggle';
import CuteMascotIllustration from '@/components/illustrations/CuteMascotIllustration';
import {
  defaultHomeForRole,
  parseAccountRole,
  setActiveRole,
  type AccountRole,
} from '@/lib/accountRole';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

const AUTH_ERROR_FALLBACKS: Record<string, string> = {
  missing_code: 'Sign-in did not complete. Please try again.',
  exchange_failed: 'Could not finish signing in. Please try again.',
  callback_failed: 'Something went wrong after sign-in. Please try again.',
};

function safeNext(raw: string | null, role: AccountRole) {
  if (raw && raw.startsWith('/') && !raw.startsWith('//')) return raw;
  return defaultHomeForRole(role);
}

export default function LoginForm() {
  const { t } = useTranslation();
  const params = useSearchParams();
  const router = useRouter();
  const { refreshUser } = useAuth();
  const role = parseAccountRole(params.get('role'));
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const rawNext = params.get('next');
  const next = safeNext(rawNext, role);
  const callbackError = params.get('error');
  const callbackMessage = callbackError
    ? t(`auth.errors.${callbackError}`, {
        defaultValue: AUTH_ERROR_FALLBACKS[callbackError] ?? 'Sign-in failed. Please try again.',
      })
    : '';

  const setRole = (nextRole: AccountRole) => {
    const nextParams = new URLSearchParams(params.toString());
    nextParams.set('role', nextRole);
    router.replace(`/login?${nextParams.toString()}`);
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { error: signInError } = await getSupabaseBrowserClient().auth.signInWithPassword({
        email,
        password,
      });
      if (signInError) {
        setError(signInError.message || t('auth.invalidCredentials'));
        return;
      }
      setActiveRole(role);
      await api.post('/auth/provision', { role });
      await refreshUser();
      router.replace(next);
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.response.data.error : undefined;
      setError(msg || t('auth.invalidCredentials'));
    } finally {
      setLoading(false);
    }
  };

  const visibleError = error || callbackMessage;

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-6 sm:py-10">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8 space-y-5 overflow-x-hidden">
          <div className="text-center">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{t('auth.loginTitle')}</h1>
            <p className="mt-1 text-sm text-gray-600">{t('auth.signInHeading')}</p>
          </div>

          <RoleToggle role={role} onChange={setRole} />

          <div className="rounded-xl bg-gradient-to-b from-primary-50/80 to-gray-50 border border-primary-100/60 p-3 sm:p-4">
            <CuteMascotIllustration surface="onCard" pose="welcome" className="w-full h-auto max-h-[180px] sm:max-h-[200px] mx-auto" />
          </div>

          {visibleError && (
            <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg">{visibleError}</div>
          )}

          <form onSubmit={handleEmailLogin} className="space-y-3">
            <input
              type="email"
              required
              placeholder={role === 'brand' ? t('auth.workEmail') : t('auth.email')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
            />
            <input
              type="password"
              required
              placeholder={t('auth.password')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-primary-600 text-white font-semibold disabled:opacity-60"
            >
              {loading ? t('auth.signingIn') : t('auth.signInWithEmail')}
            </button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-gray-500">{t('auth.or')}</span>
            </div>
          </div>

          {!isGoogleSignInConfigured() ? (
            <p className="text-center text-sm text-red-600">{t('auth.googleNotConfigured')}</p>
          ) : (
            <div className={`w-full ${loading ? 'opacity-50 pointer-events-none' : ''}`}>
              <GoogleSignInButton role={role} next={next} />
            </div>
          )}

          <p className="text-xs text-gray-500 text-center leading-relaxed">
            <Trans
              i18nKey="auth.loginLegalDisclaimer"
              components={{
                1: <Link href="/legal/user-agreement" className="text-primary-600 hover:text-primary-700 underline underline-offset-2" />,
                2: <Link href="/legal/privacy" className="text-primary-600 hover:text-primary-700 underline underline-offset-2" />,
                3: <Link href="/legal/cookies" className="text-primary-600 hover:text-primary-700 underline underline-offset-2" />,
              }}
            />
          </p>
          <p className="text-center text-sm text-gray-600">
            {t('auth.newHere')}{' '}
            <Link
              href={`/register?role=${role}${rawNext ? `&next=${encodeURIComponent(rawNext)}` : ''}`}
              className="text-primary-600 font-medium hover:text-primary-700"
            >
              {t('auth.createAccount')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
