'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ShieldCheck, Sparkles } from 'lucide-react';

/**
 * "YouTube live chat moderation" — the scam-block story for streamers
 * (SEO content backlog #6, the last item in the backlog). One URL serves
 * every locale, so the copy follows the guide-page pattern: EN + ID
 * inline, chosen from the active i18n language. It ties the live-chat
 * moderation feature to the product's second act: a moderated chat your
 * viewers help protect, on the channel page you already share.
 */
export default function LiveChatModerationView() {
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

      <h2 className="text-xl font-semibold text-gray-900 mt-10">{copy.howTitle}</h2>
      <ol className="mt-3 space-y-3">
        {copy.howSteps.map((item, i) => (
          <li key={item} className="flex gap-3 text-[15px] text-gray-700">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-600 text-xs font-semibold text-white">
              {i + 1}
            </span>
            <span className="leading-relaxed pt-0.5">{item}</span>
          </li>
        ))}
      </ol>

      <h2 className="text-xl font-semibold text-gray-900 mt-10">{copy.compareTitle}</h2>
      <p className="mt-2 text-sm text-gray-500 leading-relaxed">{copy.compareNote}</p>
      <div className="mt-3 overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-left text-gray-500">
              <th className="px-4 py-2.5 font-medium">{copy.tableWhat}</th>
              <th className="px-4 py-2.5 font-medium">{copy.tableUnmoderated}</th>
              <th className="px-4 py-2.5 font-medium">{copy.tableModerated}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-gray-700">
            {copy.compareRows.map(([what, unmoderated, moderated]) => (
              <tr key={what}>
                <td className="px-4 py-2.5 font-medium text-gray-900">{what}</td>
                <td className="px-4 py-2.5">{unmoderated}</td>
                <td className="px-4 py-2.5">{moderated}</td>
              </tr>
            ))}
          </tbody>
        </table>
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
        {copy.liveLine}{' '}
        <Link href="/live" className="text-primary-600 font-medium hover:text-primary-700">
          {copy.liveLink}
        </Link>
        {copy.liveLineEnd}{' '}
        <Link href="/demo" className="text-primary-600 font-medium hover:text-primary-700">
          {copy.demoLink}
        </Link>
        {copy.demoLineEnd}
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
  title: 'YouTube Live Chat Moderation: Stop Scam Links Before Viewers Click',
  subtitle:
    'The moment a stream gets viewers, the chat fills with fake giveaway links, impersonator "mods", and bots telling people they won something. Here is how pattern-based moderation catches them — and how your own viewers help block them.',
  intro: [
    'A live chat scam works because it is fast and it looks official. A bot posts a link to a "giveaway" with your channel name on it, or an account named almost like yours tells viewers to click to claim a prize. One viewer clicks, loses an account or some money, and tells everyone your stream is where it happened — even though you never posted the link.',
    'YouTube’s built-in filters catch the obvious spam, but scammers reword the same link a dozen ways: a different domain, an extra character, a lookalike letter. Banning one word or one account does not stop the next variant. What stops it is matching the shape of the scam — the pattern — so every reworded copy gets caught too, and letting the people watching right now add patterns the moment a new scam appears.',
  ],
  howTitle: 'How the scam block works on Spotena',
  howSteps: [
    'Go live from your Spotena channel page. Your YouTube stream embeds there, and your viewers chat on your page instead of scattered across platforms.',
    'When a scam link appears, any signed-in viewer can contribute the pattern — not just you or your mods. The first person who spots it blocks it for everyone.',
    'Matching is pattern-tolerant: variations of a blocked scam — a different domain, leetspeak, an extra dot — are caught as the same pattern instead of slipping through because one letter changed.',
    'Blocked messages never reach the chat, so nobody can click the link. You can review what was blocked and remove a pattern that was added by mistake.',
  ],
  compareTitle: 'Unmoderated chat vs. a moderated chat',
  compareNote:
    'Same stream, same viewers — the difference is who the chat protects.',
  tableWhat: '',
  tableUnmoderated: 'Chat on its own',
  tableModerated: 'Chat with Spotena moderation',
  compareRows: [
    ['A "you won" link appears', 'Sits in chat until a mod notices — viewers click meanwhile', 'Blocked the moment a viewer contributes the pattern'],
    ['Scammer rewords the link', 'New variant slips past the word filter', 'Pattern matching catches the reworded copy too'],
    ['Who can act', 'Only the streamer and mods, when they are looking', 'Any signed-in viewer, the second they spot it'],
    ['Impersonator "mod" accounts', 'Viewers have to guess who is real', 'Patterns block the impersonator’s link shape, not just one account'],
    ['Trust after the stream', 'Viewers remember the scam, not the stream', 'Viewers remember a chat that was kept clean'],
  ] as Array<[string, string, string]>,
  mistakesTitle: 'Three mistakes to avoid',
  mistakes: [
    'Relying on slow mode alone — it slows real viewers down and does nothing to a bot that only needs one message with a link in it.',
    'Banning one account and calling it done — scam bots respawn under a new name in seconds; block the pattern, not the username.',
    'Leaving moderation to "later, when I am bigger" — scammers target small and mid-size streams precisely because nobody is watching the chat yet.',
  ],
  faqTitle: 'Frequently asked questions',
  faq: [
    {
      q: 'Does Spotena replace YouTube’s own chat moderation?',
      a: 'No — it layers on top of it. YouTube still filters spam and holds messages for review on its side. Spotena adds pattern-based blocking for the scam links YouTube misses: the fake giveaway domains, impersonator accounts, and "you won" messages that are reworded slightly every time to dodge word filters.',
    },
    {
      q: 'Who can add a block pattern — only the streamer?',
      a: 'Any signed-in viewer can contribute a pattern, not just the streamer or mods. When a scam link appears mid-stream, the first viewer who spots it can block the pattern for everyone — the streamer does not have to see it first, and the chat does not have to wait for a mod to wake up.',
    },
    {
      q: 'What counts as a "pattern" — is it just a banned word?',
      a: 'A pattern is a shape of a message, not one exact word. Scammers reword the same link a dozen ways — different domains, extra characters, leetspeak — so matching is pattern-tolerant: variations of a blocked scam still get caught instead of slipping through because one letter changed.',
    },
    {
      q: 'What happens to a blocked message — can it be appealed?',
      a: 'A blocked message never reaches the chat, so nobody can click the link in it. Patterns are contributed by the community watching that stream, and the streamer can review what was blocked — a pattern that was added by mistake can be removed and the messages it caught stop being blocked.',
    },
  ],
  liveLine: 'Want to see moderated live chat in action? Browse',
  liveLink: 'channels that are live now',
  liveLineEnd: ', or look at',
  demoLink: 'the example channel',
  demoLineEnd: ' to see what a Spotena page looks like.',
  relatedTitle: 'Keep going',
  related: [
    { href: '/how-much-to-charge', label: 'How much to charge', desc: 'benchmarks for a TikTok, Reel, or YouTube live mention' },
    { href: '/rate-card-guide', label: 'Creator rate card guide', desc: 'what to include and how to price each format' },
    { href: '/rate-card-template', label: 'Free rate card template', desc: 'copy it, fill in your prices, share one private link' },
  ],
  ctaTitle: 'A chat your viewers can trust.',
  ctaDesc:
    'Claim your name, go live from your page, and let your viewers help keep the chat clean. Your rate card lives on the same page.',
  ctaButton: 'Claim your free channel page',
  ctaDemoButton: 'See an example channel',
};

const guideID = {
  title: 'Moderasi Live Chat YouTube: Hentikan Link Penipuan Sebelum Penonton Mengeklik',
  subtitle:
    'Begitu sebuah stream mulai ditonton, chat dipenuhi link giveaway palsu, "mod" peniru, dan bot yang bilang penonton menang sesuatu. Ini cara moderasi berbasis pola menangkapnya — dan bagaimana penonton Anda sendiri ikut memblokirnya.',
  intro: [
    'Penipuan di live chat berhasil karena cepat dan terlihat resmi. Sebuah bot memposting link "giveaway" dengan nama channel Anda, atau akun yang namanya hampir sama dengan Anda menyuruh penonton mengeklik untuk klaim hadiah. Satu penonton mengeklik, kehilangan akun atau uang, lalu bilang ke semua orang bahwa itu terjadi di stream Anda — padahal Anda tidak pernah memposting link itu.',
    'Filter bawaan YouTube menangkap spam yang jelas, tapi penipu menulis ulang link yang sama dengan puluhan cara: domain berbeda, karakter tambahan, huruf yang mirip. Memblokir satu kata atau satu akun tidak menghentikan varian berikutnya. Yang menghentikannya adalah mencocokkan bentuk penipuannya — polanya — sehingga setiap salinan yang ditulis ulang ikut tertangkap, dan membiarkan orang yang sedang menonton menambahkan pola begitu penipuan baru muncul.',
  ],
  howTitle: 'Cara kerja pemblokir penipuan di Spotena',
  howSteps: [
    'Live dari halaman channel Spotena Anda. Stream YouTube Anda tertanam di sana, dan penonton mengobrol di halaman Anda, bukan tersebar di berbagai platform.',
    'Saat link penipuan muncul, penonton mana pun yang sudah masuk bisa menyumbangkan polanya — bukan hanya Anda atau mod Anda. Orang pertama yang melihatnya memblokirnya untuk semua orang.',
    'Pencocokannya toleran terhadap pola: variasi dari penipuan yang diblokir — domain berbeda, leetspeak, satu titik tambahan — tertangkap sebagai pola yang sama, bukan lolos karena satu huruf berubah.',
    'Pesan yang diblokir tidak pernah sampai ke chat, jadi tidak ada yang bisa mengeklik linknya. Anda bisa meninjau apa yang diblokir dan menghapus pola yang ditambahkan karena kesalahan.',
  ],
  compareTitle: 'Chat tanpa moderasi vs. chat yang dimoderasi',
  compareNote:
    'Stream yang sama, penonton yang sama — bedanya siapa yang dilindungi chat.',
  tableWhat: '',
  tableUnmoderated: 'Chat apa adanya',
  tableModerated: 'Chat dengan moderasi Spotena',
  compareRows: [
    ['Link "kamu menang" muncul', 'Tetap di chat sampai mod menyadarinya — penonton mengeklik sementara itu', 'Diblokir begitu penonton menyumbangkan polanya'],
    ['Penipu menulis ulang linknya', 'Varian baru lolos dari filter kata', 'Pencocokan pola juga menangkap salinan yang ditulis ulang'],
    ['Siapa yang bisa bertindak', 'Hanya streamer dan mod, saat mereka sedang melihat', 'Penonton mana pun yang masuk, begitu mereka melihatnya'],
    ['Akun "mod" peniru', 'Penonton harus menebak siapa yang asli', 'Pola memblokir bentuk link penirunya, bukan cuma satu akun'],
    ['Kepercayaan setelah stream', 'Penonton mengingat penipuannya, bukan streamnya', 'Penonton mengingat chat yang dijaga tetap bersih'],
  ] as Array<[string, string, string]>,
  mistakesTitle: 'Tiga kesalahan yang harus dihindari',
  mistakes: [
    'Hanya mengandalkan slow mode — itu memperlambat penonton asli dan tidak berpengaruh pada bot yang cuma butuh satu pesan berisi link.',
    'Memblokir satu akun lalu menganggap selesai — bot penipu muncul lagi dengan nama baru dalam hitungan detik; blokir polanya, bukan nama penggunanya.',
    'Menunda moderasi sampai "nanti, kalau sudah besar" — penipu justru menargetkan stream kecil dan menengah karena belum ada yang mengawasi chatnya.',
  ],
  faqTitle: 'Pertanyaan yang sering ditanyakan',
  faq: [
    {
      q: 'Apakah Spotena menggantikan moderasi chat YouTube sendiri?',
      a: 'Tidak — Spotena melapisinya. YouTube tetap menyaring spam dan menahan pesan untuk ditinjau di sisinya. Spotena menambahkan pemblokiran berbasis pola untuk link penipuan yang lolos dari YouTube: domain giveaway palsu, akun peniru, dan pesan "kamu menang" yang ditulis ulang sedikit setiap kali untuk menghindari filter kata.',
    },
    {
      q: 'Siapa yang bisa menambahkan pola blokir — hanya streamer?',
      a: 'Penonton mana pun yang sudah masuk bisa menyumbangkan pola, bukan hanya streamer atau mod. Saat link penipuan muncul di tengah stream, penonton pertama yang melihatnya bisa memblokir pola itu untuk semua orang — streamer tidak harus melihatnya dulu, dan chat tidak harus menunggu mod bangun.',
    },
    {
      q: 'Apa itu "pola" — apakah cuma kata yang dilarang?',
      a: 'Pola adalah bentuk sebuah pesan, bukan satu kata yang persis. Penipu menulis ulang link yang sama dengan puluhan cara — domain berbeda, karakter tambahan, leetspeak — jadi pencocokannya toleran terhadap pola: variasi dari penipuan yang diblokir tetap tertangkap, bukan lolos karena satu huruf berubah.',
    },
    {
      q: 'Apa yang terjadi pada pesan yang diblokir — bisakah diajukan keberatan?',
      a: 'Pesan yang diblokir tidak pernah sampai ke chat, jadi tidak ada yang bisa mengeklik linknya. Pola disumbangkan oleh komunitas yang menonton stream itu, dan streamer bisa meninjau apa yang diblokir — pola yang ditambahkan karena kesalahan bisa dihapus, dan pesan yang tertangkap karenanya berhenti diblokir.',
    },
  ],
  liveLine: 'Mau lihat live chat yang dimoderasi beraksi? Jelajahi',
  liveLink: 'channel yang sedang live',
  liveLineEnd: ', atau lihat',
  demoLink: 'channel contoh',
  demoLineEnd: ' untuk melihat seperti apa halaman Spotena.',
  relatedTitle: 'Lanjut baca',
  related: [
    { href: '/how-much-to-charge', label: 'Berapa tarif yang wajar', desc: 'patokan harga TikTok, Reel, dan mention live YouTube' },
    { href: '/harga-endorsement-instagram', label: 'Harga endorsement Instagram', desc: 'kisaran tarif per tier kreator dalam Rupiah' },
    { href: '/rate-card-guide', label: 'Panduan rate card kreator', desc: 'apa saja yang perlu dicantumkan dan cara menentukan harga tiap format' },
  ],
  ctaTitle: 'Chat yang bisa dipercaya penonton Anda.',
  ctaDesc:
    'Klaim nama Anda, live dari halaman Anda, dan biarkan penonton ikut menjaga chat tetap bersih. Rate card Anda ada di halaman yang sama.',
  ctaButton: 'Klaim halaman channel gratis',
  ctaDemoButton: 'Lihat contoh channel',
};
