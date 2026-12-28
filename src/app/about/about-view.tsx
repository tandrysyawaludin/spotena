'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ShieldCheck, Sparkles, Zap, Globe } from 'lucide-react';

export default function About() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language.startsWith('id') ? 'id' : 'en';
  const copy = lang === 'id' ? aboutID : aboutEN;


  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 mb-8">
        <ArrowLeft className="w-4 h-4" /> {t('legal.backHome')}
      </Link>

      <h1 className="text-3xl font-bold text-gray-900">{copy.title}</h1>
      <p className="text-gray-500 mt-1">{copy.subtitle}</p>

      <div className="prose prose-gray max-w-none mt-8 space-y-5 text-gray-700 leading-relaxed">
        {copy.intro.map((p, i) => (
          <p key={i} className="text-[15px] sm:text-base">{p}</p>
        ))}
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { icon: ShieldCheck, title: copy.pillar1Title, desc: copy.pillar1Desc, bg: 'bg-emerald-50', color: 'text-emerald-700' },
          { icon: Sparkles, title: copy.pillar2Title, desc: copy.pillar2Desc, bg: 'bg-primary-50', color: 'text-primary-700' },
          { icon: Zap, title: copy.pillar3Title, desc: copy.pillar3Desc, bg: 'bg-amber-50', color: 'text-amber-700' },
          { icon: Globe, title: copy.pillar4Title, desc: copy.pillar4Desc, bg: 'bg-blue-50', color: 'text-blue-700' },
        ].map(({ icon: Icon, title, desc, bg, color }) => (
          <div key={title} className="bg-white rounded-xl border border-gray-100 p-5">
            <div className={`w-10 h-10 rounded-lg ${bg} flex items-center justify-center mb-3`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <h3 className="font-semibold text-gray-900">{title}</h3>
            <p className="mt-1 text-sm text-gray-600 leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-12">
        <h2 className="text-lg font-semibold text-gray-900">{copy.guidesTitle}</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {copy.guides.map(([href, label]) => (
            <li key={href}>
              <Link href={href} className="text-primary-600 hover:text-primary-700 underline">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const aboutEN = {
  title: 'About Spotena',
  subtitle: 'Private rate cards for brands, and moderated chat for YouTube live.',
  intro: [
    'Spotena gives every influencer a public page at spotena.com/username. Fans can find the channel. Prices stay private: a verified brand requests the rate card, and the influencer approves it before any number is shared.',
    'The same page can host a YouTube live stream. You keep broadcasting on YouTube. Spotena embeds the video and puts a moderated chat beside it. A word list blocks the worst language immediately, and an AI classifier can remove toxic messages after they are posted. Viewers can also flag scam phrases so the rest of the room stops seeing them.',
    'Chat messages are stored with the stream so moderation can delete them. When the host ends the stream, it leaves the public live list. The channel page stays up, and brands can still request a rate card.',
  ],
  pillar1Title: 'Private prices',
  pillar1Desc:
    'Rate cards stay off the public page until the influencer approves a verified brand. A signed contract shows a SHA-256 fingerprint so you can check the document still matches what was signed.',
  pillar2Title: 'Sign-in to chat',
  pillar2Desc: 'Anyone can watch. Only signed-in viewers can post, so messages can be tied to an account.',
  pillar3Title: 'Free to use',
  pillar3Desc: 'Influencers and brands can open an account, publish a rate card, and go live without a paid plan.',
  pillar4Title: 'English, Indonesian, and Japanese',
  pillar4Desc: 'The site is available in EN, ID, and JA. Word lists include English and Indonesian terms.',
  guidesTitle: 'Creator guides',
  guides: [
    ['/rate-card-template', 'Free rate card template (copy-paste)'],
    ['/rate-calculator', 'Creator rate calculator'],
    ['/rate-card-guide', 'Creator rate card guide: what to include and how to price'],
    ['/how-much-to-charge', 'How much to charge for a TikTok, Reel, or YouTube live mention'],
    ['/rate-card-screenshot', "Why your rate card shouldn't be a screenshot"],
    ['/live-chat-moderation', 'YouTube live chat moderation: block scam comments'],
  ] as [string, string][],
};

const aboutID = {
  title: 'Tentang Spotena',
  subtitle: 'Rate card privat untuk brand, dan chat termoderasi untuk live YouTube.',
  intro: [
    'Spotena memberi setiap influencer halaman publik di spotena.com/username. Penonton bisa menemukan channel. Harga tetap privat: brand terverifikasi meminta rate card, dan influencer menyetujuinya sebelum angka apa pun dibagikan.',
    'Halaman yang sama bisa menayangkan live YouTube. Anda tetap siaran di YouTube. Spotena menanamkan videonya dan menaruh chat termoderasi di sampingnya. Daftar kata memblokir bahasa terburuk seketika, dan pengklasifikasi AI dapat menghapus pesan toksik setelah terkirim. Penonton juga bisa menandai frasa scam agar ruangan tidak lagi melihatnya.',
    'Pesan chat disimpan bersama siaran supaya moderasi bisa menghapusnya. Saat host mengakhiri siaran, siaran itu keluar dari daftar live publik. Halaman channel tetap ada, dan brand masih bisa meminta rate card.',
  ],
  pillar1Title: 'Harga privat',
  pillar1Desc:
    'Rate card tidak tampil di halaman publik sampai influencer menyetujui brand terverifikasi. Kontrak yang ditandatangani menampilkan sidik jari SHA-256 supaya dokumennya bisa dicocokkan dengan yang ditandatangani.',
  pillar2Title: 'Masuk untuk chat',
  pillar2Desc: 'Siapa saja boleh menonton. Hanya penonton yang sudah masuk yang bisa mengirim pesan, sehingga pesan terikat ke akun.',
  pillar3Title: 'Gratis dipakai',
  pillar3Desc: 'Influencer dan brand bisa membuka akun, menerbitkan rate card, dan mulai live tanpa paket berbayar.',
  pillar4Title: 'Inggris, Indonesia, dan Jepang',
  pillar4Desc: 'Situs tersedia dalam EN, ID, dan JA. Daftar kata mencakup istilah bahasa Inggris dan Indonesia.',
  guidesTitle: 'Panduan kreator',
  guides: [
    ['/rate-card-template', 'Template rate card gratis (copy-paste)'],
    ['/rate-calculator', 'Kalkulator tarif endorsement'],
    ['/harga-endorsement-instagram', 'Harga endorsement Instagram per tier'],
    ['/rate-card-guide', 'Panduan rate card kreator: isi dan cara menentukan harga'],
    ['/how-much-to-charge', 'Berapa tarif TikTok, Reel, atau mention live YouTube'],
    ['/rate-card-screenshot', 'Kenapa rate card kamu jangan cuma screenshot'],
    ['/live-chat-moderation', 'Moderasi chat live YouTube: blokir komentar scam'],
  ] as [string, string][],
};
