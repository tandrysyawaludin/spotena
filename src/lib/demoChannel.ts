import type { RateCardContent } from '@/types';

/**
 * Static demo channel data for /demo.
 *
 * The roadmap calls for a seeded example creator page a brand can open
 * without an account — but production data changes are out of scope for
 * the daily run, so the demo lives entirely in code: no DB row, no auth,
 * nothing to seed or clean up. Aisha is a fictional creator; the prices
 * match the one-click template so the story stays consistent across the
 * template page, the calculator, and this demo.
 *
 * Keep the persona clearly fictional (the page says so) — a demo that
 * could be mistaken for a real creator would mislead brands.
 */
export const DEMO_USERNAME = 'aisha_creates';

export const DEMO_PROFILE = {
  username: DEMO_USERNAME,
  displayName: 'Aisha Rahma',
  bio: 'Lifestyle & beauty creator from Jakarta — honest reviews, slow mornings, and skincare that actually works. 52K on Instagram, 38K on TikTok.',
  followers: '52K Instagram · 38K TikTok · 12K YouTube',
} as const;

/** Example rate card shown openly on the demo page only. Real channels keep prices hidden until the creator approves a brand. */
export function demoRateCardContent(): RateCardContent {
  return {
    introduction:
      'Hi, I’m Aisha! I make lifestyle and beauty content for women 20–35 in Indonesia. I only take on products I would actually use, and I reply to every brand brief personally within 2 days.',
    services: [
      {
        name: 'Instagram Reel',
        platform: 'Instagram',
        description: '1 Instagram Reel, up to 60 seconds, posted to feed',
        deliverables: '1 reel + 1 story repost + 1 revision',
        quantity: 1,
        price: 2500000,
        estimated_days: 7,
      },
      {
        name: 'TikTok Video',
        platform: 'TikTok',
        description: '1 TikTok video, up to 60 seconds',
        deliverables: '1 video + pinned comment + 1 revision',
        quantity: 1,
        price: 2500000,
        estimated_days: 7,
      },
      {
        name: 'YouTube Dedicated Video',
        platform: 'YouTube',
        description: '1 dedicated video, 8–10 minutes',
        deliverables: '1 dedicated video + description link + 1 revision',
        quantity: 1,
        price: 8000000,
        estimated_days: 14,
      },
    ],
    terms: {
      revision_limit: '1 revision included',
      payment_terms: '50% upfront, 50% on delivery',
      usage_rights: 'Organic social use for 30 days',
      turnaround_time: '7–14 business days',
    },
    additional_notes: 'Example prices for this demo channel — your real prices stay private until you approve a brand.',
  };
}
