'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ChevronDown, HelpCircle } from 'lucide-react';
import FeatureGuide from '@/components/FeatureGuide';
import JsonLd from '@/components/JsonLd';

interface FAQ {
  q: string;
  a: string;
}

interface Topic {
  title: string;
  faqs: FAQ[];
}

export default function HelpCenter() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language.startsWith('id') ? 'id' : 'en';
  const topics: Topic[] = lang === 'id' ? helpTopicsID : helpTopicsEN;
  const [open, setOpen] = useState<string | null>(null);

  // FAQPage JSON-LD: every Q&A in the topics list becomes a Question
  // node, eligible for Google's "People also ask" + FAQ rich result.
  // Aggregating across all topics is fine — the schema doesn't require
  // a single subject per FAQPage.
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: topics.flatMap((topic) =>
      topic.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.a,
        },
      })),
    ),
  };


  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <JsonLd data={faqLd} />
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 mb-6">
        <ArrowLeft className="w-4 h-4" /> {t('legal.backHome')}
      </Link>

      <div className="flex items-center gap-3 mb-2">
        <HelpCircle className="w-7 h-7 text-primary-600" />
        <h1 className="text-3xl font-bold text-gray-900">{t('help.title')}</h1>
      </div>
      <p className="text-gray-500 mb-8">{t('help.subtitle')}</p>

      <FeatureGuide variant="full" />

      <h2 className="text-2xl font-bold text-gray-900 mt-14 mb-6">{t('home.faqTitle')}</h2>
      <div className="space-y-10">
        {topics.map((topic, i) => (
          <section key={i}>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">{topic.title}</h2>
            <div className="divide-y divide-gray-100 border border-gray-100 rounded-xl bg-white">
              {topic.faqs.map((faq, j) => {
                const key = `${i}-${j}`;
                const isOpen = open === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setOpen(isOpen ? null : key)}
                    className="w-full text-left px-5 py-4 hover:bg-gray-50"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-medium text-gray-900 text-[15px]">{faq.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      />
                    </div>
                    {isOpen && (
                      <p className="mt-3 text-sm text-gray-600 leading-relaxed">{faq.a}</p>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <h2 className="text-2xl font-bold text-gray-900 mt-14 mb-4">
        {lang === 'id' ? 'Panduan kreator' : 'Creator guides'}
      </h2>
      <ul className="space-y-2 text-sm">
        {(lang === 'id'
          ? [
              ['/rate-card-template', 'Template rate card gratis (copy-paste)'],
              ['/rate-calculator', 'Kalkulator tarif endorsement'],
              ['/harga-endorsement-instagram', 'Harga endorsement Instagram per tier'],
              ['/rate-card-guide', 'Cara membuat rate card untuk kreator'],
              ['/how-much-to-charge', 'Berapa tarif TikTok, Reel, dan live YouTube?'],
              ['/rate-card-screenshot', 'Kenapa rate card kamu jangan cuma screenshot'],
              ['/live-chat-moderation', 'Moderasi chat live YouTube: blokir komentar scam'],
            ]
          : [
              ['/rate-card-template', 'Free rate card template (copy-paste)'],
              ['/rate-calculator', 'Creator rate calculator'],
              ['/rate-card-guide', 'Creator rate card guide: what to include, how to price'],
              ['/how-much-to-charge', 'How much to charge for a TikTok, Reel, or YouTube live mention'],
              ['/rate-card-screenshot', "Why your rate card shouldn't be a screenshot"],
              ['/live-chat-moderation', 'YouTube live chat moderation: block scam comments'],
            ]
        ).map(([href, label]) => (
          <li key={href}>
            <Link href={href} className="text-primary-600 hover:text-primary-700">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

const helpTopicsEN: Topic[] = [
  {
    title: 'Getting started',
    faqs: [
      {
        q: 'What is Spotena?',
        a: 'Spotena is a free channel page for influencers. You can share a private rate card with verified brands, and host moderated chat next to a YouTube live stream.',
      },
      {
        q: 'How do I sign in?',
        a: 'Use Continue with Google, or create an account with your email and a password. Pick influencer if you are a creator, or brand if you want to request rate cards.',
      },
      {
        q: 'Do viewers need an account to watch?',
        a: 'No. Anyone with the link can watch a stream and read chat. To send chat messages, viewers do need to sign in (so we can hold them accountable for the messages they send).',
      },
    ],
  },
  {
    title: 'Going live',
    faqs: [
      {
        q: 'How do I start a stream?',
        a: 'First, start your live broadcast on YouTube as you normally would and copy the video URL. Then, on Spotena, sign in, click "Go Live", paste the URL, give your stream a title, and hit "Go live". Your viewers join via your Spotena stream link — the YouTube video plays at the top, our chat lives at the bottom.',
      },
      {
        q: 'What YouTube URL formats are supported?',
        a: 'Both regular and short forms work: https://youtube.com/watch?v=…, https://youtu.be/…, https://youtube.com/live/…, https://youtube.com/embed/…, and the bare 11-character video id.',
      },
      {
        q: 'How do I end a stream?',
        a: 'On the stream page, the host sees an "End stream" button. Clicking it tears down the chat room and removes the stream from the browse list. Ending the live broadcast on YouTube does not automatically end your Spotena stream — please use the button.',
      },
    ],
  },
  {
    title: 'Healthy chat & moderation',
    faqs: [
      {
        q: 'How is chat moderated?',
        a: 'Every message goes through two stages. First, an instant wordlist filter blocks the worst language. Second, when AI moderation is enabled (HuggingFace toxic-bert), an asynchronous AI classifier reviews messages and retroactively removes anything flagged as toxic at high confidence. You will see a small badge on the chat header when AI moderation is active.',
      },
      {
        q: 'Why was my message blocked?',
        a: 'Messages can be blocked for offensive language, all-caps shouting, being too long (max 500 chars), or hitting the rate limit (~5 messages every few seconds). Try rephrasing and slow down between sends.',
      },
      {
        q: 'What happens to chat when a stream ends?',
        a: 'The host ends the stream and it leaves the public live list. Messages are stored with that stream so moderation can delete scams and toxic posts. They are not shown on the public channel page after the stream ends.',
      },
    ],
  },
  {
    title: 'Rate cards',
    faqs: [
      {
        q: 'Who can see my rate card?',
        a: 'Only a brand you approve. The public channel page does not list your prices. A brand sends a request with a campaign brief, and you choose whether to release the rate card.',
      },
      {
        q: 'What does a brand need before requesting a rate card?',
        a: 'A brand account and a company profile. Spotena uses that profile so you can see who is asking before you share pricing.',
      },
    ],
  },
  {
    title: 'Pricing & beta',
    faqs: [
      {
        q: 'How much does Spotena cost?',
        a: 'During beta, Spotena is 100% free for everyone — both viewers and streamers. The list price is shown so you know what to expect when we leave beta.',
      },
      {
        q: 'When does beta end?',
        a: 'There is no fixed end date. We will give creators advance notice in-app and via email well before any pricing change.',
      },
    ],
  },
];

const helpTopicsID: Topic[] = [
  {
    title: 'Memulai',
    faqs: [
      {
        q: 'Apa itu Spotena?',
        a: 'Spotena adalah halaman channel gratis untuk influencer. Anda bisa membagikan rate card privat ke brand terverifikasi, dan menjalankan chat termoderasi di samping live YouTube.',
      },
      {
        q: 'Bagaimana cara masuk?',
        a: 'Pakai Lanjutkan dengan Google, atau buat akun dengan email dan kata sandi. Pilih influencer jika Anda kreator, atau brand jika Anda ingin meminta rate card.',
      },
      {
        q: 'Apakah penonton harus punya akun?',
        a: 'Tidak — siapa saja bisa menonton dan membaca chat. Untuk mengirim pesan ke chat, Anda perlu masuk dulu supaya bisa bertanggung jawab atas pesan yang dikirim.',
      },
    ],
  },
  {
    title: 'Mulai siaran',
    faqs: [
      {
        q: 'Bagaimana cara mulai live?',
        a: 'Pertama, mulai live di YouTube seperti biasa dan salin URL videonya. Lalu di Spotena, masuk, klik "Go Live", tempelkan URL, beri judul, dan tekan "Go live". Penonton membuka link Spotena Anda — video YouTube tampil di atas, chat Spotena di bawah.',
      },
      {
        q: 'Format URL YouTube apa yang didukung?',
        a: 'Semua format umum: https://youtube.com/watch?v=…, https://youtu.be/…, https://youtube.com/live/…, https://youtube.com/embed/…, dan ID video 11 karakter.',
      },
      {
        q: 'Bagaimana cara mengakhiri siaran?',
        a: 'Di halaman live, host akan melihat tombol "Akhiri siaran". Menekan tombol ini akan membersihkan ruang chat dan menghapus stream dari daftar. Mengakhiri live di YouTube saja tidak otomatis mengakhiri stream Spotena.',
      },
    ],
  },
  {
    title: 'Chat sehat & moderasi',
    faqs: [
      {
        q: 'Bagaimana chat dimoderasi?',
        a: 'Setiap pesan melalui dua tahap. Pertama, filter kata menyaring kata kasar secara instan. Kedua, jika moderasi AI aktif (HuggingFace toxic-bert), pesan dikirim ke klasifikator AI; kalau dinilai toksik dengan keyakinan tinggi, pesan dihapus dari semua viewer. Saat AI aktif, ada label kecil di header chat.',
      },
      {
        q: 'Kenapa pesan saya diblok?',
        a: 'Pesan dapat diblok karena bahasa kasar, semua huruf besar (teriak), terlalu panjang (maks 500 karakter), atau melebihi batas kecepatan (sekitar 5 pesan dalam beberapa detik). Coba ulang dan beri jeda.',
      },
      {
        q: 'Apa yang terjadi pada chat setelah siaran berakhir?',
        a: 'Host mengakhiri siaran dan siaran itu keluar dari daftar live publik. Pesan disimpan bersama siaran itu supaya moderasi bisa menghapus scam dan posting toksik. Pesan tidak ditampilkan di halaman channel publik setelah siaran berakhir.',
      },
    ],
  },
  {
    title: 'Rate card',
    faqs: [
      {
        q: 'Siapa yang bisa melihat rate card saya?',
        a: 'Hanya brand yang Anda setujui. Halaman channel publik tidak mencantumkan harga. Brand mengirim permintaan dengan ringkasan kampanye, dan Anda yang memutuskan apakah rate card dibuka.',
      },
      {
        q: 'Apa yang dibutuhkan brand sebelum meminta rate card?',
        a: 'Akun brand dan profil perusahaan. Spotena memakai profil itu supaya Anda bisa melihat siapa yang bertanya sebelum membagikan harga.',
      },
    ],
  },
  {
    title: 'Harga & beta',
    faqs: [
      {
        q: 'Berapa biayanya?',
        a: 'Selama beta, Spotena gratis 100% baik untuk viewer maupun streamer. Harga normal kami tampilkan supaya tidak kaget saat beta selesai.',
      },
      {
        q: 'Kapan beta selesai?',
        a: 'Belum ada tanggal pasti. Sebelum ada perubahan harga, kami pasti memberi tahu kreator jauh-jauh hari lewat aplikasi dan email.',
      },
    ],
  },
];
