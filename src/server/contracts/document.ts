import 'server-only';

import { createHash, randomBytes } from 'node:crypto';

import { goMarshal, goTime, rawJson, type RawJson } from './go-json';

export const CONTRACT_CODE_PREFIX = 'SPOT-CTR';
export const SIGNATURE_CODE_PREFIX = 'SPOT-SIG';

/**
 * The immutable payload that gets hashed at release, ported from
 * service.ContractDocument.
 *
 * Member order is load-bearing: Go emitted struct fields in declaration order
 * and the SHA-256 covers those exact bytes, so reordering these keys would
 * change every document hash. `influencer_message` and `brand_name` carried
 * `omitempty` in Go and are therefore `undefined` rather than `''` when empty.
 */
export interface ContractDocument {
  title: string;
  campaign_brief: string;
  influencer_message?: string;
  rate_card_snapshot: RawJson;
  brand_username: string;
  influencer_username: string;
  brand_name?: string;
  released_at: string;
}

export interface ContractDocumentInput {
  campaignBrief: string;
  influencerMessage: string;
  /** The snapshot as `jsonb::text`, i.e. the bytes the Go driver scanned. */
  rateCardSnapshotJson: string | null;
  brandUsername: string;
  influencerUsername: string;
}

/**
 * Port of service.BuildContractDocument. Returns null when the request has no
 * approved rate card snapshot, which is the one error that function returned.
 */
export function buildContractDocument(
  request: ContractDocumentInput,
  brandName: string,
  releasedAt: Date,
): ContractDocument | null {
  if (!request.rateCardSnapshotJson) return null;

  return {
    title: `Collaboration Agreement — @${request.brandUsername} × @${request.influencerUsername}`,
    campaign_brief: request.campaignBrief,
    influencer_message: request.influencerMessage || undefined,
    rate_card_snapshot: rawJson(request.rateCardSnapshotJson),
    brand_username: request.brandUsername,
    influencer_username: request.influencerUsername,
    brand_name: brandName || undefined,
    released_at: goTime(releasedAt),
  };
}

/**
 * Port of service.HashContractDocument: SHA-256 over the Go-marshalled
 * document, lowercase hex into the 64-char `document_hash` column. `raw` is
 * also what gets stored in `body_json`, so the digest stays re-derivable.
 */
export function hashContractDocument(doc: ContractDocument): { raw: string; hash: string } {
  const raw = goMarshal(doc);
  return { raw, hash: createHash('sha256').update(raw, 'utf8').digest('hex') };
}

/**
 * Port of service.GenerateContractCode: four random bytes as uppercase hex
 * behind a prefix, e.g. `SPOT-CTR-9F3A1C04`. The alphabet is [0-9A-F] and the
 * random segment is always eight characters — changing either would produce
 * codes the existing verification page cannot round-trip.
 */
export function generateContractCode(prefix: string): string {
  return `${prefix}-${randomBytes(4).toString('hex').toUpperCase()}`;
}
