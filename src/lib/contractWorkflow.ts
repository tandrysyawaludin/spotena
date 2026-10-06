import type { Contract, ContractDelivery } from '@/types';

export type ContractPhase =
  | 'no_contract'
  | 'waiting_release'
  | 'review_contract'
  | 'changes_requested'
  | 'ready_to_sign'
  | 'awaiting_brand_signature'
  | 'awaiting_influencer_signature'
  | 'executed'
  | 'deliver_work'
  | 'review_work'
  | 'awaiting_payment'
  | 'confirm_payment'
  | 'final_delivery'
  | 'collaboration_done'
  | 'declined'
  | 'voided';

export function brandSigned(contract: Contract | null | undefined): boolean {
  return Boolean(contract?.signatures?.some((s) => s.signer_role === 'brand'));
}

export function influencerSigned(contract: Contract | null | undefined): boolean {
  return Boolean(contract?.signatures?.some((s) => s.signer_role === 'influencer'));
}

export function getDeliveryPhase(
  delivery: ContractDelivery | null | undefined,
  role: 'brand' | 'influencer',
): ContractPhase {
  if (!delivery) return 'deliver_work';
  switch (delivery.status) {
    case 'pending_submission':
      return role === 'influencer' ? 'deliver_work' : 'deliver_work';
    case 'preview_submitted':
      return role === 'brand' ? 'review_work' : 'deliver_work';
    case 'preview_accepted':
      return role === 'brand' ? 'awaiting_payment' : 'awaiting_payment';
    case 'payment_submitted':
      return role === 'influencer' ? 'confirm_payment' : 'awaiting_payment';
    case 'payment_confirmed':
      return 'final_delivery';
    case 'completed':
      return 'collaboration_done';
    default:
      return 'deliver_work';
  }
}

export function getContractPhase(
  requestStatus: string,
  contract: Contract | null | undefined,
  role: 'brand' | 'influencer',
  delivery?: ContractDelivery | null,
): ContractPhase {
  if (requestStatus !== 'approved') return 'no_contract';
  if (!contract) return 'waiting_release';

  if (contract.status === 'voided') return 'voided';
  if (contract.review_status === 'declined') return 'declined';

  const reviewStatus = contract.review_status || 'pending_review';
  if (reviewStatus === 'pending_review') {
    return role === 'influencer' ? 'review_contract' : 'waiting_release';
  }
  if (reviewStatus === 'changes_requested') return 'changes_requested';

  if (!brandSigned(contract)) {
    return role === 'brand' ? 'ready_to_sign' : 'awaiting_brand_signature';
  }
  if (!influencerSigned(contract)) {
    return role === 'influencer' ? 'ready_to_sign' : 'awaiting_influencer_signature';
  }

  if (contract.status === 'executed') {
    return getDeliveryPhase(delivery, role);
  }
  return 'executed';
}

export function phaseNeedsAttention(phase: ContractPhase, role: 'brand' | 'influencer'): boolean {
  if (phase === 'review_contract' && role === 'influencer') return true;
  if (phase === 'ready_to_sign') return true;
  if (phase === 'changes_requested' && role === 'brand') return true;
  if (phase === 'waiting_release' && role === 'brand') return true;
  if (phase === 'deliver_work' && role === 'influencer') return true;
  if (phase === 'review_work' && role === 'brand') return true;
  if (phase === 'awaiting_payment' && role === 'brand') return true;
  if (phase === 'confirm_payment' && role === 'influencer') return true;
  return false;
}
