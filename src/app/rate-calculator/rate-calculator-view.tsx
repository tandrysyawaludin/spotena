'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Calculator, Check, Copy, ShieldCheck, Sparkles } from 'lucide-react';

import {
  FORMATS,
  PLATFORM_LABELS,
  calculateRateRange,
  clamp,
  formatMoney,
  type Currency,
  type FormatDef,
  type PlatformId,
} from '@/lib/rateCalculator';

/**
 * Free influencer rate calculator. One URL serves every locale, so the copy
 * follows the About / template page pattern: EN + ID inline, chosen from
 * the active i18n language.
 *
 * Pricing math lives in src/lib/rateCalculator.ts (unit-tested there):
 * each format has a base rate per 1,000 followers, anchored to the
 * example ranges on /rate-card-template at 50k followers, multiplied by
 * an engagement multiplier. The result is a range, not a promise — niche,
 * audience quality, and usage rights move the real price.
 */

export default function RateCalculatorView() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language.startsWith('id') ? 'id' : 'en';
  const copy = lang === 'id' ? calculatorID : calculatorEN;

  const [platform, setPlatform] = useState<PlatformId>('instagram');
  const [formatId, setFormatId] = useState('reel');
  const [followers, setFollowers] = useState(50000);
  const [engagement, setEngagement] = useState(3);
  const [currency, setCurrency] = useState<Currency>('usd');
  const [copied, setCopied] = useState(false);

  const formats = FORMATS[platform];
  const format = formats.find((f) => f.id === formatId) ?? formats[0];

  const range = useMemo(
    () => calculateRateRange(format, followers, engagement),
    [format, followers, engagement],
  );

  const resultText = useMemo(() => {
    const lines = [
      `${copy.resultTextTitle}`,
      `${formatLabel(format, lang)}: ${formatMoney(range.low, currency)} – ${formatMoney(range.high, currency)}`,
      `${copy.resultTextInputs}: ${followers.toLocaleString('en-US')} ${copy.resultTextFollowers}, ${engagement}% ${copy.resultTextEngagement}, ${PLATFORM_LABELS[platform][lang]}`,
      ...formats.map((f) => {
        const r = calculateRateRange(f, followers, engagement);
        return `- ${formatLabel(f, lang)}: ${formatMoney(r.low, currency)} – ${formatMoney(r.high, currency)}`;
      }),
      copy.resultTextSource,
    ];
    return lines.join('\n');
  }, [copy, format, formats, lang, range, followers, engagement, platform, currency]);

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(resultText);
    } catch {
      const el = document.createElement('textarea');
      el.value = resultText;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  function selectPlatform(next: PlatformId) {
    setPlatform(next);
    setFormatId(FORMATS[next][0].id);
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 mb-8">
        <ArrowLeft className="w-4 h-4" /> {t('legal.backHome')}
      </Link>

      <h1 className="text-3xl font-bold text-gray-900">{copy.title}</h1>
      <p className="text-gray-500 mt-2 leading-relaxed">{copy.subtitle}</p>

      <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 space-y-6">
        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-2">{copy.platformLabel}</label>
          <div className="flex flex-wrap gap-2" role="group" aria-label={copy.platformLabel}>
            {(Object.keys(PLATFORM_LABELS) as PlatformId[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => selectPlatform(p)}
                aria-pressed={platform === p}
                className={`rounded-full px-4 py-2 text-sm font-medium border ${
                  platform === p
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-primary-400'
                }`}
              >
                {PLATFORM_LABELS[p][lang]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-2">{copy.formatLabel}</label>
          <div className="flex flex-wrap gap-2" role="group" aria-label={copy.formatLabel}>
            {formats.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFormatId(f.id)}
                aria-pressed={format.id === f.id}
                className={`rounded-full px-4 py-2 text-sm font-medium border ${
                  format.id === f.id
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-primary-400'
                }`}
              >
                {formatLabel(f, lang)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="followers" className="block text-sm font-semibold text-gray-900 mb-2">
              {copy.followersLabel}
            </label>
            <input
              id="followers"
              type="number"
              min={100}
              max={10000000}
              step={1000}
              value={followers}
              onChange={(e) => setFollowers(clamp(Number(e.target.value), 100, 10000000))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <p className="mt-1 text-xs text-gray-400">{copy.followersHint}</p>
          </div>
          <div>
            <label htmlFor="engagement" className="block text-sm font-semibold text-gray-900 mb-2">
              {copy.engagementLabel}
            </label>
            <div className="flex items-center gap-2">
              <input
                id="engagement"
                type="number"
                min={0.1}
                max={30}
                step={0.1}
                value={engagement}
                onChange={(e) => setEngagement(clamp(Number(e.target.value), 0.1, 30))}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <span className="text-sm text-gray-500">%</span>
            </div>
            <p className="mt-1 text-xs text-gray-400">{copy.engagementHint}</p>
          </div>
        </div>

        <div>
          <span className="block text-sm font-semibold text-gray-900 mb-2">{copy.currencyLabel}</span>
          <div className="flex gap-2" role="group" aria-label={copy.currencyLabel}>
            {(['usd', 'idr'] as Currency[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCurrency(c)}
                aria-pressed={currency === c}
                className={`rounded-full px-4 py-2 text-sm font-medium border ${
                  currency === c
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-primary-400'
                }`}
              >
                {c === 'usd' ? 'USD ($)' : 'IDR (Rp)'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-primary-100 bg-primary-50 p-6 text-center">
        <Calculator className="w-8 h-8 text-primary-600 mx-auto" />
        <p className="mt-3 text-sm text-gray-600">{copy.resultLabel}</p>
        <p className="mt-1 text-3xl font-bold text-gray-900">
          {formatMoney(range.low, currency)} – {formatMoney(range.high, currency)}
        </p>
        <p className="mt-1 text-sm text-gray-600">
          {copy.resultFor} {formatLabel(format, lang)}
        </p>
        <button
          type="button"
          onClick={copyResult}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white border border-primary-200 px-4 py-2 text-sm font-medium text-primary-700 hover:bg-primary-100"
        >
          <Copy className="w-4 h-4" />
          {copied ? copy.copiedLabel : copy.copyLabel}
        </button>
      </div>

      <h2 className="text-xl font-semibold text-gray-900 mt-10">{copy.tableTitle}</h2>
      <p className="mt-2 text-sm text-gray-500 leading-relaxed">{copy.tableNote}</p>
      <div className="mt-3 overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-left text-gray-500">
              <th className="px-4 py-2.5 font-medium">{copy.tableFormat}</th>
              <th className="px-4 py-2.5 font-medium">{copy.tablePrice}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-gray-700">
            {formats.map((f) => {
              const r = calculateRateRange(f, followers, engagement);
              return (
                <tr key={f.id} className={f.id === format.id ? 'bg-primary-50/50' : undefined}>
                  <td className="px-4 py-2.5">{formatLabel(f, lang)}</td>
                  <td className="px-4 py-2.5 font-medium text-gray-900">
                    {formatMoney(r.low, currency)} – {formatMoney(r.high, currency)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-gray-400 leading-relaxed">{copy.tableDisclaimer}</p>

      <h2 className="text-xl font-semibold text-gray-900 mt-10">{copy.methodTitle}</h2>
      <div className="mt-3 space-y-3 text-[15px] text-gray-700 leading-relaxed">
        <p>{copy.methodBody}</p>
        <ul className="space-y-2">
          {copy.methodItems.map((item) => (
            <li key={item} className="flex gap-2">
              <Check className="w-5 h-5 shrink-0 text-emerald-600" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <h2 className="text-xl font-semibold text-gray-900 mt-10">{copy.faqTitle}</h2>
      <div className="mt-3 space-y-4">
        {copy.faq.map((item) => (
          <div key={item.q} className="rounded-xl border border-gray-100 bg-white p-4">
            <h3 className="font-semibold text-gray-900 text-[15px]">{item.q}</h3>
            <p className="mt-1 text-sm text-gray-600 leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>

      <h2 className="text-xl font-semibold text-gray-900 mt-10">{copy.relatedTitle}</h2>
      <ul className="mt-3 space-y-2">
        {copy.related.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="text-[15px] font-medium text-primary-700 hover:text-primary-800">
              {item.label}
            </Link>
            <span className="text-[15px] text-gray-500"> — {item.desc}</span>
          </li>
        ))}
      </ul>

      <div className="mt-12 rounded-2xl border border-primary-100 bg-primary-50 p-6 text-center">
        <ShieldCheck className="w-8 h-8 text-primary-600 mx-auto" />
        <h2 className="mt-3 text-lg font-semibold text-gray-900">{copy.ctaTitle}</h2>
        <p className="mt-1 text-sm text-gray-600 leading-relaxed max-w-md mx-auto">{copy.ctaDesc}</p>
        <Link
          href="/register"
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
        >
          <Sparkles className="w-4 h-4" /> {copy.ctaButton}
        </Link>
        <p className="mt-3 text-xs text-gray-500">
          <Link href="/rate-card-template" className="text-primary-700 hover:text-primary-800 underline">
            {copy.templateLink}
          </Link>
        </p>
      </div>
    </div>
  );
}

function formatLabel(f: FormatDef, lang: 'en' | 'id'): string {
  return lang === 'id' ? f.labelID : f.labelEN;
}

const calculatorEN = {
  title: 'Influencer Rate Calculator',
  subtitle:
    'How much should you charge for a sponsored post? Enter your followers, platform, and engagement — get a suggested price range in seconds, free.',
  platformLabel: 'Platform',
  formatLabel: 'Format',
  followersLabel: 'Followers / subscribers',
  followersHint: 'Your follower count on the selected platform.',
  engagementLabel: 'Engagement rate',
  engagementHint: 'Likes + comments ÷ followers. Not sure? Leave it at 3% — the average for micro-creators.',
  currencyLabel: 'Currency',
  resultLabel: 'Suggested price range',
  resultFor: 'for one',
  copyLabel: 'Copy my rates',
  copiedLabel: 'Copied!',
  resultTextTitle: 'My suggested rates (Spotena rate calculator)',
  resultTextInputs: 'Based on',
  resultTextFollowers: 'followers',
  resultTextEngagement: 'engagement on',
  resultTextSource: 'Estimated with spotena.com/rate-calculator — a range, not a quote. Usage rights and exclusivity are extra.',
  tableTitle: 'Your whole rate card at these numbers',
  tableNote:
    'Every format on this platform, priced with the same followers and engagement. Use it as the starting point for your rate card.',
  tableFormat: 'Format',
  tablePrice: 'Suggested range',
  tableDisclaimer:
    'IDR values use an approximate rate of Rp16,500 per $1. Ranges are estimates: niche, audience quality, usage rights, and exclusivity move the real price.',
  methodTitle: 'How the calculator works',
  methodBody:
    'Each format has a base rate per 1,000 followers — for example $3–$8 per 1,000 for an Instagram Reel — anchored to what brands commonly pay micro-creators. Your rate is that base, times your followers, times an engagement multiplier:',
  methodItems: [
    'Under 1% engagement: ×0.7 — reach without interaction is worth less to a brand.',
    '1–3% engagement: ×1.0 — the typical range for most creators.',
    '3–6% engagement: ×1.3 — a loyal audience earns a premium.',
    'Over 6% engagement: ×1.6 — rare, and brands pay for it.',
  ],
  faqTitle: 'Frequently asked questions',
  faq: [
    {
      q: 'How is my rate calculated?',
      a: 'Each format has a base rate per 1,000 followers, multiplied by your follower count and adjusted for engagement: below 1% pays less, above 6% pays more. The result is a range, not a single number, because niche, audience quality, and the brand all move the real price.',
    },
    {
      q: 'Why does engagement change the price?',
      a: 'Brands pay for attention, not headcount. A creator with 20,000 followers and 8% engagement usually drives more clicks and sales than one with 100,000 followers and 0.5% engagement, so the calculator pays a premium for high engagement and discounts low engagement.',
    },
    {
      q: 'Should I charge the low end or the high end?',
      a: 'Start near the middle and move up when a brand accepts without negotiating. Charge the high end when the brief adds usage rights beyond 30 days, exclusivity, a rush deadline, or a niche audience the brand cannot reach elsewhere.',
    },
    {
      q: 'Do usage rights and exclusivity cost extra?',
      a: 'Yes, and they are the most common place creators undercharge. The ranges here are for one post with 30 days of reuse included. Extra months of usage, whitelisting, and exclusivity are usually charged on top — commonly +25–50% for exclusivity and a percentage per extra month of usage.',
    },
  ],
  relatedTitle: 'Keep going',
  related: [
    { href: '/rate-card-guide', label: 'Creator rate card guide', desc: 'what to include and how to price each format' },
    { href: '/how-much-to-charge', label: 'How much to charge', desc: 'benchmarks for TikTok, Reels, and YouTube live mentions' },
    { href: '/rate-card-screenshot', label: 'Why your rate card should not be a screenshot', desc: 'the five ways screenshot pricing leaks' },
  ],
  ctaTitle: 'Publish these prices as a private rate card',
  ctaDesc:
    'Claim your name, paste these numbers into your Spotena rate card, and share one link. Brands request access — you approve who sees the prices.',
  ctaButton: 'Claim your free rate card page',
  templateLink: 'Or start from the free rate card template →',
};

const calculatorID = {
  title: 'Kalkulator Rate Influencer',
  subtitle:
    'Berapa tarif yang harus Anda pasang untuk postingan berbayar? Masukkan jumlah followers, platform, dan engagement — dapatkan kisaran harga dalam hitungan detik, gratis.',
  platformLabel: 'Platform',
  formatLabel: 'Format',
  followersLabel: 'Followers / subscribers',
  followersHint: 'Jumlah followers Anda di platform yang dipilih.',
  engagementLabel: 'Tingkat engagement',
  engagementHint: 'Like + komentar ÷ followers. Tidak yakin? Biarkan di 3% — rata-rata untuk kreator mikro.',
  currencyLabel: 'Mata uang',
  resultLabel: 'Kisaran harga yang disarankan',
  resultFor: 'untuk satu',
  copyLabel: 'Salin rate saya',
  copiedLabel: 'Disalin!',
  resultTextTitle: 'Rate yang disarankan (kalkulator rate Spotena)',
  resultTextInputs: 'Berdasarkan',
  resultTextFollowers: 'followers',
  resultTextEngagement: 'engagement di',
  resultTextSource: 'Estimasi dari spotena.com/rate-calculator — kisaran, bukan penawaran. Hak pakai dan eksklusivitas dihitung terpisah.',
  tableTitle: 'Seluruh rate card Anda di angka ini',
  tableNote:
    'Semua format di platform ini, dihitung dengan followers dan engagement yang sama. Jadikan titik awal untuk rate card Anda.',
  tableFormat: 'Format',
  tablePrice: 'Kisaran yang disarankan',
  tableDisclaimer:
    'Nilai IDR memakai kurs perkiraan Rp16.500 per $1. Kisaran ini estimasi: niche, kualitas audiens, hak pakai, dan eksklusivitas memengaruhi harga sebenarnya.',
  methodTitle: 'Cara kerja kalkulator',
  methodBody:
    'Setiap format punya tarif dasar per 1.000 followers — misalnya $3–$8 per 1.000 untuk Reel Instagram — berdasarkan tarif yang umum dibayar brand ke kreator mikro. Rate Anda adalah tarif dasar itu, dikali followers Anda, dikali pengali engagement:',
  methodItems: [
    'Engagement di bawah 1%: ×0,7 — jangkauan tanpa interaksi kurang bernilai bagi brand.',
    'Engagement 1–3%: ×1,0 — kisaran umum bagi kebanyakan kreator.',
    'Engagement 3–6%: ×1,3 — audiens yang loyal layak mendapat premium.',
    'Engagement di atas 6%: ×1,6 — jarang terjadi, dan brand membayar mahal untuk itu.',
  ],
  faqTitle: 'Pertanyaan yang sering ditanyakan',
  faq: [
    {
      q: 'Bagaimana rate saya dihitung?',
      a: 'Setiap format punya tarif dasar per 1.000 followers, dikali jumlah followers Anda dan disesuaikan dengan engagement: di bawah 1% dibayar lebih murah, di atas 6% lebih mahal. Hasilnya berupa kisaran, bukan angka tunggal, karena niche, kualitas audiens, dan brand memengaruhi harga sebenarnya.',
    },
    {
      q: 'Mengapa engagement mengubah harga?',
      a: 'Brand membayar perhatian, bukan jumlah kepala. Kreator dengan 20.000 followers dan engagement 8% biasanya menghasilkan lebih banyak klik dan penjualan daripada kreator dengan 100.000 followers dan engagement 0,5%, jadi kalkulator memberi premium untuk engagement tinggi dan diskon untuk engagement rendah.',
    },
    {
      q: 'Haruskah saya memasang harga di ujung bawah atau ujung atas?',
      a: 'Mulai dari tengah, lalu naikkan saat brand menerima tanpa menawar. Pasang harga di ujung atas saat brief menambah hak pakai di atas 30 hari, eksklusivitas, deadline mepet, atau audiens niche yang tidak bisa dijangkau brand di tempat lain.',
    },
    {
      q: 'Apakah hak pakai dan eksklusivitas dikenakan biaya tambahan?',
      a: 'Ya, dan di sinilah kreator paling sering memasang harga terlalu murah. Kisaran di sini untuk satu postingan dengan 30 hari pemakaian termasuk. Bulan tambahan, whitelisting, dan eksklusivitas biasanya dihitung di atasnya — umumnya +25–50% untuk eksklusivitas dan persentase per bulan tambahan.',
    },
  ],
  relatedTitle: 'Lanjut baca',
  related: [
    { href: '/harga-endorsement-instagram', label: 'Harga endorsement Instagram', desc: 'kisaran tarif per tier kreator dalam Rupiah' },
    { href: '/rate-card-guide', label: 'Panduan rate card kreator', desc: 'apa saja yang harus dimasukkan dan cara menentukan harga tiap format' },
    { href: '/how-much-to-charge', label: 'Berapa tarif yang harus dipasang', desc: 'benchmark TikTok, Reel, dan mention live YouTube' },
  ],
  ctaTitle: 'Terbitkan harga ini sebagai rate card privat',
  ctaDesc:
    'Klaim nama Anda, tempel angka-angka ini ke rate card Spotena Anda, dan bagikan satu link. Brand meminta akses — Anda yang menyetujui siapa yang melihat harganya.',
  ctaButton: 'Klaim halaman rate card gratis',
  templateLink: 'Atau mulai dari template rate card gratis →',
};
