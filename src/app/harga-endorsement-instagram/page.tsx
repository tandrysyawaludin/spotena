import type { Metadata } from 'next';

import JsonLd from '@/components/JsonLd';
import { breadcrumbListLD, buildMetadata, SITE_URL } from '@/lib/seo';

import HargaEndorsementInstagramView from './harga-endorsement-instagram-view';

export const metadata: Metadata = buildMetadata({
  title: 'Harga Endorsement Instagram 2026',
  description:
    'Harga endorsement Instagram 2026 per jumlah followers — tabel tarif Feed, Story, dan Reel dalam rupiah, plus cara mengubahnya jadi rate card privat.',
  canonicalPath: '/harga-endorsement-instagram',
  ogType: 'article',
  image: `${SITE_URL}/harga-endorsement-instagram/opengraph-image`,
});

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Berapa harga endorse IG 10k followers?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Di sekitar 10 ribu followers dengan engagement 3–6%, kisaran umumnya sekitar Rp640rb–1,7jt per Reel, Rp430rb–1,3jt per Feed post, dan Rp340rb–1,05jt per Story 3 frame. Itu titik mulai — naikkan kalau engagement Anda di atas 6% atau niche Anda sempit dan mahal.',
      },
    },
    {
      '@type': 'Question',
      name: 'Apakah harga ini termasuk usage rights?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Tidak. Harga di tabel ini adalah biaya postingan saja — konten tayang di akun Anda selama yang disepakati. Kalau brand mau memakai konten itu sebagai iklan (ads), menambahkan hak pakai biasanya 10–20% dari biaya postingan per bulan tambahan, dan harus ditulis terpisah di penawaran.',
      },
    },
    {
      '@type': 'Question',
      name: 'Bagaimana kalau brand minta harga lebih murah?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Jangan potong harga begitu saja — kecilkan paketnya. Tawarkan Story saja tanpa Reel, kurangi jumlah frame, hapus hak pakai, atau persingkat masa eksklusivitas. Brand mendapat harga yang mereka mau, Anda tetap dibayar pantas untuk pekerjaan yang benar-benar Anda lakukan.',
      },
    },
    {
      '@type': 'Question',
      name: 'How much should a creator with 10,000 followers charge for an Instagram endorsement?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'At around 10,000 followers with 3–6% engagement, a typical range is about $40–$105 per Reel, $25–$80 per feed post, and $20–$65 per 3-frame Story set. That is a starting point — charge above it if your engagement is over 6% or your niche is narrow and high-spending.',
      },
    },
    {
      '@type': 'Question',
      name: 'Do these prices include usage rights?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. The table prices are the posting fee only — the content lives on your account for the agreed period. If the brand wants to run your content as ads, usage rights typically add 10–20% of the posting fee per extra month, and should be written as a separate line item in the quote.',
      },
    },
    {
      '@type': 'Question',
      name: 'What if a brand asks for a lower price?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Do not cut the price — shrink the package. Offer a Story instead of a Reel, fewer frames, no usage rights, or a shorter exclusivity period. The brand gets the price they want, and you stay fairly paid for the work you actually do.',
      },
    },
  ],
};

export default function HargaEndorsementInstagramPage() {
  return (
    <>
      <JsonLd
        data={[
          faqJsonLd,
          breadcrumbListLD([
            { name: 'Home', path: '/' },
            { name: 'Harga Endorsement Instagram', path: '/harga-endorsement-instagram' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: 'Harga Endorsement Instagram 2026',
            url: `${SITE_URL}/harga-endorsement-instagram`,
            description:
              'Harga endorsement Instagram 2026 per jumlah followers — tabel tarif Feed, Story, dan Reel dalam rupiah, plus cara mengubahnya jadi rate card privat.',
            inLanguage: 'id',
          },
        ]}
      />
      <HargaEndorsementInstagramView />
    </>
  );
}
