import 'server-only';

import { toContract, toContractSignature } from '@/server/serialize';
import type { Contract, ContractSignature, ContractVerification } from '@/types';

import { listSignatures, type ContractContext, type SignatureRecord } from './repository';

/** Response shapes for the contract lifecycle routes. */

export function toSignatureView(record: SignatureRecord): ContractSignature {
  return toContractSignature(record.row, {
    signerName: record.signerName,
    contractTitle: record.contractTitle,
    verificationCode: record.verificationCode,
  });
}

export function contractView(context: ContractContext, signatures: SignatureRecord[]): Contract {
  return toContract(context.row, {
    brandUsername: context.brandUsername,
    influencerUsername: context.influencerUsername,
    // `signatures` carried omitempty in the Go struct, so an unsigned
    // contract omits the key rather than sending an empty array.
    signatures: signatures.length ? signatures.map(toSignatureView) : undefined,
  });
}

/** Port of repository.AttachSignatures followed by the handler's JSON write. */
export async function contractViewWithSignatures(context: ContractContext): Promise<Contract> {
  return contractView(context, await listSignatures(context.row.id));
}

/**
 * The public projection for /verify/:code. Only the fields the Go
 * ContractVerification struct carried are present — notably not `body_json`,
 * `rate_card_request_id` or the parties' user ids.
 */
export function verificationView(
  context: ContractContext,
  signatures: SignatureRecord[],
): ContractVerification {
  return {
    valid: true,
    verification_code: context.row.verificationCode,
    status: context.row.status as ContractVerification['status'],
    title: context.row.title,
    document_hash: context.row.documentHash,
    released_at: context.row.releasedAt.toISOString(),
    executed_at: context.row.executedAt?.toISOString() ?? null,
    brand_username: context.brandUsername,
    influencer_username: context.influencerUsername,
    signatures: signatures.map(toSignatureView),
  };
}
