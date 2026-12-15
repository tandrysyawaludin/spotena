/**
 * Publish readiness for the rate-card editor.
 *
 * The server publish gate (`validForPublish`) requires at least one
 * package and every package named and priced above zero, but a creator
 * only learned that from a generic English error after clicking
 * Publish — with no hint which package was incomplete. This mirrors
 * the gate client-side (slightly stricter: a whitespace-only name and a
 * non-finite price count as missing) so the editor can say exactly what
 * is still missing, in the creator's language, before the click. The
 * server remains the final arbiter.
 */
export type PublishReadiness = {
  ready: boolean;
  packageCount: number;
  missingNameCount: number;
  missingPriceCount: number;
};

export function publishReadiness(
  services:
    | readonly { name?: string | null; price?: number | null }[]
    | null
    | undefined,
): PublishReadiness {
  const list = services ?? [];
  let missingNameCount = 0;
  let missingPriceCount = 0;
  for (const service of list) {
    if (!service.name?.trim()) missingNameCount += 1;
    if (typeof service.price !== 'number' || !Number.isFinite(service.price) || service.price <= 0) {
      missingPriceCount += 1;
    }
  }
  return {
    ready: list.length > 0 && missingNameCount === 0 && missingPriceCount === 0,
    packageCount: list.length,
    missingNameCount,
    missingPriceCount,
  };
}
