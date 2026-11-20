/**
 * Pure pricing math for the free rate calculator (/rate-calculator).
 *
 * Extracted from rate-calculator-view.tsx so the numbers creators see are
 * covered by unit tests — see rateCalculator.test.ts. The view keeps only
 * state and rendering; everything that turns inputs into a price lives
 * here, with no DOM, no React, and no network.
 *
 * Pricing model (also shown on the page, not hidden): each format has a
 * base rate per 1,000 followers, anchored to the example ranges on
 * /rate-card-template at 50k followers, multiplied by an engagement
 * multiplier. The result is a range, not a promise — niche, audience
 * quality, and usage rights move the real price.
 */

export type PlatformId = 'instagram' | 'tiktok' | 'youtube';
export type Currency = 'usd' | 'idr';

export interface FormatDef {
  id: string;
  labelEN: string;
  labelID: string;
  /** Base USD rate per 1,000 followers, low end of the range. */
  lowPerK: number;
  /** Base USD rate per 1,000 followers, high end of the range. */
  highPerK: number;
}

export const FORMATS: Record<PlatformId, FormatDef[]> = {
  instagram: [
    { id: 'feed', labelEN: 'Instagram feed post', labelID: 'Post feed Instagram', lowPerK: 2, highPerK: 6 },
    { id: 'reel', labelEN: 'Instagram Reel', labelID: 'Reel Instagram', lowPerK: 3, highPerK: 8 },
    { id: 'story', labelEN: 'Instagram Story set (3 frames)', labelID: 'Story Instagram (3 frame)', lowPerK: 1.6, highPerK: 5 },
  ],
  tiktok: [
    { id: 'video', labelEN: 'TikTok video', labelID: 'Video TikTok', lowPerK: 3, highPerK: 10 },
    { id: 'live', labelEN: 'TikTok live mention', labelID: 'Sebutan live TikTok', lowPerK: 2, highPerK: 6 },
  ],
  youtube: [
    { id: 'dedicated', labelEN: 'YouTube dedicated video', labelID: 'Video khusus YouTube', lowPerK: 10, highPerK: 40 },
    { id: 'live', labelEN: 'YouTube live mention', labelID: 'Sebutan live YouTube', lowPerK: 2, highPerK: 6 },
  ],
};

export const PLATFORM_LABELS: Record<PlatformId, { en: string; id: string }> = {
  instagram: { en: 'Instagram', id: 'Instagram' },
  tiktok: { en: 'TikTok', id: 'TikTok' },
  youtube: { en: 'YouTube', id: 'YouTube' },
};

/** Rough USD→IDR rate used for the estimate; shown on the page as approximate. */
export const IDR_PER_USD = 16500;

export function engagementMultiplier(rate: number): number {
  if (rate < 1) return 0.7;
  if (rate < 3) return 1;
  if (rate < 6) return 1.3;
  return 1.6;
}

export function roundUsd(value: number): number {
  if (value < 100) return Math.max(5, Math.round(value / 5) * 5);
  if (value < 1000) return Math.round(value / 10) * 10;
  return Math.round(value / 50) * 50;
}

export function roundIdr(value: number): number {
  if (value < 1000000) return Math.max(10000, Math.round(value / 10000) * 10000);
  return Math.round(value / 50000) * 50000;
}

export function formatMoney(valueUsd: number, currency: Currency): string {
  if (currency === 'idr') {
    return `Rp${roundIdr(valueUsd * IDR_PER_USD).toLocaleString('id-ID')}`;
  }
  return `$${roundUsd(valueUsd).toLocaleString('en-US')}`;
}

export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * Suggested USD price range for one unit of `format` at the given
 * audience size and engagement rate: base per-1k rate × followers ÷ 1,000
 * × engagement multiplier. Unrounded — the view rounds at display time.
 */
export function calculateRateRange(
  format: FormatDef,
  followers: number,
  engagement: number,
): { low: number; high: number } {
  const multiplier = engagementMultiplier(engagement);
  const perK = followers / 1000;
  return {
    low: format.lowPerK * perK * multiplier,
    high: format.highPerK * perK * multiplier,
  };
}
