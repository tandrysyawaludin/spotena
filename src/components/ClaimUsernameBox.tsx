'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';

import { sanitizeUsernameCandidate, usernameCandidateError } from '@/lib/username';

/**
 * Homepage hero claim box (Phase 1 wedge): type a name, see the live
 * `spotena.com/[name]` preview in the input itself, and land on
 * /register with the name pre-filled. Availability is checked server-side
 * when the account is created — this box enforces the username shape and
 * rejects reserved app routes before signup starts.
 */
export default function ClaimUsernameBox() {
  const { t } = useTranslation();
  const router = useRouter();
  const [name, setName] = useState('');
  const sanitized = sanitizeUsernameCandidate(name);
  const candidateError = usernameCandidateError(sanitized);
  const isValid = candidateError === null;
  const showError = name.length > 0 && !isValid;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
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
            aria-invalid={showError}
            maxLength={32}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="w-full min-w-0 bg-transparent text-gray-900 text-base font-semibold outline-none placeholder:text-gray-400 placeholder:font-normal"
          />
        </label>
        <button
          type="submit"
          disabled={!isValid}
          className={`inline-flex items-center justify-center gap-2 font-semibold px-6 py-3 rounded-xl transition-colors ${
            isValid
              ? 'bg-primary-600 text-white hover:bg-primary-700'
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
        >
          {t('home.claimButton')}
          <ArrowRight className="w-5 h-5" />
        </button>
      </form>
      <p className="mt-3 text-sm text-primary-100">
        {showError
          ? t(candidateError === 'reserved' ? 'home.claimReserved' : 'home.claimTooShort')
          : t('home.claimHint')}
      </p>
    </div>
  );
}
