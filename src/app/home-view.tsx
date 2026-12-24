'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Sparkles,
  Eye,
  Shield,
  ShieldCheck,
  Filter,
  Users,
  AlertTriangle,
  UserCircle,
  FileText,
} from 'lucide-react';
import FeatureGuide from '@/components/FeatureGuide';
import ClaimUsernameBox from '@/components/ClaimUsernameBox';
import CuteMascotIllustration from '@/components/illustrations/CuteMascotIllustration';
import ScamBlockDemo from '@/components/ScamBlockDemo';
import type { LucideIcon } from 'lucide-react';

function FeatureDetail({
  icon: Icon,
  title,
  subtitle,
  points,
  preview,
  reverse,
  accent,
}: {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  points: string[];
  preview: React.ReactNode;
  reverse?: boolean;
  accent: { bg: string; icon: string; border: string };
}) {
  return (
    <div
      className={`grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center ${
        reverse ? 'md:[&>div:first-child]:order-2' : ''
      }`}
    >
      <div>
        <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl ${accent.bg} mb-4`}>
          <Icon className={`w-6 h-6 ${accent.icon}`} />
        </div>
        <h3 className="text-2xl font-bold text-gray-900">{title}</h3>
        <p className="mt-3 text-gray-600 leading-relaxed">{subtitle}</p>
        <ul className="mt-5 space-y-3">
          {points.map((point) => (
            <li key={point} className="flex gap-3 text-sm text-gray-600 leading-relaxed">
              <span className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${accent.icon.replace('text-', 'bg-')}`} />
              {point}
            </li>
          ))}
        </ul>
      </div>
      <div className={`rounded-2xl border ${accent.border} bg-white p-6 shadow-sm`}>{preview}</div>
    </div>
  );
}

function MoreFeatureCard({
  icon: Icon,
  title,
  subtitle,
  points,
  accent,
}: {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  points: string[];
  accent: { bg: string; icon: string; border: string };
}) {
  return (
    <div className={`rounded-2xl border ${accent.border} bg-white p-6 shadow-sm`}>
      <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl ${accent.bg} mb-4`}>
        <Icon className={`w-6 h-6 ${accent.icon}`} />
      </div>
      <h3 className="text-xl font-bold text-gray-900">{title}</h3>
      <p className="mt-2 text-gray-600 leading-relaxed">{subtitle}</p>
      <ul className="mt-4 space-y-2.5">
        {points.map((point) => (
          <li key={point} className="flex gap-3 text-sm text-gray-600 leading-relaxed">
            <span className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${accent.icon.replace('text-', 'bg-')}`} />
            {point}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Home() {
  const { t, i18n } = useTranslation();
  const guides: [string, string][] = [
    ['/rate-card-template', t('home.guideTemplate')],
    ['/rate-calculator', t('home.guideCalculator')],
    ['/rate-card-guide', t('home.guideRateCard')],
    ['/how-much-to-charge', t('home.guideCharge')],
    [
      i18n.language.startsWith('id') ? '/harga-endorsement-instagram' : '/rate-card-screenshot',
      t('home.guideScreenshot'),
    ],
  ];


  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iYSIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVHJhbnNmb3JtPSJyb3RhdGUoNDUpIj48cGF0aCBkPSJNLTEwIDMwaDYwdjJILTEweiIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNhKSIvPjwvc3ZnPg==')] opacity-50" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 lg:py-20 relative">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10 lg:gap-12 items-center">
            <div className="text-center md:text-left max-w-xl mx-auto md:mx-0">
              <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide bg-white/15 border border-white/20 text-white rounded-full px-2.5 py-1">
                <Sparkles className="w-3 h-3" /> {t('home.heroBadge')}
              </span>
              <h1 className="mt-4 text-4xl md:text-5xl xl:text-6xl font-extrabold tracking-tight">
                {t('home.title')}
              </h1>
              <p className="mt-5 md:mt-6 text-lg md:text-xl text-primary-100 max-w-xl mx-auto md:mx-0">
                {t('home.subtitle')}
              </p>
              <ClaimUsernameBox />
              <p className="mt-4 text-sm text-primary-100">
                <Link href="/demo" className="underline underline-offset-2 hover:text-white">
                  {t('home.viewDemoChannel')}
                </Link>
                {' · '}
                <Link href="/live" className="underline underline-offset-2 hover:text-white">
                  {t('home.browseLive')}
                </Link>
              </p>
            </div>
            <div className="w-full flex justify-center md:justify-end">
              <div className="w-full max-w-[380px] md:max-w-[420px] drop-shadow-2xl">
                <CuteMascotIllustration surface="onPurple" pose="messages" className="w-full h-auto" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform overview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900">{t('home.platformTitle')}</h2>
          <p className="mt-3 text-gray-500 max-w-2xl mx-auto">{t('home.platformSubtitle')}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {([
            { icon: UserCircle, titleKey: 'home.platformChannelTitle', descKey: 'home.platformChannelDesc', bg: 'bg-violet-100', color: 'text-violet-700' },
            { icon: FileText, titleKey: 'home.platformFundingTitle', descKey: 'home.platformFundingDesc', bg: 'bg-rose-100', color: 'text-rose-700' },
          ] as const).map(({ icon: Icon, titleKey, descKey, bg, color }) => (
            <div key={titleKey} className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow">
              <div className={`w-12 h-12 rounded-xl ${bg} flex items-center justify-center mb-4`}>
                <Icon className={`w-6 h-6 ${color}`} />
              </div>
              <h3 className="font-semibold text-gray-900">{t(titleKey)}</h3>
              <p className="mt-2 text-sm text-gray-500 leading-relaxed">{t(descKey)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Channel page — explained (the rate-card story stays the headline;
          the rate-card and brand-request details are folded into the compact
          section near the bottom of the page) */}
      <section className="bg-gray-50 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
          <div className="space-y-20 md:space-y-24">
            <FeatureDetail
              icon={UserCircle}
              title={t('home.channelDetailTitle')}
              subtitle={t('home.channelDetailSubtitle')}
              points={[t('home.channelPoint1'), t('home.channelPoint2'), t('home.channelPoint3')]}
              preview={
                <div className="space-y-4">
                  <p className="text-xs font-mono text-violet-600 bg-violet-50 px-3 py-2 rounded-lg">
                    spotena.com/you
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-violet-200" />
                    <div>
                      <p className="font-semibold text-gray-900">@username</p>
                      <p className="text-xs text-gray-500">{t('home.channelPreviewBio')}</p>
                    </div>
                  </div>
                  <div className="h-24 rounded-xl bg-gray-100 flex items-center justify-center text-xs text-gray-400">
                    {t('home.channelPreviewLive')}
                  </div>
                </div>
              }
              accent={{ bg: 'bg-violet-100', icon: 'text-violet-700', border: 'border-violet-100' }}
            />
          </div>
        </div>
      </section>

      {/* Live chat — signature feature intro */}
      <section className="bg-gray-50 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-14 text-center">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide bg-primary-100 text-primary-800 rounded-full px-2.5 py-1">
            {t('home.liveChatSectionBadge')}
          </span>
          <h2 className="mt-4 text-3xl font-bold text-gray-900">{t('home.liveChatSectionTitle')}</h2>
          <p className="mt-3 text-gray-600 max-w-2xl mx-auto leading-relaxed">{t('home.liveChatSectionSubtitle')}</p>
        </div>
      </section>

      {/* Live chat differentiators */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900">{t('home.whyTitle')}</h2>
          <p className="mt-3 text-gray-500 max-w-2xl mx-auto">{t('home.whySubtitle')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {([
            { icon: Shield, titleKey: 'home.feature1Title', descKey: 'home.feature1Desc', bg: 'bg-amber-100', color: 'text-amber-700' },
            { icon: Filter, titleKey: 'home.feature2Title', descKey: 'home.feature2Desc', bg: 'bg-emerald-100', color: 'text-emerald-700' },
            { icon: Users, titleKey: 'home.feature3Title', descKey: 'home.feature3Desc', bg: 'bg-primary-100', color: 'text-primary-700' },
          ] as const).map(({ icon: Icon, titleKey, descKey, bg, color }) => (
            <div key={titleKey} className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow">
              <div className={`w-12 h-12 rounded-xl ${bg} flex items-center justify-center mb-4`}>
                <Icon className={`w-6 h-6 ${color}`} />
              </div>
              <h3 className="font-semibold text-gray-900">{t(titleKey)}</h3>
              <p className="mt-2 text-sm text-gray-500 leading-relaxed">{t(descKey)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Scam-block walkthrough */}
      <section className="bg-gradient-to-b from-amber-50 via-white to-white border-y border-amber-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
          <div className="text-center mb-12 max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide bg-amber-100 text-amber-800 rounded-full px-2.5 py-1">
              <Sparkles className="w-3 h-3" /> {t('home.scamFeatureBadge')}
            </span>
            <h2 className="mt-4 text-3xl md:text-4xl font-bold text-gray-900">
              {t('home.scamFeatureTitle')}
            </h2>
            <p className="mt-3 text-gray-600 leading-relaxed">
              {t('home.scamFeatureSubtitle')}
            </p>
          </div>

          <div className="mb-14">
            <ScamBlockDemo />
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {([
              { n: '1', icon: AlertTriangle, titleKey: 'home.scamStep1Title', descKey: 'home.scamStep1Desc' },
              { n: '2', icon: Shield, titleKey: 'home.scamStep2Title', descKey: 'home.scamStep2Desc' },
              { n: '3', icon: Filter, titleKey: 'home.scamStep3Title', descKey: 'home.scamStep3Desc' },
              { n: '4', icon: ShieldCheck, titleKey: 'home.scamStep4Title', descKey: 'home.scamStep4Desc' },
            ] as const).map(({ n, icon: Icon, titleKey, descKey }) => (
              <li
                key={n}
                className="relative bg-white rounded-2xl border border-amber-200 shadow-sm p-5 flex flex-col"
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-amber-600 text-white text-sm font-bold">
                    {n}
                  </span>
                  <Icon className="w-5 h-5 text-amber-700" />
                </div>
                <h3 className="font-semibold text-gray-900">{t(titleKey)}</h3>
                <p className="mt-1.5 text-sm text-gray-600 leading-relaxed">
                  {t(descKey)}
                </p>
              </li>
            ))}
          </ol>

          <p className="mt-8 text-center text-xs text-gray-500 max-w-2xl mx-auto leading-relaxed">
            {t('home.scamFeatureFootnote')}
          </p>
        </div>
      </section>

      {/* Quickstart */}
      <section className="bg-gray-50 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">{t('home.howItWorks')}</h2>
            <p className="mt-3 text-gray-500 max-w-xl mx-auto">{t('home.howItWorksSubtitle')}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {([
              { step: '1', titleKey: 'home.step1Title', descKey: 'home.step1Desc' },
              { step: '2', titleKey: 'home.step2Title', descKey: 'home.step2Desc' },
              { step: '3', titleKey: 'home.step3Title', descKey: 'home.step3Desc' },
            ] as const).map(({ step, titleKey, descKey }) => (
              <div key={step} className="text-center">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary-600 text-white text-base font-bold">
                  {step}
                </div>
                <h3 className="mt-3 text-lg font-semibold text-gray-900">{t(titleKey)}</h3>
                <p className="mt-2 text-gray-500 text-sm leading-relaxed">{t(descKey)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Rate-card + brand-request details, folded down below the
          rate-card story (homepage trim) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-900">{t('home.moreWaysTitle')}</h2>
          <p className="mt-3 text-gray-500 max-w-2xl mx-auto">{t('home.moreWaysSubtitle')}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <MoreFeatureCard
            icon={FileText}
            title={t('home.fundingDetailTitle')}
            subtitle={t('home.fundingDetailSubtitle')}
            points={[t('home.fundingPoint1'), t('home.fundingPoint2'), t('home.fundingPoint3')]}
            accent={{ bg: 'bg-rose-100', icon: 'text-rose-700', border: 'border-rose-100' }}
          />
          <MoreFeatureCard
            icon={ShieldCheck}
            title={t('home.videoDetailTitle')}
            subtitle={t('home.videoDetailSubtitle')}
            points={[t('home.videoPoint1'), t('home.videoPoint2'), t('home.videoPoint3')]}
            accent={{ bg: 'bg-amber-100', icon: 'text-amber-700', border: 'border-amber-100' }}
          />
        </div>
      </section>

      <FeatureGuide variant="index" />

      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-gray-900 text-center">{t('home.faqTitle')}</h2>
        <dl className="mt-8 space-y-6">
          {([
            ['home.faq1q', 'home.faq1a'],
            ['home.faq2q', 'home.faq2a'],
            ['home.faq3q', 'home.faq3a'],
            ['home.faq4q', 'home.faq4a'],
          ] as const).map(([q, a]) => (
            <div key={q}>
              <dt className="text-lg font-semibold text-gray-900">{t(q)}</dt>
              <dd className="mt-2 text-gray-600 leading-relaxed">{t(a)}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <h2 className="text-2xl font-bold text-gray-900 text-center">{t('home.guidesTitle')}</h2>
        <ul className="mt-6 space-y-3 text-center">
          {guides.map(([href, label]) => (
            <li key={href}>
              <Link href={href} className="text-primary-600 font-medium hover:text-primary-700 hover:underline">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <Eye className="w-10 h-10 mx-auto opacity-80" />
          <h2 className="mt-3 text-3xl font-bold">{t('home.ctaTitle')}</h2>
          <p className="mt-4 text-primary-100 text-lg max-w-xl mx-auto">{t('home.ctaSubtitle')}</p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/register?role=influencer"
              className="inline-flex items-center gap-2 bg-white text-primary-700 font-semibold px-6 py-3.5 rounded-xl hover:bg-primary-50 transition-colors shadow-lg"
            >
              {t('home.startStreaming')}
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/help"
              className="inline-flex items-center gap-2 bg-primary-800 hover:bg-primary-900 border border-primary-500 text-white font-semibold px-6 py-3.5 rounded-xl transition-colors"
            >
              {t('home.learnMore')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
