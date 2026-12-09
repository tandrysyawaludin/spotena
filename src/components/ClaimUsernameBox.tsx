'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';

import {
  parseUsernameAvailability,
  sanitizeUsernameCandidate,
  usernameCandidateError,
  type UsernameAvailability,
} from '@/lib/username';

/**
 * Homepage hero claim box (Phase 1 wedge): type a name, see the live
 * `spotena.com/[name]` preview in the input itself, and land on
 * /register with the name pre-filled. The box enforces the username shape,
 * rejects reserved app routes, and checks live availability (debounced)
 * before signup starts, so a taken name is caught here instead of after
 * the auth account exists. The check is advisory: if it cannot be trusted
 * (network error, malformed reply) signup proceeds and provision decides.
 */
export default function ClaimUsernameBox() {
  const { t } = useTranslation();
  const router = useRouter();
  const [name, setName] = useState('');
  const sanitized = sanitizeUsernameCandidate(name);
  const candidateError = usernameCandidateError(sanitized);
  const isValid = candidateError === null;
  const showError = name.length > 0 && !isValid;
  // Keyed by candidate so editing the name instantly invalidates the old
  // answer without a synchronous setState in the effect below.
  const [checked, setChecked] = useState<{
    candidate: string;
    status: UsernameAvailability | 'unknown';
  } | null>(null);
  const availability =
    checked && checked.candidate === sanitized ? checked.status : null;
  const isChecking = isValid && availability === null;
  const isTaken = availability === 'taken';
  const canSubmit = isValid && !isChecking && !isTaken;

  useEffect(() => {
    if (!isValid) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(
        `/api/v1/username-availability?username=${encodeURIComponent(sanitized)}`,
        { signal: controller.signal },
      )
        .then((res) => (res.ok ? res.json() : null))
        .then((payload: unknown) => {
          const status = parseUsernameAvailability(payload, sanitized);
          setChecked({ candidate: sanitized, status: status ?? 'unknown' });
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setChecked({ candidate: sanitized, status: 'unknown' });
          }
        });
    }, 400);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [isValid, sanitized]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    router.push(`/register?role=influencer&username=${encodeURIComponent(sanitized)}`);
  };

  return (
    <div className="mt-8 md:mt-10 w-full max-w-xl mx-auto md:mx-0">
      <form
        onSubmit={submit}
        className="bg-white rounded-2xl p-2 shadow-lg flex flex-col sm:flex-row gap-2"
      >
        <label className="flex-1 flex items-center gap-1 px-3 py-2 min-w-0">
          <span className="text-gray-400 text-sm font-medium shrink-0">spotena.com/</span>
          <span className="sr-only">{t('home.claimLabel')}</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('home.claimPlaceholder')}
            aria-label={t('home.claimLabel')}
            aria-invalid={showError || isTaken}
            maxLength={32}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="w-full min-w-0 bg-transparent text-gray-900 text-base font-semibold outline-none placeholder:text-gray-400 placeholder:font-normal"
          />
        </label>
        <button
          type="submit"
          disabled={!canSubmit}
          className={`inline-flex items-center justify-center gap-2 font-semibold px-6 py-3 rounded-xl transition-colors ${
            canSubmit
              ? 'bg-primary-600 text-white hover:bg-primary-700'
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
        >
          {t('home.claimButton')}
          <ArrowRight className="w-5 h-5" />
        </button>
      </form>
      <p className="mt-3 text-sm text-primary-100" aria-live="polite">
        {showError
          ? t(candidateError === 'reserved' ? 'home.claimReserved' : 'home.claimTooShort')
          : isTaken
            ? t('home.claimTaken')
            : availability === 'available'
              ? t('home.claimAvailable')
              : isChecking
                ? t('home.claimChecking')
                : t('home.claimHint')}
      </p>
    </div>
  );
}
