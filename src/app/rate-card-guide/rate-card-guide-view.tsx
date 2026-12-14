'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Check, ShieldCheck, Sparkles } from 'lucide-react';

/**
 * Creator rate card guide: what to include and how to price each format.
 * One URL serves every locale, so the copy follows the template page
 * pattern: EN + ID inline, chosen from the active i18n language.
 * This is the explainer companion to /rate-card-template (the copy-paste
 * version) and /rate-calculator (your own numbers) — it teaches the
 * method instead of handing over the finished card.
 */
export default function RateCardGuideView() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language.startsWith('id') ? 'id' : 'en';
  const copy = lang === 'id' ? guideID : guideEN;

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

      <p className="mt-4 text-sm text-gray-600 leading-relaxed">
        {copy.calculatorLine}{' '}
        <Link href="/rate-calculator" className="text-primary-600 font-medium hover:text-primary-700">
          {copy.calculatorLink}
        </Link>
        {copy.calculatorLineEnd}
      </p>

      <h2 className="text-xl font-semibold text-gray-900 mt-10">{copy.termsTitle}</h2>
      <div className="mt-3 space-y-4 text-[15px] text-gray-700 leading-relaxed">
        {copy.termsParagraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      <h2 className="text-xl font-semibold text-gray-900 mt-10">{copy.mistakesTitle}</h2>
      <ul className="mt-3 space-y-2">
        {copy.mistakes.map((item) => (
          <li key={item} className="flex gap-2 text-[15px] text-gray-700">
            <span className="text-red-500 font-bold shrink-0">✕</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>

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
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-full bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
          >
            <Sparkles className="w-4 h-4" /> {copy.ctaButton}
          </Link>
          <Link
            href="/rate-card-template"
            className="inline-flex items-center gap-2 rounded-full bg-white border border-primary-200 px-5 py-2.5 text-sm font-semibold text-primary-700 hover:bg-primary-50"
          >
            {copy.ctaTemplateButton}
          </Link>
        </div>
      </div>
    </div>
  );
}

const guideEN = {
  title: 'Creator Rate Card Guide: What to Include and How to Price Each Format',
  subtitle:
    'A rate card is how a brand decides whether to hire you — and how much to pay. Here is what belongs on it, how to price every format, and the terms that protect you.',
  intro: [
    'When a brand asks "how much do you charge?", the creator with a clear answer wins the deal. A good rate card does three jobs at once: it shows what you offer, it states your price without an awkward negotiation, and it sets the terms so the work stays profitable.',
    'Most creators start by sending prices as a screenshot in a DM. The numbers go stale, the terms are missing, and the brand has to ask three follow-ups — and every follow-up is a chance to lose the deal. A real rate card, kept in one place and shared privately, fixes all three.',
  ],
  includeTitle: 'What a good rate card includes',
  includeItems: [
    'Your name, handles, and follower counts per platform — so the brand knows the reach they are buying.',
    'One line per format (Reel, Story set, TikTok, dedicated video, live mention) with its own price.',
    'Usage rights: how long the brand may reuse your content, and what extra months cost.',
    'Exclusivity: what it costs to keep you from promoting a competitor for 30 days.',
    'Payment terms: how much upfront, when the rest is due, and how you get paid.',
    'Turnaround time and how many revisions are included.',
    'What is not included — extra revisions, travel, boosted posts — so scope creep has a price.',
  ],
  pricingTitle: 'How to price each format',
  pricingNote:
    'A common starting point is $10–$25 per 1,000 followers for a feed post. Video costs more because it takes more of your time and holds attention longer; YouTube costs the most because the video keeps working for months. Scale the table below to your own audience — the ranges assume roughly 50k followers and solid engagement.',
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
    'Micro-creators with a loyal, niche audience often charge above these ranges; creators in broad, low-engagement niches charge below. Raise your price when a brand asks for usage rights, exclusivity, or a rush deadline — and raise it again every time a brand accepts without negotiating.',
  calculatorLine: 'Want numbers for your own following and engagement?',
  calculatorLink: 'Run the free rate calculator',
  calculatorLineEnd: ' — it turns your followers and engagement rate into a suggested range per format.',
  termsTitle: 'The terms that protect you',
  termsParagraphs: [
    'Usage rights are where creators lose the most money. Thirty days of reuse is a common inclusion — the brand may repost your content for a month. Every extra month should cost more, typically 10–20% of the post fee per month. Without this line, a brand can run your face in ads for a year at the price of one post.',
    'Exclusivity is the second money term: if a brand does not want you promoting a competitor for 30 days, that is a real cost to you — lost deals with other brands — so charge for it, usually 25–50% on top of the post fee. Name the category precisely ("skincare", not "beauty") so the restriction stays narrow.',
    'Payment terms are the third: 50% upfront is standard, with the rest on delivery. Put it in writing before you start filming, and never let a brand pay "after the campaign" with no date attached.',
  ],
  mistakesTitle: 'Three mistakes to avoid',
  mistakes: [
    'Publishing your prices publicly — they get anchored low and invite bargain-hunting. Keep the numbers private; share them only with a brand you have checked.',
    'Sending your rate card as a screenshot — it goes stale the moment your rates change, and the brand cannot copy the terms into their contract.',
    'Leaving usage rights and exclusivity out — the brand will assume they are included, and you will have given away your most valuable rights for free.',
  ],
  faqTitle: 'Frequently asked questions',
  faq: [
    {
      q: 'How much should I charge for my first sponsored post?',
      a: 'Start from your reach, not your follower count alone: $10–$25 per 1,000 followers for a feed post is a common starting point, more for video and more again for YouTube, adjusted up for high engagement and a niche audience. Put that number on your rate card, then raise it every time a brand accepts without negotiating — that is the market telling you the price was too low.',
    },
    {
      q: 'Should my rate card be public?',
      a: 'Most creators should not publish their prices. Public prices get anchored low and invite bargain-hunting. Keep the numbers private and share them only with a brand you have checked — that is exactly what Spotena does: your rate card stays hidden until you approve a verified brand.',
    },
    {
      q: 'What are usage rights and why do they matter?',
      a: 'Usage rights say how long a brand may reuse your content — in their ads, on their website, in a store. Thirty days of reuse is a common inclusion; every extra month should cost more, typically 10–20% of the post fee per month. Creators lose the most money here by leaving it out: a brand can otherwise run your face in ads for a year at the price of one post.',
    },
    {
      q: 'How often should I update my rate card?',
      a: 'Revisit it whenever your audience grows by about 25%, after a post goes viral, or every three months — whichever comes first. Raise the price when brands accept without negotiating, when you add a new format, or when a brand asks for usage rights or exclusivity. A rate card that never changes is a rate card that is too cheap.',
    },
  ],
  relatedTitle: 'Keep going',
  related: [
    { href: '/how-much-to-charge', label: 'How much to charge', desc: 'benchmarks for TikTok, Reels, and YouTube live mentions' },
    { href: '/rate-card-screenshot', label: 'Why your rate card should not be a screenshot', desc: 'the five ways screenshot pricing leaks' },
    { href: '/rate-card-template', label: 'Free rate card template', desc: 'copy-paste packages and terms to start from' },
  ],
  ctaTitle: 'Turn this guide into a live private page',
  ctaDesc:
    'Claim your name, fill in your rates once, and share one link. Brands request access — you approve who sees the numbers.',
  ctaButton: 'Claim your free rate card page',
  ctaTemplateButton: 'Copy the free template',
};

const guideID = {
  title: 'Panduan Rate Card Kreator: Isi dan Cara Menentukan Harga Tiap Format',
  subtitle:
    'Rate card adalah cara brand memutuskan apakah akan memakai Anda — dan berapa bayarannya. Ini isinya, cara menentukan harga tiap format, dan syarat yang melindungi Anda.',
  intro: [
    'Saat brand bertanya "berapa rate-nya?", kreator dengan jawaban yang jelas yang memenangkan kerja sama. Rate card yang baik melakukan tiga hal sekaligus: menunjukkan apa yang Anda tawarkan, menyatakan harga tanpa negosiasi yang canggung, dan menetapkan syarat supaya pekerjaan tetap menguntungkan.',
    'Kebanyakan kreator mulai dengan mengirim harga sebagai screenshot di DM. Angkanya cepat kedaluwarsa, syaratnya tidak ada, dan brand harus bertanya tiga kali — dan setiap pertanyaan lanjutan adalah kesempatan kehilangan kerja sama. Rate card yang benar, disimpan di satu tempat dan dibagikan secara privat, memperbaiki ketiganya.',
  ],
  includeTitle: 'Isi rate card yang baik',
  includeItems: [
    'Nama, handle, dan jumlah followers per platform — supaya brand tahu jangkauan yang mereka beli.',
    'Satu baris per format (Reel, Story set, TikTok, video khusus, sebutan live) dengan harganya masing-masing.',
    'Hak pakai: berapa lama brand boleh memakai konten Anda, dan berapa biaya bulan tambahannya.',
    'Eksklusivitas: berapa biaya agar Anda tidak mempromosikan kompetitor selama 30 hari.',
    'Syarat pembayaran: berapa persen di muka, kapan sisanya dibayar, dan lewat apa.',
    'Waktu pengerjaan dan berapa revisi yang termasuk.',
    'Yang tidak termasuk — revisi tambahan, perjalanan, postingan berbayar — supaya tambahan pekerjaan ada harganya.',
  ],
  pricingTitle: 'Cara menentukan harga tiap format',
  pricingNote:
    'Titik awal yang umum adalah $10–$25 per 1.000 followers untuk post feed. Video lebih mahal karena memakan lebih banyak waktu Anda dan menahan perhatian lebih lama; YouTube paling mahal karena videonya terus bekerja selama berbulan-bulan. Sesuaikan tabel di bawah dengan audiens Anda — kisaran ini mengasumsikan sekitar 50 ribu followers dan engagement yang bagus.',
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
    'Kreator mikro dengan audiens setia di niche tertentu sering memasang harga di atas kisaran ini; kreator di niche luas dengan engagement rendah di bawahnya. Naikkan harga saat brand meminta hak pakai, eksklusivitas, atau deadline mepet — dan naikkan lagi setiap kali brand menerima tanpa menawar.',
  calculatorLine: 'Mau angka untuk followers dan engagement kamu sendiri?',
  calculatorLink: 'Coba kalkulator rate gratis',
  calculatorLineEnd: ' — kalkulator ini mengubah followers dan engagement rate kamu menjadi kisaran harga per format.',
  termsTitle: 'Syarat yang melindungi Anda',
  termsParagraphs: [
    'Hak pakai adalah tempat kreator paling banyak kehilangan uang. Pemakaian 30 hari adalah patokan umum — brand boleh memposting ulang konten Anda selama sebulan. Setiap bulan tambahan harus lebih mahal, biasanya 10–20% dari biaya postingan per bulan. Tanpa baris ini, brand bisa menjalankan wajah Anda di iklan selama setahun dengan harga satu postingan.',
    'Eksklusivitas adalah syarat uang kedua: jika brand tidak mau Anda mempromosikan kompetitor selama 30 hari, itu biaya nyata bagi Anda — kehilangan kerja sama dengan brand lain — jadi kenakan biaya, biasanya 25–50% di atas biaya postingan. Sebutkan kategorinya dengan tepat ("skincare", bukan "kecantikan") supaya batasannya tetap sempit.',
    'Syarat pembayaran adalah yang ketiga: 50% di muka sudah standar, sisanya setelah selesai. Tuliskan sebelum Anda mulai syuting, dan jangan biarkan brand membayar "setelah kampanye" tanpa tanggal yang jelas.',
  ],
  mistakesTitle: 'Tiga kesalahan yang harus dihindari',
  mistakes: [
    'Mempublikasikan harga Anda — harga mudah ditawar rendah dan mengundang tawar-menawar. Simpan angkanya secara privat; bagikan hanya ke brand yang sudah Anda periksa.',
    'Mengirim rate card sebagai screenshot — kedaluwarsa begitu harga Anda berubah, dan brand tidak bisa menyalin syaratnya ke kontrak mereka.',
    'Tidak mencantumkan hak pakai dan eksklusivitas — brand akan menganggap keduanya sudah termasuk, dan Anda sudah memberikan hak paling berharga Anda secara gratis.',
  ],
  faqTitle: 'Pertanyaan yang sering ditanyakan',
  faq: [
    {
      q: 'Berapa saya harus memasang harga untuk postingan berbayar pertama?',
      a: 'Mulai dari jangkauan Anda, bukan hanya jumlah followers: $10–$25 per 1.000 followers untuk post feed adalah titik awal yang umum, lebih mahal untuk video dan lebih mahal lagi untuk YouTube, disesuaikan naik untuk engagement tinggi dan audiens niche. Cantumkan angka itu di rate card, lalu naikkan setiap kali brand menerima tanpa menawar — itu pasar yang memberi tahu Anda bahwa harganya terlalu murah.',
    },
    {
      q: 'Apakah rate card saya harus publik?',
      a: 'Kebanyakan kreator sebaiknya tidak mempublikasikan harga mereka. Harga publik mudah ditawar rendah dan mengundang tawar-menawar. Simpan angkanya secara privat dan bagikan hanya ke brand yang sudah Anda periksa — itulah yang dilakukan Spotena: rate card Anda tersembunyi sampai Anda menyetujui brand terverifikasi.',
    },
    {
      q: 'Apa itu hak pakai dan kenapa penting?',
      a: 'Hak pakai menyatakan berapa lama brand boleh memakai konten Anda — di iklan mereka, di situs mereka, di toko. Pemakaian 30 hari adalah patokan umum; setiap bulan tambahan harus lebih mahal, biasanya 10–20% dari biaya postingan per bulan. Kreator paling banyak kehilangan uang di sini karena tidak mencantumkannya: brand bisa menjalankan wajah Anda di iklan selama setahun dengan harga satu postingan.',
    },
    {
      q: 'Seberapa sering saya harus memperbarui rate card?',
      a: 'Tinjau lagi setiap kali audiens Anda tumbuh sekitar 25%, setelah sebuah postingan viral, atau setiap tiga bulan — mana yang lebih dulu. Naikkan harga saat brand menerima tanpa menawar, saat Anda menambah format baru, atau saat brand meminta hak pakai atau eksklusivitas. Rate card yang tidak pernah berubah adalah rate card yang terlalu murah.',
    },
  ],
  relatedTitle: 'Lanjut baca',
  related: [
    { href: '/harga-endorsement-instagram', label: 'Harga endorsement Instagram', desc: 'kisaran tarif per tier kreator dalam Rupiah' },
    { href: '/how-much-to-charge', label: 'Berapa tarif yang harus dipasang', desc: 'benchmark TikTok, Reel, dan mention live YouTube' },
    { href: '/rate-card-screenshot', label: 'Kenapa rate card jangan berupa screenshot', desc: 'lima cara harga screenshot bocor dan kedaluwarsa' },
  ],
  ctaTitle: 'Ubah panduan ini jadi halaman privat',
  ctaDesc:
    'Klaim nama Anda, isi harga Anda sekali, dan bagikan satu link. Brand meminta akses — Anda yang menyetujui siapa yang melihat angkanya.',
  ctaButton: 'Klaim halaman rate card gratis',
  ctaTemplateButton: 'Salin template gratis',
};
