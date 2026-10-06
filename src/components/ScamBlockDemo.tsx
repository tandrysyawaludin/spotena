'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Shield,
  ShieldCheck,
  CheckCircle2,
  MousePointer2,
  Eye,
} from 'lucide-react';

// ScamBlockDemo is a static, self-contained mock of the chat row → block
// flow that auto-cycles through 4 steps (idle, hover, form, blocked) so a
// landing-page visitor can see the feature in motion without leaving the
// page.
//
// State machine:
//   0 idle        — three chat rows; the last is a scam, no shield yet.
//   1 hovered     — a faux cursor lands on the scam row; shield icon
//                   fades in.
//   2 clicked     — shield is "clicked"; the inline contribute form opens
//                   under the message with phrase "xyz" already typed.
//   3 blocked     — the message is replaced with a "blocked" tombstone and
//                   a green confirmation toast slides in at the top.
//
// The component pauses on hover/focus so a reader can dwell on a step
// they're trying to read. No JS-side typing or motion frameworks — every
// transition is plain Tailwind transition-* classes driven by the step
// index.

type Step = 0 | 1 | 2 | 3;

const stepDurationMs: Record<Step, number> = {
  0: 2200,
  1: 1700,
  2: 2400,
  3: 2600,
};

export default function ScamBlockDemo() {
  const { t } = useTranslation();
  const [step, setStep] = useState<Step>(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setTimeout(
      () => setStep(((step + 1) % 4) as Step),
      stepDurationMs[step],
    );
    return () => clearTimeout(id);
  }, [step, paused]);

  const showShield = step >= 1;
  const showForm = step === 2;
  const isBlocked = step === 3;

  return (
    <div
      className="mx-auto w-full max-w-md select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      tabIndex={0}
      aria-label={t('home.scamDemoAria', {
        defaultValue: 'Animated demo: viewer blocks a scam message in four steps',
      })}
      role="img"
    >
      <div className="rounded-2xl bg-white border border-amber-200 shadow-xl overflow-hidden">
        {/* Chat header */}
        <div className="px-4 py-2.5 border-b border-gray-100 bg-gradient-to-r from-white via-amber-50/40 to-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs font-semibold text-gray-700">Live Chat</span>
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-full px-1.5 py-0.5">
            <Eye className="w-2.5 h-2.5" /> 1.2k
          </span>
        </div>

        {/* Success toast (slides in on blocked) */}
        <div
          className={`transition-all duration-500 ease-out ${
            isBlocked ? 'max-h-16 opacity-100 px-3 pt-3' : 'max-h-0 opacity-0 px-3 pt-0'
          }`}
        >
          <div className="flex items-center gap-2 text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md px-2 py-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span className="leading-tight">
              {t('moderation.viewer.success', {
                defaultValue: 'Phrase added — the host now blocks it.',
              })}
            </span>
          </div>
        </div>

        {/* Chat body */}
        <div className="px-4 py-3 space-y-2.5 min-h-[16rem]">
          <DemoRow user="alice" hue="primary" body="ngab kuy collab nanti" />
          <DemoRow user="bob" hue="emerald" body="halo semua 👋" />

          {/* The scam target row */}
          <div className="relative flex items-start gap-2">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-red-300 to-red-500 shrink-0 flex items-center justify-center text-white text-[10px] font-bold">
              s
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 leading-none">
                <span className="text-xs font-semibold text-gray-700">scammer42</span>
              </div>

              {isBlocked ? (
                <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs italic text-gray-400">
                  <Shield className="w-3 h-3" />
                  {t('live.blockedTombstone', { defaultValue: 'blocked' })}
                </p>
              ) : (
                <div className="flex items-start gap-2">
                  <p className="text-sm text-gray-800 mt-0.5 break-words flex-1 font-mono tracking-tight">
                    x . y . z click my crypto link
                  </p>
                  <button
                    type="button"
                    aria-hidden
                    className={`shrink-0 mt-0.5 rounded-full p-1 transition-all duration-300 ${
                      showShield
                        ? 'opacity-100 text-amber-700 bg-amber-50 ring-1 ring-amber-200'
                        : 'opacity-0 text-gray-400'
                    } ${step === 2 ? 'scale-110 ring-2' : 'scale-100'}`}
                  >
                    <Shield className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Inline contribute form */}
              <div
                className={`transition-all duration-300 overflow-hidden ${
                  showForm ? 'max-h-32 opacity-100 mt-2' : 'max-h-0 opacity-0 mt-0'
                }`}
              >
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 space-y-1.5">
                  <p className="text-[10px] text-amber-900/80 leading-snug">
                    {t('moderation.viewer.helper', {
                      defaultValue: 'Type the offending phrase below.',
                    })}
                  </p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 px-2 py-1.5 text-xs bg-white border border-amber-300 rounded-md font-mono text-gray-900">
                      xyz
                      <span className="ml-0.5 inline-block w-0.5 h-3 align-middle bg-amber-700 animate-pulse" />
                    </div>
                    <span className="inline-flex items-center gap-1 bg-amber-600 text-white text-[10px] font-semibold px-2 py-1.5 rounded-md">
                      <Shield className="w-3 h-3" />
                      {t('moderation.viewer.submit', { defaultValue: 'Block' })}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Faux cursor — only on hover/click steps */}
            <div
              className={`absolute pointer-events-none transition-all duration-700 ease-out ${
                step === 0 ? 'opacity-0' : 'opacity-100'
              }`}
              style={{
                top: step >= 2 ? '0.4rem' : '0.6rem',
                right: step >= 2 ? '0.55rem' : '0.55rem',
                transform: step === 2 ? 'scale(0.92)' : 'scale(1)',
              }}
              aria-hidden
            >
              <MousePointer2 className="w-4 h-4 text-gray-700 drop-shadow" />
            </div>
          </div>
        </div>

        {/* Step indicator footer */}
        <div className="border-t border-gray-100 bg-gray-50/60 px-4 py-2.5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[10px] uppercase tracking-wider font-bold text-amber-700">
              {t('home.scamDemoStepLabel', {
                n: step + 1,
                total: 4,
                defaultValue: 'Step {{n}} / {{total}}',
              })}
            </span>
            <span className="text-xs font-medium text-gray-700 truncate">
              {t(`home.scamStep${step + 1}Title` as
                | 'home.scamStep1Title'
                | 'home.scamStep2Title'
                | 'home.scamStep3Title'
                | 'home.scamStep4Title')}
            </span>
            {isBlocked ? (
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <Shield className="w-4 h-4 text-amber-600 shrink-0" />
            )}
          </div>
          <div className="mt-2 h-1 bg-amber-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-500 transition-all duration-300"
              style={{ width: `${((step + 1) / 4) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <p className="mt-3 text-center text-[11px] text-gray-500">
        {t('home.scamDemoCaption', {
          defaultValue: 'Hover the demo to pause it.',
        })}
      </p>
    </div>
  );
}

function DemoRow({
  user,
  body,
  hue,
}: {
  user: string;
  body: string;
  hue: 'primary' | 'emerald';
}) {
  const grad =
    hue === 'primary'
      ? 'from-primary-300 to-primary-500'
      : 'from-emerald-300 to-emerald-500';
  return (
    <div className="flex items-start gap-2">
      <div
        className={`w-7 h-7 rounded-full bg-gradient-to-br ${grad} shrink-0 flex items-center justify-center text-white text-[10px] font-bold`}
      >
        {user[0]}
      </div>
      <div className="min-w-0 flex-1">
        <span className="text-xs font-semibold text-gray-700">{user}</span>
        <p className="text-sm text-gray-800 mt-0.5 break-words">{body}</p>
      </div>
    </div>
  );
}
