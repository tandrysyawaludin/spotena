'use client';

import { useTranslation } from 'react-i18next';
import { Check, ChevronRight } from 'lucide-react';
import type { ContractPhase } from '@/lib/contractWorkflow';

const STEPS = ['request', 'approval', 'contract', 'review', 'sign', 'work', 'payment', 'final', 'done'] as const;

function stepIndex(phase: ContractPhase): number {
  switch (phase) {
    case 'no_contract':
      return 0;
    case 'waiting_release':
      return 2;
    case 'review_contract':
    case 'changes_requested':
      return 3;
    case 'ready_to_sign':
    case 'awaiting_brand_signature':
    case 'awaiting_influencer_signature':
      return 4;
    case 'executed':
    case 'deliver_work':
      return 5;
    case 'review_work':
      return 5;
    case 'awaiting_payment':
      return 6;
    case 'confirm_payment':
      return 6;
    case 'final_delivery':
      return 7;
    case 'collaboration_done':
      return 8;
    case 'declined':
    case 'voided':
      return 3;
    default:
      return 1;
  }
}

type Props = {
  phase: ContractPhase;
};

export default function ContractProgress({ phase }: Props) {
  const { t } = useTranslation();
  const active = stepIndex(phase);

  return (
    <nav aria-label={t('contracts.title')} className="overflow-x-auto pb-1">
      <ol className="flex items-center min-w-max text-sm">
        {STEPS.map((step, index) => {
          const done = index < active;
          const current = index === active;
          const upcoming = index > active;

          return (
            <li key={step} className="flex items-center">
              {index > 0 ? (
                <ChevronRight
                  className={`w-4 h-4 mx-1 shrink-0 ${
                    done ? 'text-green-400' : current ? 'text-primary-400' : 'text-gray-300'
                  }`}
                  aria-hidden
                />
              ) : null}
              <span
                className={`inline-flex items-center gap-1.5 whitespace-nowrap font-medium ${
                  current ? 'text-primary-700' : done ? 'text-green-700' : 'text-gray-400'
                }`}
                aria-current={current ? 'step' : undefined}
              >
                {done ? (
                  <span className="inline-flex w-5 h-5 items-center justify-center rounded-full bg-green-100 text-green-700">
                    <Check className="w-3 h-3" strokeWidth={3} />
                  </span>
                ) : current ? (
                  <span className="inline-flex w-5 h-5 items-center justify-center rounded-full bg-primary-100 text-primary-700 text-[11px] font-bold">
                    {index + 1}
                  </span>
                ) : (
                  <span className="inline-flex w-5 h-5 items-center justify-center rounded-full bg-gray-100 text-gray-400 text-[11px] font-semibold">
                    {index + 1}
                  </span>
                )}
                <span className={upcoming ? 'hidden md:inline' : ''}>
                  {t(`contracts.steps.${step}`)}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
