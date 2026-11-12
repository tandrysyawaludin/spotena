import type { RateCardContent } from '@/types';

/**
 * One-click starter template for a new rate card: 3 example packages the
 * creator edits instead of starting blank. Prices are IDR example rates for
 * a micro-creator (roughly the USD ranges on /rate-card-template) and are
 * all > 0, so a templated card passes `validForPublish` once the creator
 * has reviewed the numbers. Shared by the server default-content helper
 * and the editor's "start from template" button, so both stay identical.
 */
export function rateCardTemplateContent(): RateCardContent {
  return {
    introduction:
      'Example: lifestyle creator sharing honest reviews with an engaged audience. Replace this intro with your niche, audience, and collaboration style.',
    services: [
      {
        name: 'Instagram Reel',
        platform: 'Instagram',
        description: 'Example: 1 Instagram Reel, up to 60 seconds',
        deliverables: '1 reel + 1 story repost + 1 revision',
        quantity: 1,
        price: 2500000,
        estimated_days: 7,
      },
      {
        name: 'TikTok Video',
        platform: 'TikTok',
        description: 'Example: 1 TikTok video, up to 60 seconds',
        deliverables: '1 video + pinned comment + 1 revision',
        quantity: 1,
        price: 2500000,
        estimated_days: 7,
      },
      {
        name: 'YouTube Dedicated Video',
        platform: 'YouTube',
        description: 'Example: 1 dedicated video, 8–10 minutes',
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
    additional_notes: 'Replace the example prices before publishing.',
  };
}

/** A genuinely blank card — no services, no placeholder text. */
export function emptyRateCardContent(): RateCardContent {
  return { services: [] };
}
