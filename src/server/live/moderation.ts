import type { AllowPolicy } from '@/types';

/**
 * Chat moderation, ported from internal/live/moderator.go and room.go.
 *
 * Everything here is pure and synchronous except toxicCheck, so the same
 * rules can run in a route handler without the room goroutine that owned them
 * in Go.
 */

export const MAX_MESSAGE_LEN = 500;

export const MAX_BLOCK_PATTERNS = 100;
export const MAX_BLOCK_PATTERN_RAW_LEN = 200;
export const MAX_BLOCK_PATTERN_NORM_LEN = 80;
export const MIN_BLOCK_PATTERN_NORM_LEN = 3;
export const MAX_BLOCK_PER_VIEWER = 10;

/** Token bucket: 5 messages burst, refilling one per 1.5s. */
export const RATE_CAPACITY = 5;
export const RATE_REFILL_PER_SECOND = 1 / 1.5;

export type Reason =
  | ''
  | 'profanity'
  | 'toxic'
  | 'empty'
  | 'too_long'
  | 'repeat'
  | 'all_caps'
  | 'host_disallowed';

/**
 * Baseline English + Indonesian profanity list. Deliberately short: this is a
 * guardrail, not a global censor, and the optional AI stage handles the
 * ambiguous cases. Extending it is a code change on purpose.
 */
const BANNED_WORDS = [
  'fuck', 'fucking', 'fucker', 'shit', 'bitch', 'cunt', 'asshole',
  'dick', 'pussy', 'whore', 'slut', 'bastard', 'motherfucker',
  'faggot', 'nigger', 'nigga', 'retard', 'rape', 'kill yourself',
  'anjing', 'anjir', 'bangsat', 'kontol', 'memek', 'ngentot',
  'goblok', 'tolol', 'tai', 'babi', 'jancok', 'jancuk', 'asu',
  'perek', 'pelacur', 'lonte', 'kampret',
];

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Builds a word-boundary matcher. Returns null for an empty list so callers
 * can skip the test entirely rather than running an always-failing regex.
 */
export function compileWordRegex(words: string[]): RegExp | null {
  const parts = words.map((w) => w.trim()).filter(Boolean).map(escapeRegex);
  if (parts.length === 0) return null;
  return new RegExp(`\\b(${parts.join('|')})\\b`, 'i');
}

const BANNED_RE = compileWordRegex(BANNED_WORDS)!;

export interface PreflightResult {
  text: string;
  reason: Reason;
}

/**
 * Synchronous stage of the pipeline: trim, length, shouting, and wordlists.
 * Returns the cleaned text when accepted, or the reason it was rejected.
 */
export function preflightCheck(
  input: string,
  options: { globalWords?: RegExp | null; hostWords?: RegExp | null } = {},
): PreflightResult {
  const text = input.trim();
  if (!text) return { text: '', reason: 'empty' };
  if (text.length > MAX_MESSAGE_LEN) return { text: '', reason: 'too_long' };

  // Shouting: 10+ letters and more than 70% uppercase reads as spam.
  let letters = 0;
  let upper = 0;
  for (const ch of text) {
    if (/\p{L}/u.test(ch)) {
      letters++;
      if (ch !== ch.toLowerCase() && ch === ch.toUpperCase()) upper++;
    }
  }
  if (letters >= 10 && upper / letters > 0.7) return { text: '', reason: 'all_caps' };

  if (BANNED_RE.test(text)) return { text: '', reason: 'profanity' };
  if (options.globalWords?.test(text)) return { text: '', reason: 'profanity' };
  if (options.hostWords?.test(text)) return { text: '', reason: 'profanity' };

  return { text, reason: '' };
}

/**
 * Keeps only letters and digits, lowercased. This is what lets a host enter
 * "xyz" and still catch "x . y . z", "X_Y_Z", or "x y z".
 */
export function normalizeForBlock(input: string): string {
  let out = '';
  for (const ch of input) {
    if (/[\p{L}\p{N}]/u.test(ch)) out += ch.toLowerCase();
  }
  return out;
}

/** True when the normalised message contains any pattern as a substring. */
export function matchAnyBlockPattern(text: string, normalizedPatterns: string[]): boolean {
  if (normalizedPatterns.length === 0) return false;
  const norm = normalizeForBlock(text);
  if (!norm) return false;
  return normalizedPatterns.some((p) => p && norm.includes(p));
}

type RuneCategory = 'skip' | 'letter' | 'digit' | 'emoji' | 'symbol';

const EMOJI_RE =
  /[\u{1F300}-\u{1FAFF}\u{1F000}-\u{1F0FF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{2190}-\u{21FF}\u{2300}-\u{23FF}]/u;

/**
 * Order matters: emoji is tested before symbol because many emoji codepoints
 * are Unicode "Symbol, other" and should be governed by the emoji flag.
 */
function classifyRune(ch: string): RuneCategory {
  const code = ch.codePointAt(0)!;
  // ZWJ and variation selectors are emoji-sequence glue, not content.
  if (code === 0x200d || (code >= 0xfe00 && code <= 0xfe0f)) return 'skip';
  if (/\s/u.test(ch) || /\p{C}/u.test(ch)) return 'skip';
  if (EMOJI_RE.test(ch)) return 'emoji';
  if (/\p{L}/u.test(ch)) return 'letter';
  if (/\p{Nd}/u.test(ch)) return 'digit';
  return 'symbol';
}

/**
 * First character class the policy bans, or '' when the message passes.
 * Whitespace never triggers rejection — otherwise no message could pass.
 */
export function disallowedCategory(text: string, policy: AllowPolicy): string {
  if (policy.allow_alphabet && policy.allow_numeric && policy.allow_symbol && policy.allow_emoji) {
    return '';
  }
  for (const ch of text) {
    switch (classifyRune(ch)) {
      case 'letter':
        if (!policy.allow_alphabet) return 'alphabet';
        break;
      case 'digit':
        if (!policy.allow_numeric) return 'numeric';
        break;
      case 'emoji':
        if (!policy.allow_emoji) return 'emoji';
        break;
      case 'symbol':
        if (!policy.allow_symbol) return 'symbol';
        break;
    }
  }
  return '';
}

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_URL_RE =
  /(?:youtube\.com\/watch\?[^ ]*v=|youtube\.com\/live\/|youtube\.com\/embed\/|youtu\.be\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/;

/** Accepts a bare 11-character video id or any common YouTube URL form. */
export function extractYouTubeId(input: string): string | null {
  const s = input.trim();
  if (!s) return null;
  if (YOUTUBE_ID_RE.test(s)) return s;
  return YOUTUBE_URL_RE.exec(s)?.[1] ?? null;
}

/** Stream ids are 12 hex characters, as in internal/live/manager.go. */
export function newStreamId(): string {
  return crypto.randomUUID().replace(/-/g, '').slice(0, 12);
}

const TOXIC_LABELS = new Set([
  'toxic', 'severe_toxic', 'obscene', 'threat', 'insult', 'identity_hate',
]);
const TOXIC_THRESHOLD = 0.85;

/**
 * Optional second stage: HuggingFace unitary/toxic-bert.
 *
 * Any failure resolves to "not toxic" rather than censoring on a network
 * blip. The free tier answers 503 while the model warms up, so one retry is
 * allowed before giving up.
 */
export async function toxicCheck(text: string, apiToken: string): Promise<boolean> {
  if (!apiToken) return false;

  const body = JSON.stringify({ inputs: text, options: { wait_for_model: true } });

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(
        'https://api-inference.huggingface.co/models/unitary/toxic-bert',
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${apiToken}`, 'Content-Type': 'application/json' },
          body,
          signal: AbortSignal.timeout(8000),
        },
      );

      if (response.status === 503 && attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        continue;
      }
      if (!response.ok) return false;

      // The endpoint returns [[{label,score}]] or [{label,score}] depending on
      // whether the model exposes one head.
      const parsed: unknown = await response.json();
      const classes = Array.isArray(parsed)
        ? Array.isArray(parsed[0])
          ? (parsed[0] as { label: string; score: number }[])
          : (parsed as { label: string; score: number }[])
        : [];

      return classes.some(
        (c) => TOXIC_LABELS.has(String(c.label).toLowerCase()) && c.score >= TOXIC_THRESHOLD,
      );
    } catch {
      return false;
    }
  }
  return false;
}
