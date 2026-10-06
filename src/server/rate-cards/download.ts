import type { RateCardSnapshot } from '@/types';

/**
 * Plain-text rendering saved by the SPA as rate-card.txt. Ported from
 * formatRateCardDownload in internal/handler/rate_card.go; the layout is
 * reproduced verbatim, empty platform and all.
 */
export function formatRateCardDownload(
  card: RateCardSnapshot,
  influencerUsername: string,
): string {
  const out = [
    `Rate Card: ${card.title}\n`,
    `Influencer: @${influencerUsername}\n`,
    `Currency: ${card.currency}\n\n`,
  ];

  const content = card.content;
  if (content?.description) out.push(`${content.description}\n\n`);

  for (const service of content?.services ?? []) {
    out.push(`- ${service.name} (${service.platform ?? ''}): ${service.price}\n`);
    if (service.deliverables) out.push(`  Deliverables: ${service.deliverables}\n`);
  }

  return out.join('');
}
