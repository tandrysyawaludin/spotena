import { z } from 'zod';

import { RATE_CARD_STATUSES, rateCardContentSchema } from './content';

/**
 * Request bodies for the rate card and rate card request endpoints, ported
 * from the binding structs in internal/handler.
 */

export const rateCardBodySchema = z.object({
  title: z.string().optional(),
  currency: z.string().optional(),
  status: z.enum(RATE_CARD_STATUSES).optional(),
  content: rateCardContentSchema.optional(),
  cover_image_url: z.string().optional(),
  // Accepted for payload compatibility but deliberately never persisted: a
  // card's validity date is only ever carried over by /duplicate.
  validity_date: z.string().nullish(),
  use_template: z.boolean().optional(),
});

export const createRateCardRequestSchema = z.object({
  campaign_brief: z.string().min(1, 'campaign brief is required'),
});

export const updateRateCardRequestSchema = z.object({
  campaign_brief: z.string().default(''),
});

export const approveRateCardRequestSchema = z.object({
  rate_card_id: z.string().min(1, 'rate card id is required'),
  influencer_message: z.string().default(''),
});
