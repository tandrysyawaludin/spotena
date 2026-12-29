/**
 * What an executed contract may claim about its delivery step.
 *
 * The contract page used to swallow a failed delivery load
 * (`setDelivery(null)`), hide the delivery panel, and show
 * "This agreement is now complete" — even when work, payment, or
 * final files were still outstanding and neither party could act.
 * A failed or malformed load is "could not load", with a retry;
 * it is never completion.
 */
export type DeliveryOutcome = 'pending' | 'loaded' | 'error';

export type ContractDeliveryState = 'loading' | 'loaded' | 'load-error';

export function contractDeliveryState(input: {
  outcome: DeliveryOutcome;
  hasDelivery: boolean;
}): ContractDeliveryState {
  if (input.hasDelivery) return 'loaded';
  if (input.outcome === 'error') return 'load-error';
  return 'loading';
}

const DELIVERY_STATUSES = [
  'pending_submission',
  'preview_submitted',
  'preview_accepted',
  'payment_submitted',
  'payment_confirmed',
  'completed',
] as const;

/**
 * A payload without a well-formed delivery record is a failed load,
 * not a completed collaboration. Returns the delivery or null.
 */
export function parseContractDelivery<T extends { id: string; status: string }>(
  data: unknown,
): T | null {
  if (!data || typeof data !== 'object') return null;
  const delivery = (data as { delivery?: unknown }).delivery;
  if (!delivery || typeof delivery !== 'object') return null;
  const d = delivery as Partial<T>;
  if (typeof d.id !== 'string' || d.id.length === 0) return null;
  if (!(DELIVERY_STATUSES as readonly string[]).includes(d.status as string)) return null;
  return delivery as T;
}
