'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Check, ShieldCheck, Sparkles } from 'lucide-react';

/**
 * "Harga Endorsement Instagram 2026" — the ID-first Instagram endorsement
 * rate table (SEO content, targeting the tracked keyword `harga endorsement
 * instagram`). One URL serves every reader: the ID table up top, the EN
 * companion table below it.
 *
 * Every number comes from the shipped /rate-calculator math
 * (src/lib/rateCalculator.ts: base per-1k rate x followers x engagement
 * multiplier, engagement 3-6% = x1.3, IDR at Rp16.500/USD, rounded by
 * roundIdr). Each row is the calculator output at the middle of its tier:
 * Nano 5k, Micro 30k, Mid-tier 125k, Macro 600k followers. The 50k
 * benchmark in the intro is the same math at engagement 1-3% (x1.0):
 * Reel 3 x 50 = $150 -> Rp2.500.000, 8 x 50 = $400 -> Rp6.600.000.
 * Ranges, not a price list — engagement, niche, and usage rights move the
 * real price, and the page says so next to the table.
 */
export default function HargaEndorsementInstagramView() {
  const { t } = useTranslation();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 mb-8">
        <ArrowLeft className="w-4 h-4" /> {t('legal.backHome')}
      </Link>

      <h1 className="text-3xl font-bold text-gray-900">{copyID.title}</h1>
      <p className="text-gray-500 mt-2 leading-relaxed">{copyID.subtitle}</p>

      <div className="prose prose-gray max-w-none mt-6 space-y-4 text-gray-700 leading-relaxed">
        {copyID.intro.map((p, i) => (
          <p key={i} className="text-[15px] sm:text-base">{p}</p>
        ))}
      </div>

      <h2 className="text-xl font-semibold text-gray-900 mt-10">{copyID.tableTitle}</h2>
      <p className="mt-2 text-sm text-gray-500 leading-relaxed">{copyID.tableNote}</p>
      <div className="mt-3 overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-left text-gray-500">
              <th className="px-4 py-2.5 font-medium">{copyID.tableTier}</th>
              <th className="px-4 py-2.5 font-medium">{copyID.tableFeed}</th>
              <th className="px-4 py-2.5 font-medium">{copyID.tableStory}</th>
              <th className="px-4 py-2.5 font-medium">{copyID.tableReel}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-gray-700">
            {copyID.tableRows.map(([tier, feed, story, reel]) => (
              <tr key={tier}>
                <td className="px-4 py-2.5 font-medium text-gray-900 whitespace-nowrap">{tier}</td>
                <td className="px-4 py-2.5 whitespace-nowrap">{feed}</td>
                <td className="px-4 py-2.5 whitespace-nowrap">{story}</td>
                <td className="px-4 py-2.5 whitespace-nowrap">{reel}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-gray-400 leading-relaxed">{copyID.tableDisclaimer}</p>

      <h2 className="text-xl font-semibold text-gray-900 mt-10">{copyID.movesTitle}</h2>
      <ul className="mt-3 space-y-2">
        {copyID.movesItems.map((item) => (
          <li key={item} className="flex gap-2 text-[15px] text-gray-700">
            <Check className="w-5 h-5 shrink-0 text-emerald-600" />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <h2 className="text-xl font-semibold text-gray-900 mt-10">{copyID.useTitle}</h2>
      <div className="mt-3 space-y-4 text-[15px] text-gray-700 leading-relaxed">
        {copyID.useParagraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      <p className="mt-4 text-sm text-gray-600 leading-relaxed">
        {copyID.useLinksLine}{' '}
        <Link href="/rate-card-template" className="text-primary-600 font-medium hover:text-primary-700">
          {copyID.useLinksTemplate}
        </Link>
        {copyID.useLinksMiddle}{' '}
        <Link href="/rate-card-screenshot" className="text-primary-600 font-medium hover:text-primary-700">
          {copyID.useLinksScreenshot}
        </Link>
        .
      </p>

      <h2 className="text-xl font-semibold text-gray-900 mt-10">{copyID.mistakesTitle}</h2>
      <ul className="mt-3 space-y-2">
        {copyID.mistakes.map((item) => (
          <li key={item} className="flex gap-2 text-[15px] text-gray-700">
            <span className="text-red-500 font-bold shrink-0">✕</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <h2 className="text-xl font-semibold text-gray-900 mt-10">{copyID.faqTitle}</h2>
      <div className="mt-3 space-y-4">
        {copyID.faq.map((item) => (
          <div key={item.q} className="rounded-xl border border-gray-100 bg-white p-4">
            <h3 className="font-semibold text-gray-900 text-[15px]">{item.q}</h3>
            <p className="mt-1 text-sm text-gray-600 leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>

      <p className="mt-8 text-sm text-gray-600 leading-relaxed">
        {copyID.calculatorLine}{' '}
        <Link href="/rate-calculator" className="text-primary-600 font-medium hover:text-primary-700">
          {copyID.calculatorLink}
        </Link>
        {copyID.calculatorLineEnd}
      </p>

      {/* EN companion — same table in USD, same caveats, same CTA. */}
      <hr className="mt-12 border-gray-200" />
      <h2 className="text-2xl font-bold text-gray-900 mt-10">{copyEN.title}</h2>
      <p className="text-gray-500 mt-2 leading-relaxed">{copyEN.subtitle}</p>
      <div className="mt-6 space-y-4 text-gray-700 leading-relaxed">
        {copyEN.intro.map((p, i) => (
          <p key={i} className="text-[15px] sm:text-base">{p}</p>
        ))}
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mt-10">{copyEN.tableTitle}</h3>
      <p className="mt-2 text-sm text-gray-500 leading-relaxed">{copyEN.tableNote}</p>
      <div className="mt-3 overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-left text-gray-500">
              <th className="px-4 py-2.5 font-medium">{copyEN.tableTier}</th>
              <th className="px-4 py-2.5 font-medium">{copyEN.tableFeed}</th>
              <th className="px-4 py-2.5 font-medium">{copyEN.tableStory}</th>
              <th className="px-4 py-2.5 font-medium">{copyEN.tableReel}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-gray-700">
            {copyEN.tableRows.map(([tier, feed, story, reel]) => (
              <tr key={tier}>
                <td className="px-4 py-2.5 font-medium text-gray-900 whitespace-nowrap">{tier}</td>
                <td className="px-4 py-2.5 whitespace-nowrap">{feed}</td>
                <td className="px-4 py-2.5 whitespace-nowrap">{story}</td>
                <td className="px-4 py-2.5 whitespace-nowrap">{reel}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-gray-400 leading-relaxed">{copyEN.tableDisclaimer}</p>
      <h3 className="text-xl font-semibold text-gray-900 mt-10">{copyEN.faqTitle}</h3>
      <div className="mt-3 space-y-4">
        {copyEN.faq.map((item) => (
          <div key={item.q} className="rounded-xl border border-gray-100 bg-white p-4">
            <h3 className="font-semibold text-gray-900 text-[15px]">{item.q}</h3>
            <p className="mt-1 text-sm text-gray-600 leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>

      <h2 className="text-xl font-semibold text-gray-900 mt-10">{copyID.relatedTitle}</h2>
      <ul className="mt-3 space-y-2">
        {copyID.related.map((item) => (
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
        <h2 className="mt-3 text-lg font-semibold text-gray-900">{copyID.ctaTitle}</h2>
        <p className="mt-1 text-sm text-gray-600 leading-relaxed max-w-md mx-auto">{copyID.ctaDesc}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-full bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
          >
            <Sparkles className="w-4 h-4" /> {copyID.ctaButton}
          </Link>
          <Link
            href="/rate-card-template"
            className="inline-flex items-center gap-2 rounded-full bg-white border border-primary-200 px-5 py-2.5 text-sm font-semibold text-primary-700 hover:bg-primary-50"
          >
            {copyID.ctaTemplateButton}
          </Link>
        </div>
      </div>
    </div>
  );
}

const copyID = {
  title: 'Harga Endorsement Instagram 2026: Tarif per Jumlah Followers',
  subtitle:
    'Jawaban singkat: kreator dengan 50 ribu followers umumnya mengutip sekitar Rp2,5–6,6 jt per Reel. Tabel di bawah ini memecahnya per tier followers dan per format — Feed, Story, dan Reel — dalam rupiah.',
  intro: [
    'Harga endorsement Instagram tidak punya satu angka resmi. Brand membayar berdasarkan jangkauan dan engagement Anda, dan dua kreator dengan followers yang sama bisa memasang harga yang berbeda jauh. Yang ada adalah kisaran — dan kisaran itu bisa dihitung: tarif dasar per 1.000 followers, dikali jumlah followers Anda, dikali pengali engagement.',
    'Tabel di bawah ini memakai rumus yang sama dengan kalkulator rate gratis di situs ini, dihitung di tengah tiap tier dengan engagement 3–6%. Angkanya adalah titik mulai untuk bernegosiasi, bukan harga yang wajib Anda pasang — niche, kualitas audiens, hak pakai, dan eksklusivitas bisa menggesernya ke atas atau ke bawah.',
  ],
  tableTitle: 'Tabel harga endorsement Instagram per tier',
  tableNote:
    'Harga per 1 konten, untuk kreator di tengah tiap tier dengan engagement 3–6% (Nano 5rb, Micro 30rb, Mid-tier 125rb, Macro 600rb followers). Kurs yang dipakai Rp16.500 per dolar AS.',
  tableTier: 'Tier',
  tableFeed: 'Feed post',
  tableStory: 'Story (3 frame)',
  tableReel: 'Reel',
  tableRows: [
    ['Nano (1–10rb)', 'Rp210.000 – Rp640.000', 'Rp170.000 – Rp540.000', 'Rp320.000 – Rp860.000'],
    ['Micro (10–50rb)', 'Rp1.300.000 – Rp3.850.000', 'Rp1.050.000 – Rp3.200.000', 'Rp1.950.000 – Rp5.150.000'],
    ['Mid-tier (50–200rb)', 'Rp5.350.000 – Rp16.100.000', 'Rp4.300.000 – Rp13.400.000', 'Rp8.050.000 – Rp21.450.000'],
    ['Macro (200rb–1jt)', 'Rp25.750.000 – Rp77.200.000', 'Rp20.600.000 – Rp64.350.000', 'Rp38.600.000 – Rp102.950.000'],
  ] as Array<[string, string, string, string]>,
  tableDisclaimer:
    'Kisaran, bukan daftar harga. Kreator mikro dengan audiens setia di niche tertentu sering memasang harga di atas tabel ini; kreator di niche luas dengan engagement rendah di bawahnya. Story dihitung per set 3 frame; frame tambahan adalah item terpisah.',
  movesTitle: 'Yang menaikkan dan menurunkan harga',
  movesItems: [
    'Engagement rate mengalahkan jumlah followers — kreator 20 ribu followers dengan engagement 8% bisa memasang harga lebih tinggi dari generalis 100 ribu followers.',
    'Niche: beauty, keuangan, dan parenting biasanya dibayar lebih mahal daripada lifestyle umum, karena brand di niche itu mengeluarkan uang lebih besar per pelanggan.',
    'Hak pakai: membiarkan brand menjalankan konten Anda sebagai iklan (ads) biasanya 10–20% dari biaya postingan per bulan tambahan.',
    'Eksklusivitas: tidak bekerja dengan kompetitor brand selama 30 hari biasanya 25–50% di atas biaya postingan.',
    'Revisi, footage mentah, dan deadline mepet semuanya ada harganya — cantumkan sebagai item terpisah, jangan digratiskan.',
  ],
  useTitle: 'Cara memakai tabel ini untuk membuat rate card',
  useParagraphs: [
    'Cari tier Anda, lalu pilih format yang Anda jual — Feed, Story, atau Reel — dan ambil kisaran yang sesuai sebagai titik mulai. Tambahkan syarat hak pakai, jumlah revisi, dan tenggat di bawah harga, supaya brand yang membaca tahu persis apa yang mereka dapat.',
    'Lalu jangan kirim tabel ini sebagai screenshot. Screenshot tidak bisa diperbarui, tidak bisa dilacak siapa yang melihatnya, dan harganya bocor ke semua orang yang meneruskannya. Publikasikan tarif yang sama sebagai rate card privat: satu link, brand meminta akses, Anda yang menyetujui. Panduan lengkapnya ada di halaman template rate card, dan alasan lengkap kenapa screenshot merugikan ada di halaman kenapa rate card bukan screenshot.',
  ],
  useLinksLine: 'Template dan penjelasannya:',
  useLinksTemplate: 'template rate card gratis',
  useLinksMiddle: 'dan',
  useLinksScreenshot: 'kenapa rate card sebaiknya bukan screenshot',
  mistakesTitle: '3 kesalahan umum',
  mistakes: [
    'Memasang satu harga datar untuk semua format — Reel dan Story memberikan nilai yang sangat berbeda, dan brand tahu itu.',
    'Menyalin tarif kreator yang lebih besar — harga mereka dihitung dari audiens mereka, bukan audiens Anda.',
    'Lupa mencantumkan hak pakai dalam penawaran — brand yang memakai konten Anda sebagai iklan tanpa biaya tambahan adalah uang yang hilang.',
  ],
  faqTitle: 'Pertanyaan yang sering ditanyakan',
  faq: [
    {
      q: 'Berapa harga endorse IG 10k followers?',
      a: 'Di sekitar 10 ribu followers dengan engagement 3–6%, kisaran umumnya sekitar Rp640rb–1,7jt per Reel, Rp430rb–1,3jt per Feed post, dan Rp340rb–1,05jt per Story 3 frame. Itu titik mulai — naikkan kalau engagement Anda di atas 6% atau niche Anda sempit dan mahal.',
    },
    {
      q: 'Apakah harga ini termasuk usage rights?',
      a: 'Tidak. Harga di tabel ini adalah biaya postingan saja — konten tayang di akun Anda selama yang disepakati. Kalau brand mau memakai konten itu sebagai iklan (ads), menambahkan hak pakai biasanya 10–20% dari biaya postingan per bulan tambahan, dan harus ditulis terpisah di penawaran.',
    },
    {
      q: 'Bagaimana kalau brand minta harga lebih murah?',
      a: 'Jangan potong harga begitu saja — kecilkan paketnya. Tawarkan Story saja tanpa Reel, kurangi jumlah frame, hapus hak pakai, atau persingkat masa eksklusivitas. Brand mendapat harga yang mereka mau, Anda tetap dibayar pantas untuk pekerjaan yang benar-benar Anda lakukan.',
    },
  ],
  calculatorLine: 'Mau angka yang persis untuk followers dan engagement kamu?',
  calculatorLink: 'Coba kalkulator rate gratis',
  calculatorLineEnd: ' — masukkan followers dan engagement rate kamu untuk mendapatkan kisaran per format.',
  relatedTitle: 'Lanjut baca',
  related: [
    { href: '/how-much-to-charge', label: 'Berapa tarif yang wajar', desc: 'patokan harga TikTok, Reel, dan mention live YouTube' },
    { href: '/rate-card-guide', label: 'Panduan rate card kreator', desc: 'apa saja yang perlu dicantumkan dan cara menentukan harga tiap format' },
    { href: '/live-chat-moderation', label: 'Moderasi chat live YouTube', desc: 'blokir scam di chat dengan bantuan penonton Anda sendiri' },
  ],
  ctaTitle: 'Publikasikan tarif ini sebagai rate card privat',
  ctaDesc:
    'Klaim nama Anda, isi harga Anda sekali, dan bagikan satu link. Brand meminta akses — Anda yang menyetujui siapa yang melihat angkanya.',
  ctaButton: 'Klaim halaman rate card gratis',
  ctaTemplateButton: 'Lihat template rate card',
};

const copyEN = {
  title: 'Instagram endorsement rates (Indonesia, 2026)',
  subtitle:
    'The same table, in US dollars, for the English reader. A creator with 50,000 followers typically quotes around $150–$400 per Reel.',
  intro: [
    'There is no official Instagram endorsement price. Brands pay for your reach and engagement, and two creators with the same follower count can charge very differently. What exists is a range — and it can be calculated: a base rate per 1,000 followers, times your followers, times an engagement multiplier.',
    'The table below uses the same formula as the free rate calculator on this site, calculated at the middle of each tier with 3–6% engagement. Treat the numbers as a starting point for negotiation, not a price you must charge — niche, audience quality, usage rights, and exclusivity move the real price up or down.',
  ],
  tableTitle: 'Instagram endorsement rates by tier',
  tableNote:
    'Price per single post, for a creator at the middle of each tier with 3–6% engagement (Nano 5k, Micro 30k, Mid-tier 125k, Macro 600k followers).',
  tableTier: 'Tier',
  tableFeed: 'Feed post',
  tableStory: 'Story (3 frames)',
  tableReel: 'Reel',
  tableRows: [
    ['Nano (1–10k)', '$15 – $40', '$10 – $35', '$20 – $50'],
    ['Micro (10–50k)', '$80 – $230', '$60 – $200', '$120 – $310'],
    ['Mid-tier (50–200k)', '$330 – $980', '$260 – $810', '$490 – $1,300'],
    ['Macro (200k–1M)', '$1,550 – $4,700', '$1,250 – $3,900', '$2,350 – $6,250'],
  ] as Array<[string, string, string, string]>,
  tableDisclaimer:
    'Ranges, not a price list. Micro-creators with a loyal, niche audience often charge above this table; creators in broad, low-engagement niches charge below it. Story is priced per 3-frame set; extra frames are a separate line item.',
  faqTitle: 'Frequently asked questions',
  faq: [
    {
      q: 'How much should a creator with 10,000 followers charge for an Instagram endorsement?',
      a: 'At around 10,000 followers with 3–6% engagement, a typical range is about $40–$105 per Reel, $25–$80 per feed post, and $20–$65 per 3-frame Story set. That is a starting point — charge above it if your engagement is over 6% or your niche is narrow and high-spending.',
    },
    {
      q: 'Do these prices include usage rights?',
      a: 'No. The table prices are the posting fee only — the content lives on your account for the agreed period. If the brand wants to run your content as ads, usage rights typically add 10–20% of the posting fee per extra month, and should be written as a separate line item in the quote.',
    },
    {
      q: 'What if a brand asks for a lower price?',
      a: 'Do not cut the price — shrink the package. Offer a Story instead of a Reel, fewer frames, no usage rights, or a shorter exclusivity period. The brand gets the price they want, and you stay fairly paid for the work you actually do.',
    },
  ],
};
