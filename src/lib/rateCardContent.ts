import type { RateCardContent } from '@/types';

function normalizeContent(parsed: Record<string, unknown>): RateCardContent {
  const services = parsed.services;
  return {
    ...parsed,
    services: Array.isArray(services) ? services as RateCardContent['services'] : [],
  } as RateCardContent;
}

export function parseRateCardContent(raw: unknown): RateCardContent {
  if (raw == null) return { services: [] };
  if (typeof raw === 'object') return normalizeContent(raw as Record<string, unknown>);
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      return normalizeContent(parsed);
    } catch {
      return { services: [] };
    }
  }
  return { services: [] };
}
