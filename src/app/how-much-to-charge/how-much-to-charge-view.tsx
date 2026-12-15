'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Check, ShieldCheck, Sparkles } from 'lucide-react';

/**
 * "How much to charge for a TikTok / Reel / YouTube live mention" — the
 * per-format pricing guide (SEO content backlog #4). One URL serves every
 * locale, so the copy follows the guide-page pattern: EN + ID inline,
 * chosen from the active i18n language. Benchmarks assume ~50k followers
 * with solid engagement and are labelled as typical ranges, not a price
 * list — the calculator turns them into the reader's own numbers.
 */
export default function HowMuchToChargeView() {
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

      <h2 className="text-xl font-semibold text-gray-900 mt-10">{copy.benchmarkTitle}</h2>
      <p className="mt-2 text-sm text-gray-500 leading-relaxed">{copy.benchmarkNote}</p>
      <div className="mt-3 overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-left text-gray-500">
              <th className="px-4 py-2.5 font-medium">{copy.tableFormat}</th>
              <th className="px-4 py-2.5 font-medium">{copy.tablePrice}</th>
              <th className="px-4 py-2.5 font-medium">{copy.tableWhy}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-gray-700">
            {copy.benchmarkRows.map(([format, price, why]) => (
              <tr key={format}>
                <td className="px-4 py-2.5 font-medium text-gray-900">{format}</td>
                <td className="px-4 py-2.5 font-medium text-gray-900 whitespace-nowrap">{price}</td>
                <td className="px-4 py-2.5">{why}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-gray-400 leading-relaxed">{copy.benchmarkDisclaimer}</p>

      <h2 className="text-xl font-semibold text-gray-900 mt-10">{copy.movesTitle}</h2>
      <ul className="mt-3 space-y-2">
        {copy.movesItems.map((item) => (
          <li key={item} className="flex gap-2 text-[15px] text-gray-700">
            <Check className="w-5 h-5 shrink-0 text-emerald-600" />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <h2 className="text-xl font-semibold text-gray-900 mt-10">{copy.liveTitle}</h2>
      <div className="mt-3 space-y-4 text-[15px] text-gray-700 leading-relaxed">
        {copy.liveParagraphs.map((p, i) => (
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

      <p className="mt-8 text-sm text-gray-600 leading-relaxed">
        {copy.calculatorLine}{' '}
        <Link href="/rate-calculator" className="text-primary-600 font-medium hover:text-primary-700">
          {copy.calculatorLink}
        </Link>
        {copy.calculatorLineEnd}
      </p>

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
            href="/rate-card-guide"
            className="inline-flex items-center gap-2 rounded-full bg-white border border-primary-200 px-5 py-2.5 text-sm font-semibold text-primary-700 hover:bg-primary-50"
          >
            {copy.ctaGuideButton}
          </Link>
        </div>
      </div>
    </div>
  );
}

const guideEN = {
  title: 'How Much to Charge for a TikTok, Reel, or YouTube Live Mention',
  subtitle:
    'Three formats, three very different prices. Here are the benchmark ranges, what pushes your rate up or down, and how to quote a live mention so you never do three mentions for the price of one.',
  intro: [
    'A TikTok video, an Instagram Reel, and a YouTube live mention look like the same job — talk about a product for a minute — but brands pay very differently for each. The video lives on, gets recommended, and keeps selling for months. The live mention happens once, inside a stream, and most viewers never replay it. Price the format for the value it actually delivers, not for the minutes it takes you to film it.',
    'The ranges below are benchmarks, not a price list. They assume roughly 50,000 followers and solid engagement (3–6%), compiled from public creator-rate benchmarks. Your niche, your engagement, and what the brand asks for on top move you up or down — sometimes by more than the base fee itself.',
  ],
  benchmarkTitle: 'Benchmark rates at ~50,000 followers',
  benchmarkNote:
    'Typical ranges for one post or one mention, from a creator with solid engagement. Scale to your own audience with the rate calculator — followers alone do not set the price.',
  tableFormat: 'Format',
  tablePrice: 'Typical range',
  tableWhy: 'Why it costs that much',
  benchmarkRows: [
    ['TikTok video', '$150 – $500', 'Short shelf life, but the algorithm can put it in front of people far outside your following.'],
    ['Instagram Reel', '$150 – $400', 'Similar reach to TikTok, slightly lower ceiling — Reels rarely travel as far beyond your audience.'],
    ['YouTube live mention', '$100 – $300', 'Ephemeral: it happens once in a stream. Price the moment, not the shelf life it does not have.'],
    ['Instagram Story set (3 frames)', '$80 – $250', 'Gone in 24 hours, and the swipe-up audience is small — the cheapest video format.'],
    ['YouTube dedicated video', '$500 – $2,000', 'The most expensive format: it keeps working in search and recommendations for months.'],
  ] as Array<[string, string, string]>,
  benchmarkDisclaimer:
    'Micro-creators with a loyal, niche audience often charge above these ranges; creators in broad, low-engagement niches charge below. Raise your price when a brand asks for usage rights, exclusivity, or a rush deadline — and raise it again every time a brand accepts without negotiating.',
  movesTitle: 'What moves your rate up or down',
  movesItems: [
    'Engagement rate beats follower count — a 20k creator with 8% engagement can out-charge a 100k generalist.',
    'Niche spending power: finance, B2B software, and premium skincare brands pay more than fast fashion or food.',
    'Usage rights: letting the brand run your content as ads is worth 10–20% of the post fee per extra month.',
    'Exclusivity: keeping you away from competitors for 30 days typically costs 25–50% on top of the post fee.',
    'Extras with a price: raw footage, whitelisting (Spark Ads), a pinned comment, a link in the description.',
    'Rush deadlines and weekend shoots cost more — your calendar is part of the price.',
  ],
  liveTitle: 'How to quote a YouTube live mention',
  liveParagraphs: [
    'Charge per mention, and say how many mentions the price covers. One 60-second mention is the unit; a second mention, a pinned comment, or a link in the description are separate line items. Bundling them into one vague "live mention" price is how creators end up doing three mentions for the price of one.',
    'A live mention is also the format where your concurrent viewers matter more than your subscribers. Quote your average live concurrent viewers alongside your subscriber count — a brand buying a live mention is buying the room, not the archive. And because the mention vanishes when the stream ends, never bundle it with usage rights for the recording unless the brand pays for that separately.',
  ],
  mistakesTitle: 'Three mistakes to avoid',
  mistakes: [
    'Pricing all three formats the same — a live mention and a dedicated video deliver completely different value, and the brand knows it.',
    'Quoting one flat "live mention" price with no mention count — the brand will reasonably assume it covers as many as they ask for.',
    'Forgetting the extras: a pinned comment, a description link, or letting the brand clip the mention for ads are all billable, and they are the easiest money to leave on the table.',
  ],
  faqTitle: 'Frequently asked questions',
  faq: [
    {
      q: 'How much should a creator with 50,000 followers charge for a TikTok video?',
      a: 'A typical range is $150–$500 for a TikTok video at around 50,000 followers with solid engagement. Creators in a narrow, high-spending niche or with engagement above 6% often charge above that; broad, low-engagement accounts charge below it. Raise the price when the brand asks for usage rights, exclusivity, or a rush deadline.',
    },
    {
      q: 'Why does a YouTube live mention cost less than a dedicated video?',
      a: 'A live mention is ephemeral: it happens once, inside a stream, and most viewers never replay it. A dedicated video keeps working for months in search and recommendations, so it commands $500–$2,000 at the same audience size while a live mention typically runs $100–$300. Price the mention for the moment, not for the shelf life it does not have.',
    },
    {
      q: 'Should I charge per mention or per stream for a live mention?',
      a: 'Charge per mention, and say how many mentions the price covers. One 60-second mention is the unit; a second mention, a pinned comment, or a link in the description are separate line items. Bundling them into one vague "live mention" price is how creators end up doing three mentions for the price of one.',
    },
    {
      q: 'What raises my rate the most?',
      a: 'Engagement rate and niche beat follower count. A 20,000-follower creator with 8% engagement in a niche brands pay to reach (finance, B2B software, premium skincare) can out-charge a 100,000-follower generalist. After that, usage rights — letting the brand run your content as ads — and exclusivity add the most on top of the base fee.',
    },
  ],
  calculatorLine: 'Want numbers for your own following and engagement?',
  calculatorLink: 'Run the free rate calculator',
  calculatorLineEnd: ' — it turns your followers and engagement rate into a suggested range per format.',
  relatedTitle: 'Keep going',
  related: [
    { href: '/rate-card-template', label: 'Free rate card template', desc: 'copy-paste packages and terms to put these rates into' },
    { href: '/rate-card-screenshot', label: 'Why your rate card should not be a screenshot', desc: 'the five ways screenshot pricing leaks' },
    { href: '/live-chat-moderation', label: 'YouTube live chat moderation', desc: 'keep scam links out of the stream you sell mentions in' },
  ],
  ctaTitle: 'Put these rates on a live private page',
  ctaDesc:
    'Claim your name, fill in your rates once, and share one link. Brands request access — you approve who sees the numbers.',
  ctaButton: 'Claim your free rate card page',
  ctaGuideButton: 'Read the full rate card guide',
};

const guideID = {
  title: 'Berapa Harga yang Harus Dipasang untuk TikTok, Reel, atau Sebutan Live YouTube',
  subtitle:
    'Tiga format, tiga harga yang sangat berbeda. Ini kisaran harga patokannya, apa yang menaikkan atau menurunkan rate Anda, dan cara mengutip sebutan live supaya Anda tidak mengerjakan tiga sebutan dengan harga satu.',
  intro: [
    'Video TikTok, Reel Instagram, dan sebutan live YouTube kelihatannya pekerjaan yang sama — membicarakan produk selama satu menit — tapi brand membayar sangat berbeda untuk masing-masing. Video terus hidup, direkomendasikan, dan terus menjual selama berbulan-bulan. Sebutan live terjadi sekali, di dalam stream, dan sebagian besar penonton tidak pernah memutar ulang. Beri harga sesuai nilai yang benar-benar diberikan format itu, bukan sesuai menit yang Anda butuhkan untuk merekamnya.',
    'Kisaran di bawah ini adalah patokan, bukan daftar harga. Kisaran ini mengasumsikan sekitar 50.000 followers dengan engagement yang bagus (3–6%), disusun dari patokan harga kreator yang dipublikasikan. Niche Anda, engagement Anda, dan apa yang diminta brand di luar itu bisa menaikkan atau menurunkan harga — kadang lebih besar dari biaya dasarnya sendiri.',
  ],
  benchmarkTitle: 'Harga patokan di ~50.000 followers',
  benchmarkNote:
    'Kisaran umum untuk satu postingan atau satu sebutan, dari kreator dengan engagement yang bagus. Sesuaikan dengan audiens Anda lewat kalkulator rate — jumlah followers saja tidak menentukan harga.',
  tableFormat: 'Format',
  tablePrice: 'Kisaran umum',
  tableWhy: 'Kenapa harganya segitu',
  benchmarkRows: [
    ['Video TikTok', '$150 – $500', 'Umur pendek, tapi algoritma bisa menampilkannya ke orang jauh di luar followers Anda.'],
    ['Reel Instagram', '$150 – $400', 'Jangkauan mirip TikTok, batas atas sedikit lebih rendah — Reel jarang menyebar sejauh itu di luar audiens Anda.'],
    ['Sebutan live YouTube', '$100 – $300', 'Sekali lewat: terjadi satu kali di dalam stream. Beri harga untuk momennya, bukan untuk umur simpan yang tidak dimilikinya.'],
    ['Story Instagram (3 frame)', '$80 – $250', 'Hilang dalam 24 jam, dan audiens yang swipe-up kecil — format video termurah.'],
    ['Video khusus YouTube', '$500 – $2.000', 'Format termahal: terus bekerja di pencarian dan rekomendasi selama berbulan-bulan.'],
  ] as Array<[string, string, string]>,
  benchmarkDisclaimer:
    'Kreator mikro dengan audiens setia di niche tertentu sering memasang harga di atas kisaran ini; kreator di niche luas dengan engagement rendah di bawahnya. Naikkan harga saat brand meminta hak pakai, eksklusivitas, atau deadline mepet — dan naikkan lagi setiap kali brand menerima tanpa menawar.',
  movesTitle: 'Apa yang menaikkan atau menurunkan rate Anda',
  movesItems: [
    'Engagement rate mengalahkan jumlah followers — kreator 20 ribu followers dengan engagement 8% bisa memasang harga lebih tinggi dari generalis 100 ribu followers.',
    'Daya beli niche: brand keuangan, software B2B, dan skincare premium membayar lebih daripada fast fashion atau makanan.',
    'Hak pakai: membiarkan brand menjalankan konten Anda sebagai iklan bernilai 10–20% dari biaya postingan per bulan tambahan.',
    'Eksklusivitas: menjauhkan Anda dari kompetitor selama 30 hari biasanya 25–50% di atas biaya postingan.',
    'Tambahan yang ada harganya: footage mentah, whitelisting (Spark Ads), komentar yang disematkan, link di deskripsi.',
    'Deadline mepet dan syuting akhir pekan lebih mahal — kalender Anda adalah bagian dari harga.',
  ],
  liveTitle: 'Cara mengutip sebutan live YouTube',
  liveParagraphs: [
    'Kenakan biaya per sebutan, dan sebutkan berapa sebutan yang dicakup harga itu. Satu sebutan 60 detik adalah satuannya; sebutan kedua, komentar yang disematkan, atau link di deskripsi adalah item terpisah. Menggabungkannya dalam satu harga "sebutan live" yang samar adalah cara kreator akhirnya mengerjakan tiga sebutan dengan harga satu.',
    'Sebutan live juga format di mana jumlah penonton bersamaan Anda lebih penting daripada jumlah subscribers. Cantumkan rata-rata penonton live Anda bersama jumlah subscribers — brand yang membeli sebutan live membeli ruangan itu, bukan arsipnya. Dan karena sebutan itu hilang saat stream berakhir, jangan pernah menggabungkannya dengan hak pakai untuk rekaman kecuali brand membayar itu secara terpisah.',
  ],
  mistakesTitle: 'Tiga kesalahan yang harus dihindari',
  mistakes: [
    'Memberi harga yang sama untuk ketiga format — sebutan live dan video khusus memberikan nilai yang sangat berbeda, dan brand tahu itu.',
    'Mengutip satu harga datar "sebutan live" tanpa jumlah sebutan — brand akan menganggap harga itu mencakup sebanyak yang mereka minta.',
    'Melupakan tambahan: komentar yang disematkan, link deskripsi, atau membiarkan brand memotong sebutan itu untuk iklan semuanya bisa ditagih, dan itu uang termudah yang tertinggal di meja.',
  ],
  faqTitle: 'Pertanyaan yang sering ditanyakan',
  faq: [
    {
      q: 'Berapa kreator dengan 50.000 followers harus memasang harga untuk video TikTok?',
      a: 'Kisaran umum adalah $150–$500 untuk video TikTok dengan sekitar 50.000 followers dan engagement yang bagus. Kreator di niche sempit dengan pengeluaran tinggi atau engagement di atas 6% sering memasang harga di atas itu; akun luas dengan engagement rendah di bawahnya. Naikkan harga saat brand meminta hak pakai, eksklusivitas, atau deadline mepet.',
    },
    {
      q: 'Kenapa sebutan live YouTube lebih murah daripada video khusus?',
      a: 'Sebutan live bersifat sementara: terjadi sekali, di dalam stream, dan sebagian besar penonton tidak pernah memutar ulang. Video khusus terus bekerja selama berbulan-bulan di pencarian dan rekomendasi, jadi harganya $500–$2.000 dengan ukuran audiens yang sama sementara sebutan live biasanya $100–$300. Beri harga sebutan untuk momennya, bukan untuk umur simpan yang tidak dimilikinya.',
    },
    {
      q: 'Apakah saya harus menagih per sebutan atau per stream untuk sebutan live?',
      a: 'Tagih per sebutan, dan sebutkan berapa sebutan yang dicakup harga itu. Satu sebutan 60 detik adalah satuannya; sebutan kedua, komentar yang disematkan, atau link di deskripsi adalah item terpisah. Menggabungkannya dalam satu harga "sebutan live" yang samar adalah cara kreator akhirnya mengerjakan tiga sebutan dengan harga satu.',
    },
    {
      q: 'Apa yang paling menaikkan rate saya?',
      a: 'Engagement rate dan niche mengalahkan jumlah followers. Kreator 20.000 followers dengan engagement 8% di niche yang dibayar mahal oleh brand (keuangan, software B2B, skincare premium) bisa memasang harga lebih tinggi daripada generalis 100.000 followers. Setelah itu, hak pakai — membiarkan brand menjalankan konten Anda sebagai iklan — dan eksklusivitas menambah paling banyak di atas biaya dasar.',
    },
  ],
  calculatorLine: 'Mau angka untuk followers dan engagement kamu sendiri?',
  calculatorLink: 'Coba kalkulator rate gratis',
  calculatorLineEnd: ' — kalkulator ini mengubah followers dan engagement rate kamu menjadi kisaran harga per format.',
  relatedTitle: 'Lanjut baca',
  related: [
    { href: '/harga-endorsement-instagram', label: 'Harga endorsement Instagram', desc: 'kisaran tarif per tier kreator dalam Rupiah' },
    { href: '/rate-card-template', label: 'Template rate card gratis', desc: 'paket dan ketentuan siap salin untuk menaruh harga ini' },
    { href: '/rate-card-screenshot', label: 'Kenapa rate card jangan berupa screenshot', desc: 'lima cara harga screenshot bocor dan kedaluwarsa' },
  ],
  ctaTitle: 'Taruh harga ini di halaman privat',
  ctaDesc:
    'Klaim nama Anda, isi harga Anda sekali, dan bagikan satu link. Brand meminta akses — Anda yang menyetujui siapa yang melihat angkanya.',
  ctaButton: 'Klaim halaman rate card gratis',
  ctaGuideButton: 'Baca panduan rate card lengkap',
};
