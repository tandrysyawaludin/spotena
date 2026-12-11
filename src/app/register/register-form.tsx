'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Trans, useTranslation } from 'react-i18next';

import api, { ApiError } from '@/api/client';
import { useAuth } from '@/components/auth-provider';
import GoogleSignInButton, { isGoogleSignInConfigured } from '@/components/GoogleSignInButton';
import { trackFunnelEvent } from '@/lib/analytics';
import {
  canonicalizeUsernameCandidate,
  sanitizeUsernameCandidate,
  usernameCandidateError,
} from '@/lib/username';
import RoleToggle from '@/components/RoleToggle';
import { useUsernameAvailability } from '@/components/useUsernameAvailability';
import UsernameSuggestions from '@/components/UsernameSuggestions';
import {
  defaultHomeForRole,
  parseAccountRole,
  setActiveRole,
  type AccountRole,
} from '@/lib/accountRole';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

function safeNext(raw: string | null, role: AccountRole) {
  if (raw && raw.startsWith('/') && !raw.startsWith('//')) return raw;
  return defaultHomeForRole(role);
}

export default function RegisterForm() {
  const { t } = useTranslation();
  const params = useSearchParams();
  const router = useRouter();
  const { refreshUser } = useAuth();
  const role = parseAccountRole(params.get('role'));
  const next = safeNext(params.get('next'), role);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  // Pre-filled from the homepage claim box (?username=...); sanitized to the
  // server username shape. Empty when absent or invalid — the field stays
  // optional and provision falls back to auto-allocation.
  const [influencerForm, setInfluencerForm] = useState({
    full_name: '', email: '', password: '',
    username: sanitizeUsernameCandidate(params.get('username') ?? ''),
  });
  const [brandForm, setBrandForm] = useState({
    full_name: '', email: '', password: '', company_name: '', company_type: '',
    industry: '', phone: '', website: '', description: '', company_size: '',
  });
  const usernameCandidate = canonicalizeUsernameCandidate(influencerForm.username);
  const usernameError =
    role === 'influencer' && usernameCandidate
      ? usernameCandidateError(usernameCandidate)
      : null;
  // Same live check as the homepage claim box: a name typed or edited here
  // (or taken since the claim box checked it) is caught before signup, not
  // at provision after the auth account exists. Empty stays optional, and
  // an untrusted answer ('unknown') never blocks — provision decides.
  const usernameAvailability = useUsernameAvailability(
    usernameCandidate,
    role === 'influencer' && Boolean(usernameCandidate) && !usernameError,
  );
  const usernameChecking =
    role === 'influencer' &&
    Boolean(usernameCandidate) &&
    !usernameError &&
    usernameAvailability === null;
  const usernameTaken = usernameAvailability === 'taken';

  const validateUsernameForSignup = () => {
    if (usernameError) {
      setError(
        t(
          usernameError === 'reserved'
            ? 'register.usernameReserved'
            : 'register.usernameInvalid',
        ),
      );
      return false;
    }
    if (usernameTaken || usernameChecking) {
      setError(
        t(usernameTaken ? 'register.usernameTaken' : 'register.usernameChecking'),
      );
      return false;
    }
    return true;
  };

  const setRole = (nextRole: AccountRole) => {
    const nextParams = new URLSearchParams(params.toString());
    nextParams.set('role', nextRole);
    router.replace(`/register?${nextParams.toString()}`);
  };

  const finishSession = async () => {
    setActiveRole(role);
    try {
      await api.post('/auth/provision', { role });
    } catch (err: unknown) {
      if (err instanceof ApiError && err.status === 409) {
        setError(err.response.data.error || 'That username is taken.');
        return;
      }
      const msg = err instanceof ApiError ? err.response.data.error : undefined;
      setError(msg || t('register.failed'));
      return;
    }
    await refreshUser();
    trackFunnelEvent('signup_completed', { role, method: 'email' });
    router.replace(next);
  };

  const signUp = async (
    email: string,
    password: string,
    metadata: Record<string, string>,
  ) => {
    trackFunnelEvent('signup_started', { role, method: 'email' });
    const { data, error: signUpError } = await getSupabaseBrowserClient().auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?role=${role}&next=${encodeURIComponent(next)}`,
        data: metadata,
      },
    });
    if (signUpError) {
      setError(signUpError.message || t('register.failed'));
      return;
    }
    if (data.session) {
      await finishSession();
      return;
    }
    setEmailSent(true);
  };

  const submitInfluencer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateUsernameForSignup()) return;
    setLoading(true);
    setError('');
    setEmailSent(false);
    try {
      await signUp(influencerForm.email, influencerForm.password, {
        full_name: influencerForm.full_name,
        username: usernameCandidate,
      });
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.response.data.error : undefined;
      setError(msg || t('register.failed'));
    } finally {
      setLoading(false);
    }
  };

  const submitBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setEmailSent(false);
    try {
      await signUp(brandForm.email, brandForm.password, {
        full_name: brandForm.full_name,
        company_name: brandForm.company_name,
        company_type: brandForm.company_type,
        industry: brandForm.industry,
        phone: brandForm.phone,
        website: brandForm.website,
        description: brandForm.description,
        company_size: brandForm.company_size,
      });
    } catch (err: unknown) {
      const msg = err instanceof ApiError ? err.response.data.error : undefined;
      setError(msg || t('register.failed'));
    } finally {
      setLoading(false);
    }
  };

  const onBrandChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setBrandForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const googleBlock = (
    <>
      {!isGoogleSignInConfigured() ? (
        <p className="text-center text-sm text-red-600">{t('auth.googleNotConfigured')}</p>
      ) : (
        <div className={loading ? 'opacity-50 pointer-events-none' : ''}>
          <GoogleSignInButton
            role={role}
            next={next}
            username={
              role === 'influencer' &&
              usernameCandidate &&
              !usernameError &&
              !usernameTaken &&
              !usernameChecking
                ? usernameCandidate
                : undefined
            }
            onBeforeSignIn={validateUsernameForSignup}
            onSignInStart={() => trackFunnelEvent('signup_started', { role, method: 'google' })}
          />
        </div>
      )}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-200" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white px-2 text-gray-500">{t('auth.or')}</span>
        </div>
      </div>
    </>
  );

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900">{t('register.title')}</h1>
      <p className="mt-2 text-sm text-gray-600">
        {role === 'brand' ? t('register.subtitleBrand') : t('register.subtitleInfluencer')}
      </p>

      <div className="mt-4 max-w-md">
        <RoleToggle role={role} onChange={setRole} />
      </div>

      <div className="mt-6 space-y-4 bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
        {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
        {emailSent ? (
          <p className="text-sm text-green-700 bg-green-50 rounded-lg px-3 py-2">
            {t('register.checkEmail', {
              defaultValue: 'Check your email to confirm your account before signing in.',
            })}
          </p>
        ) : (
          <>
            {googleBlock}

            {role === 'influencer' ? (
              <form onSubmit={submitInfluencer} className="space-y-4">
                <input type="text" placeholder={t('register.fullName')} value={influencerForm.full_name} onChange={(e) => setInfluencerForm((f) => ({ ...f, full_name: e.target.value }))} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" />
                <input type="email" required placeholder={t('register.email')} value={influencerForm.email} onChange={(e) => setInfluencerForm((f) => ({ ...f, email: e.target.value }))} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" />
                <input type="password" required minLength={8} placeholder={t('register.password')} value={influencerForm.password} onChange={(e) => setInfluencerForm((f) => ({ ...f, password: e.target.value }))} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" />
                <div>
                  <input type="text" placeholder={t('register.usernameOptional')} value={influencerForm.username} onChange={(e) => setInfluencerForm((f) => ({ ...f, username: e.target.value }))} aria-invalid={Boolean(usernameError) || usernameTaken} aria-describedby="register-username-status" autoCapitalize="none" autoCorrect="off" spellCheck={false} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" />
                  <p id="register-username-status" aria-live="polite" className={`mt-1 text-xs ${usernameTaken || usernameError ? 'text-red-600' : 'text-gray-500'}`}>
                    {usernameError
                      ? t(usernameError === 'reserved' ? 'register.usernameReserved' : 'register.usernameInvalid')
                      : usernameTaken
                        ? t('register.usernameTaken')
                        : usernameAvailability === 'available'
                          ? t('register.usernameAvailable')
                          : usernameChecking
                            ? t('register.usernameChecking')
                            : ''}
                  </p>
                  {usernameTaken && (
                    <UsernameSuggestions
                      candidate={usernameCandidate}
                      label={t('register.usernameSuggestions')}
                      variant="light"
                      onPick={(username) =>
                        setInfluencerForm((f) => ({ ...f, username }))
                      }
                    />
                  )}
                </div>
                <button type="submit" disabled={loading || usernameTaken || usernameChecking} className="w-full py-2.5 rounded-lg bg-primary-600 text-white font-semibold disabled:opacity-60">
                  {loading ? t('register.creating') : t('register.createInfluencer')}
                </button>
              </form>
            ) : (
              <form onSubmit={submitBrand} className="space-y-4">
                {([
                  { name: 'full_name', label: t('register.fullName'), type: 'text', required: true },
                  { name: 'email', label: t('register.workEmail'), type: 'email', required: true },
                  { name: 'password', label: t('register.passwordShort'), type: 'password', required: true },
                  { name: 'company_name', label: t('register.companyName'), type: 'text', required: true },
                  { name: 'company_type', label: t('register.companyType'), type: 'text', required: true },
                  { name: 'industry', label: t('register.industry'), type: 'text', required: true },
                  { name: 'phone', label: t('register.phone'), type: 'text', required: true },
                  { name: 'website', label: t('register.website'), type: 'url', required: false },
                  { name: 'company_size', label: t('register.companySize'), type: 'text', required: false },
                ] as const).map(({ name, label, type, required }) => (
                  <div key={name}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                    <input name={name} type={type} required={required} value={brandForm[name]} onChange={onBrandChange} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" />
                  </div>
                ))}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('register.companyDescription')}</label>
                  <textarea name="description" value={brandForm.description} onChange={onBrandChange} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm min-h-[80px]" />
                </div>
                <button type="submit" disabled={loading} className="w-full py-2.5 rounded-lg bg-primary-600 text-white font-semibold disabled:opacity-60">
                  {loading ? t('register.creating') : t('register.createBrand')}
                </button>
              </form>
            )}
          </>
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
      </div>

      <p className="mt-4 text-sm text-center text-gray-600">
        {t('register.alreadyHaveAccount')}{' '}
        <Link href={`/login?role=${role}`} className="text-primary-600 font-medium">
          {t('register.logIn')}
        </Link>
      </p>
    </div>
  );
}
