'use client';

import { useEffect, useState } from 'react';

import {
  parseUsernameAvailability,
  type UsernameAvailability,
} from '@/lib/username';

/**
 * Live availability for a username candidate (debounced), shared by the
 * homepage claim box and the register form so a taken name is caught
 * before signup starts in both places. Returns null while checking (or
 * when disabled), 'available' / 'taken' on a trusted answer, and
 * 'unknown' when the check cannot be trusted (network error, malformed
 * or stale reply) — callers treat 'unknown' as advisory and let signup
 * proceed; provision remains the final arbiter.
 */
export function useUsernameAvailability(
  candidate: string,
  enabled: boolean,
): UsernameAvailability | 'unknown' | null {
  // Keyed by candidate so editing the name instantly invalidates the old
  // answer without a synchronous setState in the effect below.
  const [checked, setChecked] = useState<{
    candidate: string;
    status: UsernameAvailability | 'unknown';
  } | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(
        `/api/v1/username-availability?username=${encodeURIComponent(candidate)}`,
        { signal: controller.signal },
      )
        .then((res) => (res.ok ? res.json() : null))
        .then((payload: unknown) => {
          const status = parseUsernameAvailability(payload, candidate);
          setChecked({ candidate, status: status ?? 'unknown' });
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setChecked({ candidate, status: 'unknown' });
          }
        });
    }, 400);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [candidate, enabled]);

  if (!enabled) return null;
  return checked && checked.candidate === candidate ? checked.status : null;
}
