import type { TFunction } from 'i18next';
import type { Contract, ContractDelivery } from '@/types';
import { getContractPhase, type ContractPhase } from './contractWorkflow';

export function contractBadgeKey(phase: ContractPhase, role: 'brand' | 'influencer' = 'influencer'): string {
  switch (phase) {
    case 'waiting_release':
      return 'rateCardRequests.contractBadge.waitingRelease';
    case 'review_contract':
      return 'rateCardRequests.contractBadge.reviewContract';
    case 'changes_requested':
      return 'rateCardRequests.contractBadge.changesRequested';
    case 'ready_to_sign':
      return 'rateCardRequests.contractBadge.readyToSign';
    case 'awaiting_brand_signature':
      return 'rateCardRequests.contractBadge.awaitingBrandSign';
    case 'awaiting_influencer_signature':
      return 'rateCardRequests.contractBadge.awaitingCreatorSign';
    case 'executed':
      return 'rateCardRequests.contractBadge.completed';
    case 'deliver_work':
      return role === 'influencer' ? 'rateCardRequests.contractBadge.submitWork' : 'rateCardRequests.contractBadge.awaitingWork';
    case 'review_work':
      return 'rateCardRequests.contractBadge.reviewWork';
    case 'awaiting_payment':
      return 'rateCardRequests.contractBadge.awaitingPayment';
    case 'confirm_payment':
      return 'rateCardRequests.contractBadge.confirmPayment';
    case 'final_delivery':
      return 'rateCardRequests.contractBadge.finalDelivery';
    case 'collaboration_done':
      return 'rateCardRequests.contractBadge.completed';
    case 'declined':
    case 'voided':
      return 'rateCardRequests.contractBadge.ended';
    default:
      return 'rateCardRequests.contractBadge.waitingRelease';
  }
}

export function contractBadgeClass(phase: ContractPhase): string {
  switch (phase) {
    case 'review_contract':
    case 'ready_to_sign':
      return 'bg-primary-100 text-primary-800 ring-2 ring-primary-200';
    case 'changes_requested':
      return 'bg-amber-100 text-amber-800';
    case 'executed':
      return 'bg-green-100 text-green-800';
    case 'declined':
    case 'voided':
      return 'bg-gray-100 text-gray-600';
    case 'awaiting_brand_signature':
    case 'awaiting_influencer_signature':
      return 'bg-blue-100 text-blue-800';
    default:
      return 'bg-gray-100 text-gray-600';
  }
}

export function contractActionLabel(t: TFunction, phase: ContractPhase): string | null {
  switch (phase) {
    case 'review_contract':
      return t('rateCardRequests.reviewContract');
    case 'ready_to_sign':
      return t('rateCardRequests.signContract');
    case 'waiting_release':
      return null;
    default:
      return t('rateCardRequests.viewContract');
  }
}

export function shouldShowContractAction(phase: ContractPhase): boolean {
  return phase !== 'waiting_release' && phase !== 'no_contract';
}

export function getRequestContractPhase(
  requestStatus: string,
  contract: Contract | null | undefined,
  role: 'brand' | 'influencer',
  delivery?: ContractDelivery | null,
): ContractPhase {
  return getContractPhase(requestStatus, contract, role, delivery);
}

const requestStatusClass: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  cancelled: 'bg-gray-100 text-gray-600',
};

/** One badge per request card: workflow phase when approved, otherwise request status. */
export function getUnifiedRequestBadge(
  requestStatus: string,
  phase: ContractPhase,
  role: 'brand' | 'influencer' = 'influencer',
): { key: string; className: string } {
  if (requestStatus === 'approved') {
    return { key: contractBadgeKey(phase, role), className: contractBadgeClass(phase) };
  }
  return {
    key: `rateCardRequests.status.${requestStatus}`,
    className: requestStatusClass[requestStatus] || 'bg-gray-100 text-gray-600',
  };
}
