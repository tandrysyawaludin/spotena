import { track } from '@vercel/analytics';

/**
 * Funnel events for the activation wedge (ROADMAP Day 3). These are the
 * Vercel Analytics custom events the PO watches to tell traffic apart from
 * activation: visits vs signups vs published rate cards vs shared pages.
 *
 * Event names are stable — renaming one breaks the funnel history in the
 * Vercel dashboard, so add new names here rather than editing in place.
 */
export type FunnelEventName =
  | 'signup_started'
  | 'signup_completed'
  | 'rate_card_published'
  | 'channel_shared';

export type FunnelEventProperties = Record<string, string | number | boolean>;

/**
 * Fire-and-forget wrapper around Vercel Analytics `track`. Analytics must
 * never break the user flow, so any failure is swallowed.
 */
export function trackFunnelEvent(
  name: FunnelEventName,
  properties?: FunnelEventProperties,
): void {
  try {
    track(name, properties);
  } catch {
    // Analytics is best-effort; the action that triggered the event already
    // succeeded (or failed) on its own terms.
  }
}
