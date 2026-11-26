import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import type { TFunction } from 'i18next';
import type { Contract, ContractDelivery, ContractSignature } from '@/types';

import {
  brandSigned,
  getContractPhase,
  getDeliveryPhase,
  influencerSigned,
  phaseNeedsAttention,
} from './contractWorkflow';
import {
  contractActionLabel,
  contractBadgeClass,
  contractBadgeKey,
  getUnifiedRequestBadge,
  shouldShowContractAction,
} from './contractBadges';

/**
 * Sixth test target in the repo (see docs/ROADMAP.md, Phase 6): the contract
 * workflow phase machine in ./contractWorkflow plus its badge mapping in
 * ./contractBadges — the trust core of the rate-card flow. A wrong phase
 * shows a creator "sign" when they should wait, or asks a brand to pay
 * before work is reviewed, so every transition is pinned here.
 *
 * Notes on the behaviour pinned here, verified against the code on
 * 2026-11-26:
 * - A contract whose status is not 'executed' but has both signatures
 *   returns the phase 'executed' — the phase name means "signing is done",
 *   not "contract.status === executed". Only a status of 'executed' moves
 *   into the delivery phases.
 * - `voided` is checked before `declined`, so a voided contract that was
 *   also declined reports 'voided'.
 * - A missing `review_status` is treated as 'pending_review'.
 * - `no_contract` has no badge case, so it falls through to the default
 *   'waitingRelease' key and the default grey class — pinned so a future
 *   explicit case is a deliberate change.
 * - `getDeliveryPhase` returns 'deliver_work' for 'pending_submission' for
 *   both roles (the role ternary in that branch returns the same value).
 */

function makeSignature(role: 'brand' | 'influencer'): ContractSignature {
  return {
    id: `sig-${role}`,
    contract_id: 'c1',
    signer_id: `user-${role}`,
    signer_role: role,
    signature_code: 'CODE',
    signature_image_url: 'https://example.com/sig.png',
    content_hash: 'hash',
    signed_at: '2026-11-26T00:00:00Z',
  };
}

function makeContract(overrides: Partial<Contract> = {}): Contract {
  return {
    id: 'c1',
    rate_card_request_id: 'r1',
    verification_code: 'VERIFY1',
    status: 'released',
    review_status: 'accepted',
    title: 'Test contract',
    body_json: {} as Contract['body_json'],
    document_hash: 'hash',
    released_by: 'brand-user',
    released_at: '2026-11-26T00:00:00Z',
    signatures: [],
    created_at: '2026-11-26T00:00:00Z',
    updated_at: '2026-11-26T00:00:00Z',
    ...overrides,
  };
}

function makeDelivery(status: ContractDelivery['status']): ContractDelivery {
  return {
    id: 'd1',
    contract_id: 'c1',
    status,
    work_type: 'video',
    title: 'Deliverable',
  };
}

const t = ((key: string) => key) as unknown as TFunction;

describe('brandSigned / influencerSigned', () => {
  it('returns false for a null or undefined contract', () => {
    assert.equal(brandSigned(null), false);
    assert.equal(brandSigned(undefined), false);
    assert.equal(influencerSigned(null), false);
    assert.equal(influencerSigned(undefined), false);
  });

  it('returns false when there are no signatures', () => {
    const contract = makeContract({ signatures: [] });
    assert.equal(brandSigned(contract), false);
    assert.equal(influencerSigned(contract), false);
  });

  it('detects a brand signature only', () => {
    const contract = makeContract({ signatures: [makeSignature('brand')] });
    assert.equal(brandSigned(contract), true);
    assert.equal(influencerSigned(contract), false);
  });

  it('detects an influencer signature only', () => {
    const contract = makeContract({ signatures: [makeSignature('influencer')] });
    assert.equal(brandSigned(contract), false);
    assert.equal(influencerSigned(contract), true);
  });

  it('detects both signatures', () => {
    const contract = makeContract({
      signatures: [makeSignature('brand'), makeSignature('influencer')],
    });
    assert.equal(brandSigned(contract), true);
    assert.equal(influencerSigned(contract), true);
  });
});

describe('getContractPhase — request gate', () => {
  it('returns no_contract for any request status other than approved', () => {
    const contract = makeContract();
    for (const status of ['pending', 'rejected', 'cancelled']) {
      assert.equal(getContractPhase(status, contract, 'brand'), 'no_contract');
      assert.equal(getContractPhase(status, contract, 'influencer'), 'no_contract');
    }
  });

  it('returns waiting_release when approved but no contract exists yet', () => {
    assert.equal(getContractPhase('approved', null, 'brand'), 'waiting_release');
    assert.equal(getContractPhase('approved', undefined, 'influencer'), 'waiting_release');
  });
});

describe('getContractPhase — review', () => {
  it('returns voided for a voided contract, even when it was also declined', () => {
    const contract = makeContract({ status: 'voided', review_status: 'declined' });
    assert.equal(getContractPhase('approved', contract, 'brand'), 'voided');
    assert.equal(getContractPhase('approved', contract, 'influencer'), 'voided');
  });

  it('returns declined when the contract review was declined', () => {
    const contract = makeContract({ review_status: 'declined' });
    assert.equal(getContractPhase('approved', contract, 'brand'), 'declined');
    assert.equal(getContractPhase('approved', contract, 'influencer'), 'declined');
  });

  it('sends pending review to the influencer and keeps the brand waiting', () => {
    const contract = makeContract({ review_status: 'pending_review' });
    assert.equal(getContractPhase('approved', contract, 'influencer'), 'review_contract');
    assert.equal(getContractPhase('approved', contract, 'brand'), 'waiting_release');
  });

  it('treats a missing review_status as pending_review', () => {
    const contract = makeContract({ review_status: undefined as never });
    assert.equal(getContractPhase('approved', contract, 'influencer'), 'review_contract');
    assert.equal(getContractPhase('approved', contract, 'brand'), 'waiting_release');
  });

  it('returns changes_requested for both roles', () => {
    const contract = makeContract({ review_status: 'changes_requested' });
    assert.equal(getContractPhase('approved', contract, 'brand'), 'changes_requested');
    assert.equal(getContractPhase('approved', contract, 'influencer'), 'changes_requested');
  });
});

describe('getContractPhase — signing', () => {
  it('asks the brand to sign first, the influencer waits', () => {
    const contract = makeContract({ signatures: [] });
    assert.equal(getContractPhase('approved', contract, 'brand'), 'ready_to_sign');
    assert.equal(getContractPhase('approved', contract, 'influencer'), 'awaiting_brand_signature');
  });

  it('asks the influencer to sign once the brand has signed', () => {
    const contract = makeContract({ signatures: [makeSignature('brand')] });
    assert.equal(getContractPhase('approved', contract, 'brand'), 'awaiting_influencer_signature');
    assert.equal(getContractPhase('approved', contract, 'influencer'), 'ready_to_sign');
  });

  it('reports the executed phase once both have signed, even before status flips', () => {
    const contract = makeContract({
      status: 'released',
      signatures: [makeSignature('brand'), makeSignature('influencer')],
    });
    assert.equal(getContractPhase('approved', contract, 'brand'), 'executed');
    assert.equal(getContractPhase('approved', contract, 'influencer'), 'executed');
  });
});

describe('getContractPhase — executed + delivery', () => {
  function executedContract(): Contract {
    return makeContract({
      status: 'executed',
      signatures: [makeSignature('brand'), makeSignature('influencer')],
    });
  }

  it('returns deliver_work with no delivery record yet', () => {
    assert.equal(getContractPhase('approved', executedContract(), 'brand'), 'deliver_work');
    assert.equal(getContractPhase('approved', executedContract(), 'influencer'), 'deliver_work');
  });

  it('follows the delivery status per role', () => {
    const cases: Array<{
      status: ContractDelivery['status'];
      brand: string;
      influencer: string;
    }> = [
      { status: 'pending_submission', brand: 'deliver_work', influencer: 'deliver_work' },
      { status: 'preview_submitted', brand: 'review_work', influencer: 'deliver_work' },
      { status: 'preview_accepted', brand: 'awaiting_payment', influencer: 'awaiting_payment' },
      { status: 'payment_submitted', brand: 'awaiting_payment', influencer: 'confirm_payment' },
      { status: 'payment_confirmed', brand: 'final_delivery', influencer: 'final_delivery' },
      { status: 'completed', brand: 'collaboration_done', influencer: 'collaboration_done' },
    ];
    for (const { status, brand, influencer } of cases) {
      const delivery = makeDelivery(status);
      assert.equal(getContractPhase('approved', executedContract(), 'brand', delivery), brand);
      assert.equal(
        getContractPhase('approved', executedContract(), 'influencer', delivery),
        influencer,
      );
    }
  });
});

describe('getDeliveryPhase', () => {
  it('returns deliver_work with no delivery record', () => {
    assert.equal(getDeliveryPhase(null, 'brand'), 'deliver_work');
    assert.equal(getDeliveryPhase(undefined, 'influencer'), 'deliver_work');
  });

  it('returns deliver_work for an unknown delivery status', () => {
    const delivery = makeDelivery('not_a_status' as never);
    assert.equal(getDeliveryPhase(delivery, 'brand'), 'deliver_work');
    assert.equal(getDeliveryPhase(delivery, 'influencer'), 'deliver_work');
  });

  it('maps every delivery status for both roles', () => {
    const cases: Array<{
      status: ContractDelivery['status'];
      brand: string;
      influencer: string;
    }> = [
      { status: 'pending_submission', brand: 'deliver_work', influencer: 'deliver_work' },
      { status: 'preview_submitted', brand: 'review_work', influencer: 'deliver_work' },
      { status: 'preview_accepted', brand: 'awaiting_payment', influencer: 'awaiting_payment' },
      { status: 'payment_submitted', brand: 'awaiting_payment', influencer: 'confirm_payment' },
      { status: 'payment_confirmed', brand: 'final_delivery', influencer: 'final_delivery' },
      { status: 'completed', brand: 'collaboration_done', influencer: 'collaboration_done' },
    ];
    for (const { status, brand, influencer } of cases) {
      assert.equal(getDeliveryPhase(makeDelivery(status), 'brand'), brand);
      assert.equal(getDeliveryPhase(makeDelivery(status), 'influencer'), influencer);
    }
  });
});

describe('phaseNeedsAttention', () => {
  it('flags the phase only for the role that must act next', () => {
    const cases: Array<{
      phase: Parameters<typeof phaseNeedsAttention>[0];
      brand: boolean;
      influencer: boolean;
    }> = [
      { phase: 'review_contract', brand: false, influencer: true },
      { phase: 'ready_to_sign', brand: true, influencer: true },
      { phase: 'changes_requested', brand: true, influencer: false },
      { phase: 'waiting_release', brand: true, influencer: false },
      { phase: 'deliver_work', brand: false, influencer: true },
      { phase: 'review_work', brand: true, influencer: false },
      { phase: 'awaiting_payment', brand: true, influencer: false },
      { phase: 'confirm_payment', brand: false, influencer: true },
      { phase: 'awaiting_brand_signature', brand: false, influencer: false },
      { phase: 'awaiting_influencer_signature', brand: false, influencer: false },
      { phase: 'executed', brand: false, influencer: false },
      { phase: 'final_delivery', brand: false, influencer: false },
      { phase: 'collaboration_done', brand: false, influencer: false },
      { phase: 'declined', brand: false, influencer: false },
      { phase: 'voided', brand: false, influencer: false },
      { phase: 'no_contract', brand: false, influencer: false },
    ];
    for (const { phase, brand, influencer } of cases) {
      assert.equal(phaseNeedsAttention(phase, 'brand'), brand, phase);
      assert.equal(phaseNeedsAttention(phase, 'influencer'), influencer, phase);
    }
  });
});

describe('contractBadgeKey', () => {
  it('maps every phase to its i18n key', () => {
    const base = 'rateCardRequests.contractBadge.';
    const cases: Array<{
      phase: Parameters<typeof contractBadgeKey>[0];
      key: string;
      role?: 'brand' | 'influencer';
    }> = [
      { phase: 'waiting_release', key: `${base}waitingRelease` },
      { phase: 'review_contract', key: `${base}reviewContract` },
      { phase: 'changes_requested', key: `${base}changesRequested` },
      { phase: 'ready_to_sign', key: `${base}readyToSign` },
      { phase: 'awaiting_brand_signature', key: `${base}awaitingBrandSign` },
      { phase: 'awaiting_influencer_signature', key: `${base}awaitingCreatorSign` },
      { phase: 'executed', key: `${base}completed` },
      { phase: 'collaboration_done', key: `${base}completed` },
      { phase: 'review_work', key: `${base}reviewWork` },
      { phase: 'awaiting_payment', key: `${base}awaitingPayment` },
      { phase: 'confirm_payment', key: `${base}confirmPayment` },
      { phase: 'final_delivery', key: `${base}finalDelivery` },
      { phase: 'declined', key: `${base}ended` },
      { phase: 'voided', key: `${base}ended` },
    ];
    for (const { phase, key } of cases) {
      assert.equal(contractBadgeKey(phase), key, phase);
    }
  });

  it('shows submit-work to the influencer and awaiting-work to the brand', () => {
    assert.equal(
      contractBadgeKey('deliver_work', 'influencer'),
      'rateCardRequests.contractBadge.submitWork',
    );
    assert.equal(
      contractBadgeKey('deliver_work', 'brand'),
      'rateCardRequests.contractBadge.awaitingWork',
    );
  });

  it('falls back to the waiting-release key for no_contract (pinned quirk)', () => {
    assert.equal(contractBadgeKey('no_contract'), 'rateCardRequests.contractBadge.waitingRelease');
  });
});

describe('contractBadgeClass', () => {
  it('maps phases to their badge colours', () => {
    assert.equal(
      contractBadgeClass('review_contract'),
      'bg-primary-100 text-primary-800 ring-2 ring-primary-200',
    );
    assert.equal(
      contractBadgeClass('ready_to_sign'),
      'bg-primary-100 text-primary-800 ring-2 ring-primary-200',
    );
    assert.equal(contractBadgeClass('changes_requested'), 'bg-amber-100 text-amber-800');
    assert.equal(contractBadgeClass('executed'), 'bg-green-100 text-green-800');
    assert.equal(contractBadgeClass('declined'), 'bg-gray-100 text-gray-600');
    assert.equal(contractBadgeClass('voided'), 'bg-gray-100 text-gray-600');
    assert.equal(
      contractBadgeClass('awaiting_brand_signature'),
      'bg-blue-100 text-blue-800',
    );
    assert.equal(
      contractBadgeClass('awaiting_influencer_signature'),
      'bg-blue-100 text-blue-800',
    );
  });

  it('falls back to grey for phases with no explicit class', () => {
    assert.equal(contractBadgeClass('deliver_work'), 'bg-gray-100 text-gray-600');
    assert.equal(contractBadgeClass('no_contract'), 'bg-gray-100 text-gray-600');
    assert.equal(contractBadgeClass('collaboration_done'), 'bg-gray-100 text-gray-600');
  });
});

describe('contractActionLabel', () => {
  it('labels review and sign actions, hides the action while waiting', () => {
    assert.equal(contractActionLabel(t, 'review_contract'), 'rateCardRequests.reviewContract');
    assert.equal(contractActionLabel(t, 'ready_to_sign'), 'rateCardRequests.signContract');
    assert.equal(contractActionLabel(t, 'waiting_release'), null);
  });

  it('defaults to the view-contract label for other phases', () => {
    assert.equal(contractActionLabel(t, 'executed'), 'rateCardRequests.viewContract');
    assert.equal(contractActionLabel(t, 'no_contract'), 'rateCardRequests.viewContract');
    assert.equal(contractActionLabel(t, 'collaboration_done'), 'rateCardRequests.viewContract');
  });
});

describe('shouldShowContractAction', () => {
  it('hides the action while waiting or with no contract', () => {
    assert.equal(shouldShowContractAction('waiting_release'), false);
    assert.equal(shouldShowContractAction('no_contract'), false);
  });

  it('shows the action for every other phase', () => {
    for (const phase of ['review_contract', 'ready_to_sign', 'executed', 'deliver_work'] as const) {
      assert.equal(shouldShowContractAction(phase), true, phase);
    }
  });
});

describe('getUnifiedRequestBadge', () => {
  it('uses the contract badge once the request is approved', () => {
    assert.deepEqual(getUnifiedRequestBadge('approved', 'review_contract'), {
      key: 'rateCardRequests.contractBadge.reviewContract',
      className: 'bg-primary-100 text-primary-800 ring-2 ring-primary-200',
    });
  });

  it('uses the request-status badge while the request is not approved', () => {
    assert.deepEqual(getUnifiedRequestBadge('pending', 'no_contract'), {
      key: 'rateCardRequests.status.pending',
      className: 'bg-amber-100 text-amber-800',
    });
    assert.deepEqual(getUnifiedRequestBadge('rejected', 'no_contract'), {
      key: 'rateCardRequests.status.rejected',
      className: 'bg-red-100 text-red-800',
    });
    assert.deepEqual(getUnifiedRequestBadge('cancelled', 'no_contract'), {
      key: 'rateCardRequests.status.cancelled',
      className: 'bg-gray-100 text-gray-600',
    });
  });

  it('falls back to grey for an unknown request status', () => {
    assert.deepEqual(getUnifiedRequestBadge('archived', 'no_contract'), {
      key: 'rateCardRequests.status.archived',
      className: 'bg-gray-100 text-gray-600',
    });
  });
});
