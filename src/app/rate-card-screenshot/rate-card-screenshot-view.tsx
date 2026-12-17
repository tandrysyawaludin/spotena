'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ShieldCheck, Sparkles } from 'lucide-react';

/**
 * "Why your rate card shouldn't be a screenshot" — the wedge-story guide
 * (SEO content backlog #5). One URL serves every locale, so the copy
 * follows the guide-page pattern: EN + ID inline, chosen from the active
 * i18n language. It ties the screenshot habit to the product's core idea:
 * prices stay private until the creator approves a brand.
 */
export default function RateCardScreenshotView() {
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

      <h2 className="text-xl font-semibold text-gray-900 mt-10">{copy.problemsTitle}</h2>
      <ul className="mt-3 space-y-2">
        {copy.problems.map((item) => (
          <li key={item} className="flex gap-2 text-[15px] text-gray-700">
            <span className="text-red-500 font-bold shrink-0">✕</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <h2 className="text-xl font-semibold text-gray-900 mt-10">{copy.compareTitle}</h2>
      <p className="mt-2 text-sm text-gray-500 leading-relaxed">{copy.compareNote}</p>
      <div className="mt-3 overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-left text-gray-500">
              <th className="px-4 py-2.5 font-medium">{copy.tableWhat}</th>
              <th className="px-4 py-2.5 font-medium">{copy.tableScreenshot}</th>
              <th className="px-4 py-2.5 font-medium">{copy.tablePrivatePage}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-gray-700">
            {copy.compareRows.map(([what, screenshot, page]) => (
              <tr key={what}>
                <td className="px-4 py-2.5 font-medium text-gray-900">{what}</td>
                <td className="px-4 py-2.5">{screenshot}</td>
                <td className="px-4 py-2.5">{page}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="text-xl font-semibold text-gray-900 mt-10">{copy.stepsTitle}</h2>
      <ol className="mt-3 space-y-3">
        {copy.steps.map((item, i) => (
          <li key={item} className="flex gap-3 text-[15px] text-gray-700">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-600 text-xs font-semibold text-white">
              {i + 1}
            </span>
            <span className="leading-relaxed pt-0.5">{item}</span>
          </li>
        ))}
      </ol>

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
        {copy.templateLine}{' '}
        <Link href="/rate-card-template" className="text-primary-600 font-medium hover:text-primary-700">
          {copy.templateLink}
        </Link>
        {copy.templateLineEnd}{' '}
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
            href="/demo"
            className="inline-flex items-center gap-2 rounded-full bg-white border border-primary-200 px-5 py-2.5 text-sm font-semibold text-primary-700 hover:bg-primary-50"
          >
            {copy.ctaDemoButton}
          </Link>
        </div>
      </div>
    </div>
  );
}

const guideEN = {
  title: "Why Your Rate Card Shouldn't Be a Screenshot",
  subtitle:
    'Every creator has sent it: a photo of a price list, dropped into a DM. It feels fast — and it quietly costs you control, money, and leverage. Here is what goes wrong, and the two-minute fix.',
  intro: [
    'A screenshot is a price list frozen in time and stripped of context. The moment you send it, you no longer control who sees it, how old the numbers are when they are read, or what the brand does with it next. The brand can forward it to another creator to undercut you, keep it for a year, or screenshot your screenshot and pass it around a group chat.',
    'It also signals something you do not mean: that your prices are public and negotiable by default. A brand that has your full price list before it has even described the campaign will anchor on your lowest number and negotiate down from there. The fix is not a prettier image — it is a page where the brand asks first and you approve before any price is shown.',
  ],
  problemsTitle: 'What goes wrong with a screenshot',
  problems: [
    'It gets forwarded. A screenshot has no access control — one DM forward and your prices are in front of a brand you never spoke to, or a rival creator.',
    'It goes stale. Raise your prices and every screenshot already sent still shows the old ones. Brands will hold you to the number they have, not the number you charge now.',
    'It has no context. A price with no format, no usage rights, and no timeline attached invites the cheapest reading: "one post, any use, forever."',
    'It looks amateur. A blurry image in a DM says "side hustle" — and brands price you accordingly. A clean page with your name on it says you run a business.',
    'You learn nothing. A screenshot tells you nothing about who opened it, when, or how many times. A page with access requests tells you which brands are actually interested.',
  ],
  compareTitle: 'Screenshot vs. a private rate card page',
  compareNote:
    'Same prices, same packages — the difference is who controls them after you share.',
  tableWhat: '',
  tableScreenshot: 'Screenshot in a DM',
  tablePrivatePage: 'Private page (Spotena)',
  compareRows: [
    ['Who sees your prices', 'Anyone the screenshot is forwarded to', 'Only brands you approve'],
    ['Updating a price', 'Resend a new image to everyone', 'Edit once — the link stays the same'],
    ['Brand sends a brief first', 'No — prices go out before the ask', 'Yes — request with a brief, then you approve'],
    ['Looks professional', 'A blurry image in a chat', 'Your own page: spotena.com/yourname'],
    ['Knows who viewed it', 'No idea', 'Access requests show who asked and for what'],
  ] as Array<[string, string, string]>,
  stepsTitle: 'Moving off screenshots in 2 minutes',
  steps: [
    'Claim your name — your page lives at spotena.com/yourname, the same link for every brand.',
    'Paste in the packages and prices from your screenshot — the one-click template gives you three example packages to edit.',
    'Publish the card. Prices stay hidden until a brand requests access with a campaign brief and you approve it.',
    'Share the link instead of the image. Next time a brand asks "rate card-nya berapa?", send the link.',
  ],
  mistakesTitle: 'Three mistakes to avoid',
  mistakes: [
    'Sending the screenshot in the very first DM — you have handed over your prices before the brand has said a word about the campaign.',
    'Putting your prices in a public highlight — that is a screenshot with even less control, visible to everyone including rival creators.',
    'Quoting different prices to different brands for the same work — screenshots make that easy to discover and hard to explain.',
  ],
  faqTitle: 'Frequently asked questions',
  faq: [
    {
      q: 'Is sending my rate card as a screenshot really that risky?',
      a: 'Yes, because you lose control the moment you send it. A screenshot can be forwarded to other brands, posted in a group chat, or kept for months after you raised your prices. A private rate card page shows your prices only to brands you approve, and you can update the numbers in one place.',
    },
    {
      q: 'What if a brand insists on seeing my prices before sending a brief?',
      a: 'Ask for the campaign brief first — platform, format, timeline, and budget range. A brand that will not share even that much is usually shopping for the cheapest creator, not the right one. Your rate card page lets them request access with a brief, and you approve before any price is shown.',
    },
    {
      q: 'Can I still use the rate card design I already made?',
      a: 'Yes. Your packages, prices, terms, and notes transfer as-is — the design is the least important part. What changes is the delivery: a live page you can update instead of an image frozen in time.',
    },
    {
      q: 'Does a private rate card page cost anything?',
      a: 'On Spotena it is free: claim your name, fill in your rates once, and share one link. Brands request access, you approve who sees the numbers, and you can update the card any time without resending anything.',
    },
  ],
  templateLine: 'Need the words for your card? Start from the',
  templateLink: 'free rate card template',
  templateLineEnd: ', then check your numbers against the',
  calculatorLink: 'rate calculator',
  calculatorLineEnd: '.',
  relatedTitle: 'Keep going',
  related: [
    { href: '/rate-card-guide', label: 'Creator rate card guide', desc: 'what to include and how to price each format' },
    { href: '/how-much-to-charge', label: 'How much to charge', desc: 'benchmarks for a TikTok, Reel, or YouTube live mention' },
    { href: '/live-chat-moderation', label: 'YouTube live chat moderation', desc: 'keep scam links out of your stream chat' },
  ],
  ctaTitle: 'Stop sending screenshots. Send one link.',
  ctaDesc:
    'Claim your name, fill in your rates once, and share one link. Brands request access — you approve who sees the numbers.',
  ctaButton: 'Claim your free rate card page',
  ctaDemoButton: 'See an example channel',
};

const guideID = {
  title: 'Kenapa Rate Card Kamu Sebaiknya Bukan Screenshot',
  subtitle:
    'Setiap kreator pernah mengirimnya: foto daftar harga, dilempar ke DM. Terasa cepat — tapi diam-diam mengorbankan kontrol, uang, dan posisi tawar Anda. Ini yang salah, dan cara memperbaikinya dalam dua menit.',
  intro: [
    'Screenshot adalah daftar harga yang membeku dalam waktu dan kehilangan konteks. Begitu Anda mengirimnya, Anda tidak lagi mengontrol siapa yang melihatnya, seberapa lama angka itu saat dibaca, atau apa yang dilakukan brand dengannya. Brand bisa meneruskannya ke kreator lain untuk menekan harga Anda, menyimpannya setahun, atau men-screenshot screenshot Anda lalu menyebarkannya di grup chat.',
    'Screenshot juga memberi sinyal yang tidak Anda maksud: bahwa harga Anda publik dan bisa ditawar begitu saja. Brand yang sudah memegang daftar harga lengkap Anda sebelum menjelaskan kampanyenya akan berpatokan pada angka terendah Anda dan menawar ke bawah dari sana. Solusinya bukan gambar yang lebih cantik — melainkan halaman di mana brand meminta dulu dan Anda menyetujui sebelum harga apa pun ditampilkan.',
  ],
  problemsTitle: 'Apa yang salah dengan screenshot',
  problems: [
    'Mudah diteruskan. Screenshot tidak punya kontrol akses — sekali diteruskan lewat DM, harga Anda sudah ada di depan brand yang tidak pernah Anda ajak bicara, atau kreator pesaing.',
    'Cepat basi. Begitu Anda menaikkan harga, semua screenshot yang sudah terkirim masih menampilkan harga lama. Brand akan berpegang pada angka yang mereka punya, bukan angka yang Anda kenakan sekarang.',
    'Tanpa konteks. Harga tanpa format, tanpa hak pakai, dan tanpa timeline mengundang tafsir termurah: "satu postingan, dipakai apa saja, selamanya."',
    'Terlihat amatir. Gambar buram di DM berkata "sampingan" — dan brand akan memberi harga sesuai itu. Halaman rapi dengan nama Anda berkata Anda menjalankan bisnis.',
    'Anda tidak belajar apa-apa. Screenshot tidak memberi tahu siapa yang membukanya, kapan, atau berapa kali. Halaman dengan permintaan akses memberi tahu brand mana yang benar-benar tertarik.',
  ],
  compareTitle: 'Screenshot vs. halaman rate card privat',
  compareNote:
    'Harga sama, paket sama — bedanya siapa yang mengontrol setelah Anda bagikan.',
  tableWhat: '',
  tableScreenshot: 'Screenshot di DM',
  tablePrivatePage: 'Halaman privat (Spotena)',
  compareRows: [
    ['Siapa yang melihat harga Anda', 'Siapa pun yang menerima terusan screenshot', 'Hanya brand yang Anda setujui'],
    ['Mengubah harga', 'Kirim gambar baru ke semua orang', 'Edit sekali — link tetap sama'],
    ['Brand mengirim brief dulu', 'Tidak — harga keluar sebelum permintaan', 'Ya — minta akses dengan brief, lalu Anda setujui'],
    ['Terlihat profesional', 'Gambar buram di chat', 'Halaman Anda sendiri: spotena.com/namaanda'],
    ['Tahu siapa yang melihat', 'Tidak tahu sama sekali', 'Permintaan akses menunjukkan siapa yang meminta dan untuk apa'],
  ] as Array<[string, string, string]>,
  stepsTitle: 'Pindah dari screenshot dalam 2 menit',
  steps: [
    'Klaim nama Anda — halaman Anda ada di spotena.com/namaanda, satu link yang sama untuk semua brand.',
    'Tempel paket dan harga dari screenshot Anda — template sekali klik memberi tiga contoh paket untuk diedit.',
    'Publikasikan kartunya. Harga tetap tersembunyi sampai brand meminta akses dengan brief kampanye dan Anda menyetujuinya.',
    'Bagikan link, bukan gambar. Lain kali brand bertanya "rate card-nya berapa?", kirim linknya.',
  ],
  mistakesTitle: 'Tiga kesalahan yang harus dihindari',
  mistakes: [
    'Mengirim screenshot di DM pertama — Anda sudah menyerahkan harga sebelum brand berkata apa pun tentang kampanyenya.',
    'Menaruh harga di highlight publik — itu screenshot dengan kontrol yang lebih sedikit, terlihat oleh semua orang termasuk kreator pesaing.',
    'Memberi harga berbeda ke brand yang berbeda untuk pekerjaan yang sama — screenshot membuat itu mudah ketahuan dan sulit dijelaskan.',
  ],
  faqTitle: 'Pertanyaan yang sering ditanyakan',
  faq: [
    {
      q: 'Apakah mengirim rate card sebagai screenshot benar-benar berisiko?',
      a: 'Ya, karena Anda kehilangan kontrol begitu mengirimnya. Screenshot bisa diteruskan ke brand lain, diposting di grup chat, atau disimpan berbulan-bulan setelah Anda menaikkan harga. Halaman rate card privat hanya menampilkan harga Anda ke brand yang Anda setujui, dan Anda bisa memperbarui angkanya di satu tempat.',
    },
    {
      q: 'Bagaimana kalau brand bersikeras melihat harga saya sebelum mengirim brief?',
      a: 'Minta brief kampanyenya dulu — platform, format, timeline, dan kisaran budget. Brand yang tidak mau membagikan itu saja biasanya sedang mencari kreator termurah, bukan kreator yang tepat. Halaman rate card Anda memungkinkan mereka meminta akses dengan brief, dan Anda menyetujui sebelum harga apa pun ditampilkan.',
    },
    {
      q: 'Apakah saya masih bisa memakai desain rate card yang sudah saya buat?',
      a: 'Ya. Paket, harga, ketentuan, dan catatan Anda pindah apa adanya — desain adalah bagian yang paling tidak penting. Yang berubah adalah cara penyampaiannya: halaman live yang bisa Anda perbarui, bukan gambar yang membeku dalam waktu.',
    },
    {
      q: 'Apakah halaman rate card privat berbayar?',
      a: 'Di Spotena gratis: klaim nama Anda, isi harga Anda sekali, dan bagikan satu link. Brand meminta akses, Anda menyetujui siapa yang melihat angkanya, dan Anda bisa memperbarui kartu kapan saja tanpa mengirim ulang apa pun.',
    },
  ],
  templateLine: 'Butuh kata-kata untuk kartu Anda? Mulai dari',
  templateLink: 'template rate card gratis',
  templateLineEnd: ', lalu cek angka Anda dengan',
  calculatorLink: 'kalkulator rate',
  calculatorLineEnd: '.',
  relatedTitle: 'Lanjut baca',
  related: [
    { href: '/harga-endorsement-instagram', label: 'Harga endorsement Instagram', desc: 'kisaran tarif per tier kreator dalam Rupiah' },
    { href: '/rate-card-guide', label: 'Panduan rate card kreator', desc: 'apa saja yang perlu dicantumkan dan cara menentukan harga tiap format' },
    { href: '/how-much-to-charge', label: 'Berapa tarif yang wajar', desc: 'patokan harga TikTok, Reel, dan mention live YouTube' },
  ],
  ctaTitle: 'Berhenti mengirim screenshot. Kirim satu link.',
  ctaDesc:
    'Klaim nama Anda, isi harga Anda sekali, dan bagikan satu link. Brand meminta akses — Anda yang menyetujui siapa yang melihat angkanya.',
  ctaButton: 'Klaim halaman rate card gratis',
  ctaDemoButton: 'Lihat contoh channel',
};
