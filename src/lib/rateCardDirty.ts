/**
 * Unsaved-changes detection for the rate-card editor.
 *
 * The editor kept every edit in local state with no dirty signal: a
 * creator could fill in packages, close the tab or navigate away, and
 * lose the work silently — or think a card was live when the last edit
 * never reached the server. Comparing the current title/currency/content
 * against the last saved snapshot lets the editor show an "unsaved
 * changes" badge, warn before the tab closes, and keep Save honest
 * (disabled when there is nothing to save).
 *
 * Comparison is structural: object key order and `undefined` vs missing
 * keys do not count as changes (the server round-trip does not preserve
 * either), while array order does (package order is presentation order).
 */
export type RateCardEditorSnapshot = {
  title: string;
  currency: string;
  content: unknown;
};

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value) ?? 'undefined';
  }
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(',')}]`;
  }
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${entries
    .map(([k, v]) => `${JSON.stringify(k)}:${stableStringify(v)}`)
    .join(',')}}`;
}

export function rateCardEditorDirty(
  saved: RateCardEditorSnapshot,
  current: RateCardEditorSnapshot,
): boolean {
  return stableStringify(saved) !== stableStringify(current);
}
