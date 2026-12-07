import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { goCompact, goMarshal, goTime, rawJson } from './goJson';

/**
 * Next test target in the repo (see docs/ROADMAP.md, Phase 17): the Go
 * `encoding/json` encoder whose output is SHA-256'd into
 * `contracts.document_hash`. The digest is part of the published audit
 * trail, so the encoding must stay byte-identical to what the Go service
 * produced — a single different escape or a reordered key changes every
 * hash and breaks verification of already-issued contracts.
 *
 * Extracted from `src/server/contracts/go-json.ts` (which imports
 * `server-only`, unresolvable by the tsx test runner) into
 * `src/lib/goJson.ts`; the server module re-exports it, so the behaviour
 * tested here is the behaviour shipped.
 */

describe('goMarshal scalars', () => {
  it('marshals null and undefined as null', () => {
    assert.equal(goMarshal(null), 'null');
    assert.equal(goMarshal(undefined), 'null');
  });

  it('marshals booleans and plain strings', () => {
    assert.equal(goMarshal(true), 'true');
    assert.equal(goMarshal(false), 'false');
    assert.equal(goMarshal(''), '""');
    assert.equal(goMarshal('hello'), '"hello"');
  });

  it('marshals numbers the Go floatEncoder way', () => {
    assert.equal(goMarshal(0), '0');
    assert.equal(goMarshal(-0), '0');
    assert.equal(goMarshal(42), '42');
    assert.equal(goMarshal(1.5), '1.5');
    assert.equal(goMarshal(1e21), '1e+21');
    assert.equal(goMarshal(1e-7), '1e-7');
  });

  it('throws on non-finite numbers like Go', () => {
    assert.throws(() => goMarshal(Number.NaN), /json: unsupported value: NaN/);
    assert.throws(() => goMarshal(Number.POSITIVE_INFINITY), /unsupported value: Infinity/);
  });
});

describe('goMarshal string escaping (escapeHTML on)', () => {
  it('escapes <, > and & as unicode escapes', () => {
    assert.equal(goMarshal('<a> & </a>'), '"\\u003ca\\u003e \\u0026 \\u003c/a\\u003e"');
  });

  it('escapes U+2028 and U+2029', () => {
    assert.equal(goMarshal('a\u2028b\u2029c'), '"a\\u2028b\\u2029c"');
  });

  it('escapes quotes and backslashes', () => {
    assert.equal(goMarshal('say "hi" \\ bye'), '"say \\"hi\\" \\\\ bye"');
  });

  it('uses short escapes for newline, carriage return and tab', () => {
    assert.equal(goMarshal('a\nb\rc\td'), '"a\\nb\\rc\\td"');
  });

  it('writes other control characters as lowercase \\u00xx', () => {
    assert.equal(goMarshal('\u0000\u0001\u001f'), '"\\u0000\\u0001\\u001f"');
  });

  it('passes DEL and non-ASCII text through unescaped', () => {
    assert.equal(goMarshal('\u007f'), '"\u007f"');
    assert.equal(goMarshal('héllo — kreator × brand'), '"héllo — kreator × brand"');
  });

  it('replaces unpaired surrogates with U+FFFD, keeps valid pairs', () => {
    assert.equal(goMarshal('\ud800x'), '"\ufffdx"');
    assert.equal(goMarshal('x\udc00'), '"x\ufffd"');
    assert.equal(goMarshal('😀'), '"😀"');
  });
});

describe('goMarshal composites', () => {
  it('keeps object key order as inserted, never sorted', () => {
    assert.equal(goMarshal({ b: 1, a: 2 }), '{"b":1,"a":2}');
  });

  it('drops undefined members (the omitempty stand-in)', () => {
    assert.equal(goMarshal({ a: 1, b: undefined, c: '' }), '{"a":1,"c":""}');
  });

  it('marshals empty and nested arrays/objects', () => {
    assert.equal(goMarshal({}), '{}');
    assert.equal(goMarshal([]), '[]');
    assert.equal(
      goMarshal({ list: [1, 'two', null, { deep: [true] }] }),
      '{"list":[1,"two",null,{"deep":[true]}]}',
    );
  });

  it('escapes object keys too', () => {
    assert.equal(goMarshal({ 'a<b': 1 }), '{"a\\u003cb":1}');
  });
});

describe('goTime / Date marshalling (RFC3339Nano)', () => {
  it('omits a zero fractional second entirely', () => {
    assert.equal(goTime(new Date('2026-12-07T13:41:00.000Z')), '2026-12-07T13:41:00Z');
  });

  it('trims trailing zeros from the fraction', () => {
    assert.equal(goTime(new Date('2026-12-07T13:41:00.100Z')), '2026-12-07T13:41:00.1Z');
    assert.equal(goTime(new Date('2026-12-07T13:41:00.120Z')), '2026-12-07T13:41:00.12Z');
    assert.equal(goTime(new Date('2026-12-07T13:41:00.123Z')), '2026-12-07T13:41:00.123Z');
  });

  it('marshals a Date as a quoted goTime string', () => {
    assert.equal(
      goMarshal({ released_at: new Date('2026-12-07T13:41:00.500Z') }),
      '{"released_at":"2026-12-07T13:41:00.5Z"}',
    );
  });
});

describe('goCompact (RawMessage passthrough)', () => {
  it('drops insignificant whitespace, keeps number forms and key order', () => {
    assert.equal(goCompact('{ "b": 1.0, "a": [ 1, 2 ] }'), '{"b":1.0,"a":[1,2]}');
  });

  it('preserves whitespace inside strings', () => {
    assert.equal(goCompact('{"a": "x  y\\tz"}'), '{"a":"x  y\\tz"}');
  });

  it('escapes <, > and & wherever they appear', () => {
    assert.equal(goCompact('{"a": "<b> & c"}'), '{"a":"\\u003cb\\u003e \\u0026 c"}');
  });

  it('does not let an escaped quote end the string early', () => {
    assert.equal(goCompact('{ "a": "say \\"hi\\" ok" }'), '{"a":"say \\"hi\\" ok"}');
  });
});

describe('RawJson embedding', () => {
  it('embeds a raw fragment compacted, not re-encoded', () => {
    assert.equal(
      goMarshal({ snapshot: rawJson('{ "price": 2500000.0 }') }),
      '{"snapshot":{"price":2500000.0}}',
    );
  });

  it('pins the exact bytes of a contract-document-shaped payload', () => {
    const doc = {
      title: 'Collaboration Agreement — @brand × @creator',
      campaign_brief: 'Launch <b>post</b> & story',
      influencer_message: undefined,
      rate_card_snapshot: rawJson('{ "services": [{ "name": "Reel", "price": 2500000 }] }'),
      brand_username: 'brand',
      influencer_username: 'creator',
      brand_name: undefined,
      released_at: '2026-12-07T13:41:00Z',
    };
    assert.equal(
      goMarshal(doc),
      '{"title":"Collaboration Agreement — @brand × @creator",' +
        '"campaign_brief":"Launch \\u003cb\\u003epost\\u003c/b\\u003e \\u0026 story",' +
        '"rate_card_snapshot":{"services":[{"name":"Reel","price":2500000}]},' +
        '"brand_username":"brand","influencer_username":"creator",' +
        '"released_at":"2026-12-07T13:41:00Z"}',
    );
  });
});
