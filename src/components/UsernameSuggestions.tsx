'use client';

import { useEffect, useState } from 'react';

import {
  parseUsernameAvailability,
  usernameSuggestions,
} from '@/lib/username';

/**
 * Verified alternatives shown when a name is taken (Phase 21), shared by
 * the homepage claim box and the register form. Each generated suggestion
 * is checked against the same availability endpoint and only names the
 * endpoint confirms free are rendered — an untrusted or failed check
 * simply omits that suggestion, so nothing is ever presented as available
 * on a guess. Picking one fills the field; provision remains the final
 * arbiter if the name is claimed in between.
 */
export default function UsernameSuggestions({
  candidate,
  label,
  variant,
  onPick,
}: {
  candidate: string;
  label: string;
  variant: 'dark' | 'light';
  onPick: (username: string) => void;
}) {
  // Keyed by candidate so editing the name instantly invalidates the old
  // suggestions without a synchronous setState in the effect below.
  const [checked, setChecked] = useState<{
    candidate: string;
    available: string[];
  } | null>(null);

  useEffect(() => {
    const suggestions = usernameSuggestions(candidate);
    if (suggestions.length === 0) return;
    const controller = new AbortController();
    Promise.all(
      suggestions.map((suggestion) =>
        fetch(
          `/api/v1/username-availability?username=${encodeURIComponent(suggestion)}`,
          { signal: controller.signal },
        )
          .then((res) => (res.ok ? res.json() : null))
          .then((payload: unknown) =>
            parseUsernameAvailability(payload, suggestion) === 'available'
              ? suggestion
              : null,
          )
          .catch(() => null),
      ),
    ).then((results) => {
      if (!controller.signal.aborted) {
        setChecked({
          candidate,
          available: results.filter((r): r is string => r !== null).slice(0, 4),
        });
      }
    });
    return () => controller.abort();
  }, [candidate]);

  if (!checked || checked.candidate !== candidate || checked.available.length === 0) {
    return null;
  }

  const chipClass =
    variant === 'dark'
      ? 'border-white/40 text-white hover:bg-white/10'
      : 'border-gray-300 text-gray-700 hover:bg-gray-50';
  const labelClass = variant === 'dark' ? 'text-primary-100' : 'text-gray-500';

  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <span className={`text-xs ${labelClass}`}>{label}</span>
      {checked.available.map((suggestion) => (
        <button
          key={suggestion}
          type="button"
          onClick={() => onPick(suggestion)}
          className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${chipClass}`}
        >
          {suggestion}
        </button>
      ))}
    </div>
  );
}
