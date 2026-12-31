'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { Check, ChevronRight, Copy, Link2, X } from 'lucide-react';
import { listRateCards } from '@/api/rateCards';
import { trackFunnelEvent } from '@/lib/analytics';
import {
  parseRateCardStatuses,
  rateCardStepDisplay,
  type RateCardStepDisplay,
} from '@/lib/onboardingRateCard';
import {
  ONBOARDING_CHANGE_EVENT,
  onboardingDismissedKey,
  onboardingSharedKey,
} from '@/lib/onboardingShared';

/**
 * Owner-only setup checklist on the channel page: avatar → bio →
 * published rate card → share link. A draft rate card does not complete
 * its step — brands cannot see it — it prompts to finish and publish. Progress is derived live (profile fields +
 * rate-card list), while dismissal and the "shared" step persist in
 * localStorage, keyed per channel.
 *
 * Browser-only values (origin, localStorage) are read through
 * useSyncExternalStore so the server render and hydration agree — the
 * same pattern profile-view uses for window.location.origin.
 */

const DISMISSED_KEY = onboardingDismissedKey;
const SHARED_KEY = onboardingSharedKey;
/** Same-tab writes don't fire the 'storage' event, so writers broadcast this. */
const STORAGE_EVENT = ONBOARDING_CHANGE_EVENT;

function useLocalStorageFlag(key: string): [boolean, (value: boolean) => void] {
  const value = useSyncExternalStore(
    (onChange) => {
      window.addEventListener('storage', onChange);
      window.addEventListener(STORAGE_EVENT, onChange);
      return () => {
        window.removeEventListener('storage', onChange);
        window.removeEventListener(STORAGE_EVENT, onChange);
      };
    },
    () => window.localStorage.getItem(key) === '1',
    () => false,
  );
  const setValue = useCallback(
    (next: boolean) => {
      if (next) window.localStorage.setItem(key, '1');
      else window.localStorage.removeItem(key);
      window.dispatchEvent(new Event(STORAGE_EVENT));
    },
    [key],
  );
  return [value, setValue];
}

export default function OnboardingChecklist({
  username,
  hasAvatar,
  hasBio,
}: {
  username: string;
  hasAvatar: boolean;
  hasBio: boolean;
}) {
  const { t } = useTranslation();
  const [dismissed, setDismissed] = useLocalStorageFlag(DISMISSED_KEY(username));
  const [shared, setShared] = useLocalStorageFlag(SHARED_KEY(username));
  const [rateCardState, setRateCardState] = useState<RateCardStepDisplay>('loading');
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [copied, setCopied] = useState(false);

  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => '',
  );
  const profileUrl = `${origin}/${username}`;

  // The rate-card step needs the owner's own list, which only the browser
  // can fetch (authenticated /me route). Promise chain, not a sync setState
  // in the effect — the pattern the codebase uses for the same lint rule.
  useEffect(() => {
    let cancelled = false;
    listRateCards()
      .then(({ data }) => {
        // A malformed payload is a failed load ('unknown'), not proof
        // the creator has no card — never prompt "create your first"
        // on a guess.
        if (!cancelled) setRateCardState(rateCardStepDisplay(parseRateCardStatuses(data)));
      })
      .catch(() => {
        if (!cancelled) setRateCardState('unknown');
      });
    return () => {
      cancelled = true;
    };
  }, [loadAttempt]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(profileUrl);
    } catch {
      const input = document.createElement('input');
      input.value = profileUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    setShared(true);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    trackFunnelEvent('channel_shared', { method: 'copy_link', source: 'onboarding_checklist' });
  };

  const steps = [
    {
      done: hasAvatar,
      title: t('onboarding.addPhoto'),
      hint: t('onboarding.addPhotoHint'),
      action: (
        <Link href="/profile" className="text-sm font-medium text-primary-600 hover:text-primary-700">
          {t('onboarding.goToProfile')}
        </Link>
      ),
    },
    {
      done: hasBio,
      title: t('onboarding.writeBio'),
      hint: t('onboarding.writeBioHint'),
      action: (
        <Link href="/profile" className="text-sm font-medium text-primary-600 hover:text-primary-700">
          {t('onboarding.goToProfile')}
        </Link>
      ),
    },
    {
      done: rateCardState === 'published',
      title:
        rateCardState === 'draft'
          ? t('onboarding.publishRateCard')
          : rateCardState === 'loading'
            ? t('onboarding.checkingRateCard')
            : rateCardState === 'unknown'
              ? t('onboarding.rateCardUnknown')
              : t('onboarding.createRateCard'),
      hint:
        rateCardState === 'draft'
          ? t('onboarding.publishRateCardHint')
          : rateCardState === 'loading'
            ? t('onboarding.checkingRateCardHint')
            : rateCardState === 'unknown'
              ? t('onboarding.rateCardUnknownHint')
              : t('onboarding.createRateCardHint'),
      action:
        rateCardState === 'loading' ? null : rateCardState === 'unknown' ? (
          <button
            type="button"
            onClick={() => {
              setRateCardState('loading');
              setLoadAttempt((attempt) => attempt + 1);
            }}
            className="text-sm font-medium text-primary-600 hover:text-primary-700"
          >
            {t('onboarding.retry')}
          </button>
        ) : (
          <Link href="/rate-cards" className="text-sm font-medium text-primary-600 hover:text-primary-700">
            {rateCardState === 'draft' ? t('onboarding.finishAndPublish') : t('onboarding.create')}
          </Link>
        ),
    },
    {
      done: shared,
      title: t('onboarding.sharePage'),
      hint: t('onboarding.sharePageHint'),
      action: (
        <button
          type="button"
          onClick={handleCopyLink}
          className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${
            copied ? 'text-green-700' : 'text-primary-600 hover:text-primary-700'
          }`}
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {copied ? t('onboarding.linkCopied') : t('onboarding.copyLink')}
        </button>
      ),
    },
  ];

  const doneCount = steps.filter((step) => step.done).length;

  // Dismissed, or everything done: the checklist has served its purpose.
  if (dismissed || doneCount === steps.length) return null;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">{t('onboarding.title')}</h2>
          <p className="mt-1 text-sm text-gray-600">{t('onboarding.subtitle')}</p>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label={t('onboarding.dismiss')}
          className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary-600 rounded-full transition-all"
            style={{ width: `${(doneCount / steps.length) * 100}%` }}
          />
        </div>
        <span className="text-xs font-medium text-gray-500 whitespace-nowrap">
          {t('onboarding.stepsDone', { done: doneCount, total: steps.length })}
        </span>
      </div>

      <ul className="mt-4 divide-y divide-gray-100">
        {steps.map((step) => (
          <li key={step.title} className="py-3 first:pt-0 last:pb-0 flex items-center gap-3">
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                step.done ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
              }`}
            >
              {step.done ? <Check className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </span>
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium ${step.done ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
                {step.title}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">{step.hint}</p>
            </div>
            {!step.done && <div className="shrink-0">{step.action}</div>}
          </li>
        ))}
      </ul>

      <p className="mt-4 flex items-center gap-1.5 text-xs text-gray-400">
        <Link2 className="w-3.5 h-3.5" />
        <span className="truncate">{profileUrl}</span>
      </p>
    </div>
  );
}
