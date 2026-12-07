/**
 * A reimplementation of Go's `encoding/json.Marshal` output, used only to
 * build the byte sequence that gets SHA-256'd into `contracts.document_hash`.
 *
 * This exists because the hash is part of the published audit trail: a
 * verification page shows the digest, and codes issued by the Go service must
 * keep matching. `JSON.stringify` differs from Go in four ways that change
 * bytes, so each is handled below:
 *
 *   1. Go escapes `<`, `>` and `&` as \u003c, \u003e and \u0026 (escapeHTML is
 *      on for Marshal), and escapes U+2028/U+2029.
 *   2. Go writes control characters as lowercase \u00xx except \n, \r and \t.
 *   3. Go renders `time.Time` as RFC 3339 with the fractional second trimmed
 *      of trailing zeros, not the fixed-millisecond form toISOString() emits.
 *   4. Go replaces invalid UTF-8 (here: unpaired surrogates) with U+FFFD.
 *
 * Key order is *not* sorted: Go emits struct fields in declaration order, and
 * a `json.RawMessage` — the rate card snapshot — is passed straight through
 * after compaction. `RawJson` below is how that passthrough is preserved here.
 *
 * Extracted from `src/server/contracts/go-json.ts` (which imports
 * `server-only`, unresolvable by the tsx test runner) so the byte-exact
 * encoding is unit-testable; the server module re-exports this.
 */

const HEX = '0123456789abcdef';

/**
 * A pre-encoded JSON fragment, the equivalent of Go's `json.RawMessage`.
 *
 * The rate card snapshot has to be embedded verbatim rather than re-encoded:
 * Go received the jsonb column as bytes and only compacted it, so numbers keep
 * whatever form Postgres printed (`1.0` stays `1.0`, not `1`) and keys keep
 * jsonb's order. Round-tripping through JSON.parse would silently rewrite both
 * and change the digest.
 */
export class RawJson {
  constructor(readonly text: string) {}
}

export const rawJson = (text: string) => new RawJson(text);

/**
 * Port of encoding/json's `compact` with escapeHTML = true, which is what
 * Marshal applies to a RawMessage: insignificant whitespace is dropped, and
 * `<`, `>`, `&`, U+2028 and U+2029 are escaped wherever they appear.
 *
 * Needed because `jsonb::text` prints `{"a": 1, "b": 2}` with spaces after the
 * colons and commas, while Go stored the compacted form.
 */
export function goCompact(source: string): string {
  let out = '';
  let inString = false;
  let escaped = false;

  for (const char of source) {
    if (inString) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === '"') inString = false;
      out += compactChar(char);
      continue;
    }
    if (char === '"') {
      inString = true;
      out += char;
      continue;
    }
    if (char === ' ' || char === '\t' || char === '\n' || char === '\r') continue;
    out += compactChar(char);
  }
  return out;
}

function compactChar(char: string): string {
  switch (char) {
    case '<':
      return '\\u003c';
    case '>':
      return '\\u003e';
    case '&':
      return '\\u0026';
    case '\u2028':
      return '\\u2028';
    case '\u2029':
      return '\\u2029';
    default:
      return char;
  }
}

/** Port of encodeState.string with escapeHTML = true. */
function goString(value: string): string {
  let out = '"';
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);

    if (code < 0x20) {
      if (code === 0x0a) out += '\\n';
      else if (code === 0x0d) out += '\\r';
      else if (code === 0x09) out += '\\t';
      else out += `\\u00${HEX[(code >> 4) & 0xf]}${HEX[code & 0xf]}`;
      continue;
    }

    switch (code) {
      case 0x22:
        out += '\\"';
        continue;
      case 0x5c:
        out += '\\\\';
        continue;
      case 0x3c:
        out += '\\u003c';
        continue;
      case 0x3e:
        out += '\\u003e';
        continue;
      case 0x26:
        out += '\\u0026';
        continue;
      case 0x2028:
        out += '\\u2028';
        continue;
      case 0x2029:
        out += '\\u2029';
        continue;
      default:
        break;
    }

    if (code >= 0xd800 && code <= 0xdfff) {
      const low = value.charCodeAt(i + 1);
      if (code <= 0xdbff && low >= 0xdc00 && low <= 0xdfff) {
        out += value[i] + value[i + 1];
        i += 1;
      } else {
        out += '\ufffd';
      }
      continue;
    }

    out += value[i];
  }
  return `${out}"`;
}

/**
 * Port of time.Time.MarshalJSON, which formats as RFC3339Nano: the fractional
 * second is omitted entirely when zero and otherwise carries no trailing
 * zeros. JavaScript only resolves to milliseconds, so three digits is the
 * widest fraction this can produce.
 */
export function goTime(value: Date): string {
  const iso = value.toISOString();
  const fraction = iso.slice(20, 23).replace(/0+$/, '');
  return fraction ? `${iso.slice(0, 19)}.${fraction}Z` : `${iso.slice(0, 19)}Z`;
}

/**
 * Port of floatEncoder. Go switches to exponent notation outside
 * [1e-6, 1e21) and strips the leading zero from the exponent, which lands on
 * exactly the same thing JavaScript's Number→string conversion produces.
 */
function goNumber(value: number): string {
  if (!Number.isFinite(value)) {
    throw new Error(`json: unsupported value: ${value}`);
  }
  return String(value);
}

/** Marshals a value the way Go's encoding/json would. */
export function goMarshal(value: unknown): string {
  if (value === null || value === undefined) return 'null';
  if (value instanceof RawJson) return goCompact(value.text);
  if (value instanceof Date) return goString(goTime(value));

  switch (typeof value) {
    case 'boolean':
      return value ? 'true' : 'false';
    case 'number':
      return goNumber(value);
    case 'string':
      return goString(value);
    default:
      break;
  }

  if (Array.isArray(value)) {
    return `[${value.map(goMarshal).join(',')}]`;
  }

  // `undefined` members stand in for Go's `omitempty`, so they are dropped
  // rather than serialised.
  const fields = Object.entries(value as Record<string, unknown>).filter(
    ([, member]) => member !== undefined,
  );
  return `{${fields.map(([key, member]) => `${goString(key)}:${goMarshal(member)}`).join(',')}}`;
}
