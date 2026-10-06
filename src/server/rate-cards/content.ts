import { z } from 'zod';

import type { RateCardContent } from '@/types';

/**
 * Rate card domain rules, ported from internal/domain/rate_card.go.
 *
 * The Go column was a raw JSON blob, so unrecognised keys were stored and
 * returned untouched; `looseObject` keeps that pass-through while still giving
 * the jsonb column its declared shape.
 */

export const RATE_CARD_STATUSES = ['draft', 'published', 'archived'] as const;

const serviceSchema = z.looseObject({
  name: z.string().default(''),
  platform: z.string().optional(),
  description: z.string().optional(),
  deliverables: z.string().optional(),
  quantity: z.number().optional(),
  price: z.number().default(0),
  estimated_days: z.number().optional(),
});

const addonSchema = z.looseObject({
  name: z.string().default(''),
  description: z.string().optional(),
  price: z.number().default(0),
});

const termsSchema = z.looseObject({
  revision_limit: z.string().optional(),
  payment_terms: z.string().optional(),
  usage_rights: z.string().optional(),
  exclusivity: z.string().optional(),
  content_approval: z.string().optional(),
  cancellation_policy: z.string().optional(),
  turnaround_time: z.string().optional(),
  custom_notes: z.string().optional(),
});

export const rateCardContentSchema = z.looseObject({
  description: z.string().optional(),
  introduction: z.string().optional(),
  services: z.array(serviceSchema).default([]),
  addons: z.array(addonSchema).optional(),
  terms: termsSchema.optional(),
  portfolio_links: z.array(z.string()).optional(),
  audience_insights: z.string().optional(),
  additional_notes: z.string().optional(),
});

/** Port of domain.RateCardContent.ValidForPublish. */
export function validForPublish(content: RateCardContent): boolean {
  const services = content.services ?? [];
  if (services.length === 0) return false;
  return services.every((service) => Boolean(service.name) && service.price > 0);
}

/** Port of domain.DefaultRateCardContent — the starter card a new influencer edits. */
export function defaultRateCardContent(): RateCardContent {
  return {
    introduction: 'Brief intro about your audience, niche, and collaboration style.',
    services: [
      {
        name: 'Instagram Reel',
        platform: 'Instagram',
        description: 'Example: 1 Instagram Reel, up to 60 seconds',
        deliverables: '1 reel + 1 revision',
        quantity: 1,
        price: 0,
        estimated_days: 7,
      },
    ],
    terms: {
      revision_limit: '1 revision included',
      payment_terms: '50% upfront, 50% on delivery',
      usage_rights: 'Organic social use for 30 days',
      turnaround_time: '7–14 business days',
    },
    additional_notes: 'Replace placeholder examples before publishing.',
  };
}
