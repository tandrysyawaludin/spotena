'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { Sparkles, UserCircle } from 'lucide-react';
import ChannelThemedCard from '@/components/ChannelThemedCard';
import RateCardSnapshotDisplay from '@/components/RateCardSnapshotDisplay';
import { DEMO_PROFILE, demoRateCardContent } from '@/lib/demoChannel';
import { parseChannelTheme } from '@/lib/channel-theme';
import { themeButtonClass, themePageClass, themePageStyle } from '@/lib/channel-theme-render';

/**
 * Read-only demo channel at /demo.
 *
 * Deliberately NOT ChannelView: there is no DB profile to fetch, no owner,
 * and no request modal — the whole point is that a brand (or a creator
 * deciding whether to sign up) can open it without an account and see what
 * a channel plus a rate card looks like. The card itself is shown openly
 * here; on a real channel the prices stay hidden until the creator
 * approves the brand, and the copy says so.
 */
export default function DemoChannelView() {
  const { t } = useTranslation();
  const theme = parseChannelTheme(undefined);
  const initial = DEMO_PROFILE.displayName.charAt(0).toUpperCase();

  return (
    <div className={`min-h-[70vh] rounded-3xl overflow-hidden ${themePageClass(theme)}`} style={themePageStyle(theme)}>
      <div className="max-w-3xl mx-auto px-4 py-10">
        <p className="flex items-start gap-2 text-sm text-violet-800 bg-violet-100 border border-violet-200 rounded-xl px-4 py-3">
          <Sparkles className="w-4 h-4 mt-0.5 shrink-0" />
          <span>
            <span className="font-semibold">{t('demo.bannerTitle')} — </span>
            {t('demo.bannerBody')}
          </span>
        </p>

        <ChannelThemedCard theme={theme} className="mt-6 p-8">
          <div className="flex flex-col sm:flex-row gap-6 items-start">
            <div
              className="w-24 h-24 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${theme.primary_color}22` }}
            >
              <span className="text-4xl font-bold" style={{ color: theme.primary_color }}>
                {initial}
              </span>
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">@{DEMO_PROFILE.username}</h1>
              <p className="text-sm font-medium text-gray-500">{DEMO_PROFILE.displayName}</p>
              <p className="mt-2 text-gray-600 whitespace-pre-wrap">{DEMO_PROFILE.bio}</p>
              <p className="mt-2 text-sm text-gray-500">{DEMO_PROFILE.followers}</p>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">{t('demo.rateCardHeading')}</h2>
            <p className="mt-2 text-sm text-gray-600">{t('demo.rateCardNote')}</p>
            <p className="mt-2 text-sm">
              <Link href="/rate-card-template" className="text-primary-600 font-medium hover:text-primary-700">
                {t('demo.templateLink')}
              </Link>
              {' · '}
              <Link href="/rate-calculator" className="text-primary-600 font-medium hover:text-primary-700">
                {t('demo.calculatorLink')}
              </Link>
            </p>
            <div className="mt-4">
              <RateCardSnapshotDisplay
                snapshot={{
                  title: t('demo.rateCardTitle'),
                  currency: 'IDR',
                  content: demoRateCardContent(),
                }}
              />
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">{t('demo.collaborateTitle')}</h2>
            <p className="mt-2 text-sm text-gray-600">{t('demo.collaborateBody')}</p>
            <div className="mt-4">
              <Link href="/register" className={themeButtonClass(theme)}>
                {t('demo.claimCta')}
              </Link>
            </div>
            <p className="mt-3 text-sm text-gray-500">{t('demo.claimHint')}</p>
          </div>
        </ChannelThemedCard>

        <p className="mt-6 text-center text-sm text-gray-500">
          <UserCircle className="inline w-4 h-4 mr-1 align-text-bottom" />
          {t('demo.footerNote')}{' '}
          <Link href="/" className="text-primary-600 font-medium hover:text-primary-700">
            {t('demo.backHome')}
          </Link>
        </p>
      </div>
    </div>
  );
}
