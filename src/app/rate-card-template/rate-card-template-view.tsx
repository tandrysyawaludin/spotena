'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Check, ClipboardCopy, Copy, ShieldCheck, Sparkles } from 'lucide-react';

/**
 * Free copy-paste rate card template. One URL serves every locale, so the
 * copy follows the About page pattern: EN + ID inline, chosen from the
 * active i18n language. The template itself is plain text a creator can
 * paste into a doc, a DM, or their Spotena rate card.
 */
export default function RateCardTemplateView() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language.startsWith('id') ? 'id' : 'en';
  const copy = lang === 'id' ? templateID : templateEN;
  const [copied, setCopied] = useState(false);

  async function copyTemplate() {
    try {
      await navigator.clipboard.writeText(copy.templateText);
    } catch {
      // Clipboard API needs a secure context; fall back to a textarea select.
      const el = document.createElement('textarea');
      el.value = copy.templateText;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 mb-8">
        <ArrowLeft className="w-4 h-4" /> {t('legal.backHome')}
      </Link>

      <h1 className="text-3xl font-bold text-gray-900">{copy.title}</h1>
      <p className="text-gray-500 mt-2 leading-relaxed">{copy.subtitle}</p>

      <div className="prose prose-gray max-w-none mt-6 space-y-4 text-gray-700 leading-relaxed">
        {copy.intro.map((p, i) => (
          <p key={i} className="text-[15px] sm:text-base">{p}</p>
        ))}
      </div>

      <h2 className="text-xl font-semibold text-gray-900 mt-10">{copy.includeTitle}</h2>
      <ul className="mt-3 space-y-2">
        {copy.includeItems.map((item) => (
          <li key={item} className="flex gap-2 text-[15px] text-gray-700">
            <Check className="w-5 h-5 shrink-0 text-emerald-600" />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <h2 className="text-xl font-semibold text-gray-900 mt-10">{copy.templateTitle}</h2>
      <p className="mt-2 text-sm text-gray-500 leading-relaxed">{copy.templateNote}</p>
      <div className="mt-3 rounded-xl border border-gray-200 bg-gray-50 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 bg-white">
          <span className="text-xs font-medium text-gray-500 flex items-center gap-1.5">
            <ClipboardCopy className="w-4 h-4" /> {copy.templateLabel}
          </span>
          <button
            type="button"
            onClick={copyTemplate}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-700 hover:text-primary-800"
          >
            <Copy className="w-3.5 h-3.5" />
            {copied ? copy.copiedLabel : copy.copyLabel}
          </button>
        </div>
        <pre className="px-4 py-4 text-[13px] sm:text-sm text-gray-800 whitespace-pre-wrap font-mono leading-relaxed">
          {copy.templateText}
        </pre>
      </div>

      <h2 className="text-xl font-semibold text-gray-900 mt-10">{copy.pricingTitle}</h2>
      <p className="mt-2 text-sm text-gray-500 leading-relaxed">{copy.pricingNote}</p>
      <div className="mt-3 overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-left text-gray-500">
              <th className="px-4 py-2.5 font-medium">{copy.tableFormat}</th>
              <th className="px-4 py-2.5 font-medium">{copy.tablePrice}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-gray-700">
            {copy.pricingRows.map(([format, price]) => (
              <tr key={format}>
                <td className="px-4 py-2.5">{format}</td>
                <td className="px-4 py-2.5 font-medium text-gray-900">{price}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-gray-400 leading-relaxed">{copy.pricingDisclaimer}</p>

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
      </div>
    </div>
  );
}

const templateEN = {
  title: 'Free Influencer Rate Card Template',
  subtitle:
    'A copy-paste rate card for Instagram, TikTok, and YouTube — with example prices and the terms brands actually ask about.',
  intro: [
    'A rate card is the one-page answer to "how much do you charge?" — your formats, your prices, and your terms, in one place. Brands compare creators fast, so a clear card gets you quoted instead of skipped.',
    'Most creators lose deals by sending prices as a screenshot in a DM: the numbers go stale, the terms are missing, and the brand has to ask three follow-ups. A real rate card fixes all three — and the template below is ready to fill in.',
  ],
  includeTitle: 'What a good rate card includes',
  includeItems: [
    'Your name, handle, and follower counts per platform — so the brand knows the reach they are buying.',
    'One line per format (Reel, Story set, TikTok, dedicated video, live mention) with its own price.',
    'Usage rights: how long the brand may reuse your content, and what extra months cost.',
    'Exclusivity: what it costs to keep you from promoting a competitor for 30 days.',
    'Payment terms: how much upfront, when the rest is due, and how you get paid.',
    'Turnaround time and how many revisions are included.',
  ],
  templateTitle: 'Copy-paste template',
  templateNote: 'Replace the brackets with your numbers. Prices in USD; use your own currency if your brands pay in it.',
  templateLabel: 'Rate card template',
  copyLabel: 'Copy template',
  copiedLabel: 'Copied!',
  templateText: `[Your Name] — Rate Card

Instagram: @[handle] · [X] followers
TikTok: @[handle] · [X] followers
YouTube: @[handle] · [X] subscribers

SPONSORED CONTENT
- Instagram feed post — $[X]
- Instagram Reel — $[X]
- Instagram Story set (3 frames) — $[X]
- TikTok video — $[X]
- YouTube dedicated video — $[X]
- YouTube live mention — $[X]

TERMS
- Usage rights: 30 days included, +[X]% per extra month
- Exclusivity: +[X]% for 30 days (one category)
- Payment: 50% upfront, 50% on delivery
- Turnaround: [X] business days · [X] revision(s) included
- Contact: [your email]`,
  pricingTitle: 'Example prices — a starting point',
  pricingNote:
    'Starting points for a creator with roughly 50k followers and solid engagement. Your rate depends on niche, audience quality, and where the brand is based — treat these as a floor to negotiate from, not a ceiling.',
  tableFormat: 'Format',
  tablePrice: 'Typical range',
  pricingRows: [
    ['Instagram feed post', '$100 – $300'],
    ['Instagram Reel', '$150 – $400'],
    ['Instagram Story set (3 frames)', '$80 – $250'],
    ['TikTok video', '$150 – $500'],
    ['YouTube dedicated video', '$500 – $2,000'],
    ['YouTube live mention', '$100 – $300'],
  ] as Array<[string, string]>,
  pricingDisclaimer:
    'Micro-creators with a loyal, niche audience often charge above these ranges; creators in broad, low-engagement niches charge below. Raise your price when a brand asks for usage rights, exclusivity, or a rush deadline.',
  faqTitle: 'Frequently asked questions',
  faq: [
    {
      q: 'What is a rate card?',
      a: 'A rate card is a one-page list of what a creator charges for each kind of sponsored content — a Reel, a Story set, a TikTok, a dedicated video — plus the terms: usage rights, exclusivity, payment, and turnaround. Brands use it to compare creators and to budget a campaign.',
    },
    {
      q: 'Should I publish my prices publicly?',
      a: 'Most creators should not. Public prices get anchored low and invite bargain-hunting. Keep the numbers private and share them only with a brand you have checked — that is exactly what Spotena does: your rate card stays hidden until you approve a verified brand.',
    },
    {
      q: 'How do I price a sponsored post?',
      a: 'Start from your reach and engagement, not your follower count alone. A common starting point is $10–$25 per 1,000 followers for a feed post, more for video, and more again for YouTube. Then add for usage rights, exclusivity, and rush work — and raise the rate every time a brand accepts without negotiating.',
    },
    {
      q: 'What should I include besides prices?',
      a: 'Usage rights and exclusivity are where creators lose the most money, so spell them out: 30 days of reuse included, extra months at a percentage, and what exclusivity costs. Add payment terms (50% upfront is standard), turnaround, and how many revisions are included.',
    },
  ],
  relatedTitle: 'Keep going',
  related: [
    { href: '/rate-calculator', label: 'Rate calculator', desc: 'price each format from your followers and engagement' },
    { href: '/rate-card-guide', label: 'Creator rate card guide', desc: 'what to include and how to price each format' },
    { href: '/how-much-to-charge', label: 'How much to charge', desc: 'benchmarks for a TikTok, Reel, or YouTube live mention' },
  ],
  ctaTitle: 'Turn this template into a live private page',
  ctaDesc:
    'Paste it into your Spotena rate card once, claim your name, and share one link. Brands request access — you approve who sees the numbers.',
  ctaButton: 'Claim your free rate card page',
};

const templateID = {
  title: 'Template Rate Card Influencer Gratis',
  subtitle:
    'Template rate card siap salin-tempel untuk Instagram, TikTok, dan YouTube — lengkap dengan contoh harga dan syarat yang biasa ditanyakan brand.',
  intro: [
    'Rate card adalah jawaban satu halaman untuk pertanyaan "berapa rate-nya?" — format, harga, dan syarat Anda dalam satu tempat. Brand membandingkan kreator dengan cepat, jadi rate card yang jelas membuat Anda dipertimbangkan, bukan dilewati.',
    'Kebanyakan kreator kehilangan kerja sama karena mengirim harga sebagai screenshot di DM: angkanya cepat kedaluwarsa, syaratnya tidak ada, dan brand harus bertanya tiga kali. Rate card yang benar memperbaiki ketiganya — dan template di bawah ini siap diisi.',
  ],
  includeTitle: 'Isi rate card yang baik',
  includeItems: [
    'Nama, handle, dan jumlah followers per platform — supaya brand tahu jangkauan yang mereka beli.',
    'Satu baris per format (Reel, Story set, TikTok, video khusus, sebutan live) dengan harganya masing-masing.',
    'Hak pakai: berapa lama brand boleh memakai konten Anda, dan berapa biaya bulan tambahannya.',
    'Eksklusivitas: berapa biaya agar Anda tidak mempromosikan kompetitor selama 30 hari.',
    'Syarat pembayaran: berapa persen di muka, kapan sisanya dibayar, dan lewat apa.',
    'Waktu pengerjaan dan berapa revisi yang termasuk.',
  ],
  templateTitle: 'Template siap salin',
  templateNote: 'Ganti tanda kurung siku dengan angka Anda. Harga dalam USD; pakai mata uang sendiri kalau brand membayar dengan itu.',
  templateLabel: 'Template rate card',
  copyLabel: 'Salin template',
  copiedLabel: 'Disalin!',
  templateText: `[Nama Anda] — Rate Card

Instagram: @[handle] · [X] followers
TikTok: @[handle] · [X] followers
YouTube: @[handle] · [X] subscribers

KONTEN BERBAYAR
- Post feed Instagram — $[X]
- Reel Instagram — $[X]
- Story Instagram (3 frame) — $[X]
- Video TikTok — $[X]
- Video khusus YouTube — $[X]
- Sebutan live YouTube — $[X]

SYARAT
- Hak pakai: 30 hari termasuk, +[X]% per bulan tambahan
- Eksklusivitas: +[X]% untuk 30 hari (satu kategori)
- Pembayaran: 50% di muka, 50% setelah selesai
- Pengerjaan: [X] hari kerja · [X] revisi termasuk
- Kontak: [email Anda]`,
  pricingTitle: 'Contoh harga — titik awal',
  pricingNote:
    'Titik awal untuk kreator dengan sekitar 50 ribu followers dan engagement yang bagus. Harga Anda tergantung niche, kualitas audiens, dan asal brand — jadikan ini patokan bawah untuk negosiasi, bukan batas atas.',
  tableFormat: 'Format',
  tablePrice: 'Kisaran umum',
  pricingRows: [
    ['Post feed Instagram', '$100 – $300'],
    ['Reel Instagram', '$150 – $400'],
    ['Story Instagram (3 frame)', '$80 – $250'],
    ['Video TikTok', '$150 – $500'],
    ['Video khusus YouTube', '$500 – $2.000'],
    ['Sebutan live YouTube', '$100 – $300'],
  ] as Array<[string, string]>,
  pricingDisclaimer:
    'Kreator mikro dengan audiens setia di niche tertentu sering memasang harga di atas kisaran ini; kreator di niche luas dengan engagement rendah di bawahnya. Naikkan harga saat brand meminta hak pakai, eksklusivitas, atau deadline mepet.',
  faqTitle: 'Pertanyaan yang sering ditanyakan',
  faq: [
    {
      q: 'Apa itu rate card?',
      a: 'Rate card adalah daftar satu halaman berisi tarif kreator untuk setiap jenis konten berbayar — Reel, Story set, TikTok, video khusus — plus syaratnya: hak pakai, eksklusivitas, pembayaran, dan waktu pengerjaan. Brand menggunakannya untuk membandingkan kreator dan menyusun anggaran kampanye.',
    },
    {
      q: 'Apakah saya harus mempublikasikan harga saya?',
      a: 'Kebanyakan kreator sebaiknya tidak. Harga publik mudah ditawar rendah dan mengundang tawar-menawar. Simpan angkanya secara privat dan bagikan hanya ke brand yang sudah Anda periksa — itulah yang dilakukan Spotena: rate card Anda tersembunyi sampai Anda menyetujui brand terverifikasi.',
    },
    {
      q: 'Bagaimana cara menentukan harga postingan berbayar?',
      a: 'Mulai dari jangkauan dan engagement, bukan hanya jumlah followers. Titik awal yang umum adalah $10–$25 per 1.000 followers untuk post feed, lebih mahal untuk video, dan lebih mahal lagi untuk YouTube. Lalu tambahkan untuk hak pakai, eksklusivitas, dan pekerjaan mendesak — dan naikkan tarif setiap kali brand menerima tanpa menawar.',
    },
    {
      q: 'Apa lagi yang harus saya cantumkan selain harga?',
      a: 'Hak pakai dan eksklusivitas adalah tempat kreator paling banyak kehilangan uang, jadi tuliskan dengan jelas: 30 hari pemakaian termasuk, bulan tambahan dengan persentase, dan berapa biaya eksklusivitas. Tambahkan syarat pembayaran (50% di muka sudah standar), waktu pengerjaan, dan berapa revisi yang termasuk.',
    },
  ],
  relatedTitle: 'Lanjut baca',
  related: [
    { href: '/rate-calculator', label: 'Kalkulator rate', desc: 'hitung harga tiap format dari followers dan engagement kamu' },
    { href: '/harga-endorsement-instagram', label: 'Harga endorsement Instagram', desc: 'kisaran harga per tier kreator dalam Rupiah' },
    { href: '/rate-card-guide', label: 'Panduan rate card kreator', desc: 'isi rate card dan cara menentukan harga tiap format' },
  ],
  ctaTitle: 'Ubah template ini jadi halaman privat',
  ctaDesc:
    'Tempel sekali ke rate card Spotena Anda, klaim nama Anda, dan bagikan satu link. Brand meminta akses — Anda yang menyetujui siapa yang melihat angkanya.',
  ctaButton: 'Klaim halaman rate card gratis',
};
