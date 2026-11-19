import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  MAX_BLOCK_PATTERNS,
  MAX_MESSAGE_LEN,
  MIN_BLOCK_PATTERN_NORM_LEN,
  compileWordRegex,
  disallowedCategory,
  extractYouTubeId,
  matchAnyBlockPattern,
  newStreamId,
  normalizeForBlock,
  preflightCheck,
} from './moderation';

/**
 * First tests in the repo (see docs/ROADMAP.md, Phase 4). The target is the
 * pure moderation logic in ./moderation — the highest-risk feature (the
 * pattern-tolerant scam block) with no DB and no network, so it runs on
 * Node's built-in runner via tsx (`npm test`), no test framework installed.
 * toxicCheck is excluded: it calls the HuggingFace API.
 * block-patterns.ts (the DB layer) is excluded: it needs a live database.
 */

describe('normalizeForBlock', () => {
  it('strips separators so "x . y . z" matches a "xyz" block', () => {
    assert.equal(normalizeForBlock('x . y . z'), 'xyz');
    assert.equal(normalizeForBlock('X_Y_Z'), 'xyz');
    assert.equal(normalizeForBlock('x y z'), 'xyz');
  });

  it('lowercases and keeps letters and digits', () => {
    assert.equal(normalizeForBlock('AbC123'), 'abc123');
    assert.equal(normalizeForBlock('1-800-CALL'), '1800call');
  });

  it('drops punctuation, emoji, and whitespace', () => {
    assert.equal(normalizeForBlock('hello! 👋'), 'hello');
    assert.equal(normalizeForBlock('!!!'), '');
    assert.equal(normalizeForBlock(''), '');
  });

  it('keeps non-ASCII letters', () => {
    assert.equal(normalizeForBlock('café'), 'café');
  });
});

describe('matchAnyBlockPattern', () => {
  it('matches an exact phrase', () => {
    assert.equal(matchAnyBlockPattern('check out xyz now', ['xyz']), true);
  });

  it('matches an obfuscated phrase after normalisation', () => {
    assert.equal(matchAnyBlockPattern('x . y . z', ['xyz']), true);
    assert.equal(matchAnyBlockPattern('X_Y_Z', ['xyz']), true);
  });

  it('matches a pattern inside a longer message', () => {
    assert.equal(matchAnyBlockPattern('axyzb', ['xyz']), true);
  });

  it('returns false with no match, no patterns, or an unmatchable message', () => {
    assert.equal(matchAnyBlockPattern('hello world', ['xyz']), false);
    assert.equal(matchAnyBlockPattern('hello world', []), false);
    assert.equal(matchAnyBlockPattern('', ['xyz']), false);
    assert.equal(matchAnyBlockPattern('!!!', ['xyz']), false);
  });

  it('ignores empty entries in the pattern list', () => {
    assert.equal(matchAnyBlockPattern('hello', ['']), false);
    assert.equal(matchAnyBlockPattern('hello', ['', 'ell']), true);
  });
});

describe('preflightCheck', () => {
  it('rejects empty and whitespace-only messages', () => {
    assert.deepEqual(preflightCheck(''), { text: '', reason: 'empty' });
    assert.deepEqual(preflightCheck('   '), { text: '', reason: 'empty' });
  });

  it('rejects messages over MAX_MESSAGE_LEN and accepts exactly that length', () => {
    assert.equal(preflightCheck('a'.repeat(MAX_MESSAGE_LEN + 1)).reason, 'too_long');
    assert.deepEqual(preflightCheck('a'.repeat(MAX_MESSAGE_LEN)).reason, '');
  });

  it('rejects shouting: 10+ letters, over 70% uppercase', () => {
    assert.equal(
      preflightCheck('THIS IS ALL CAPS SPAM MESSAGE').reason,
      'all_caps',
    );
    // 8 of 10 letters uppercase = 80% -> shouting.
    assert.equal(preflightCheck('ABCDEFGHij').reason, 'all_caps');
  });

  it('accepts mixed case and short all-caps messages', () => {
    assert.deepEqual(preflightCheck('Hello world, this is a normal message'), {
      text: 'Hello world, this is a normal message',
      reason: '',
    });
    // Exactly 70% uppercase is not over the threshold.
    assert.equal(preflightCheck('ABCDEFGhij').reason, '');
    // Under 10 letters never counts as shouting.
    assert.equal(preflightCheck('ABCDEFGHI').reason, '');
  });

  it('trims an accepted message', () => {
    assert.deepEqual(preflightCheck('  hello  '), { text: 'hello', reason: '' });
  });

  it('rejects English profanity on word boundaries', () => {
    assert.equal(preflightCheck('what the fuck').reason, 'profanity');
    assert.equal(preflightCheck('this is fucking terrible').reason, 'profanity');
    // No word boundary around the banned word: not a hit.
    assert.equal(preflightCheck('unfuckable').reason, '');
  });

  it('rejects Indonesian profanity on word boundaries', () => {
    assert.equal(preflightCheck('anjing').reason, 'profanity');
    assert.equal(preflightCheck('dasar bangsat').reason, 'profanity');
    // "tai" inside "Taiwan" has no word boundary: not a hit.
    assert.equal(preflightCheck('Taiwan').reason, '');
  });

  it('applies caller-supplied global and host wordlists', () => {
    assert.equal(
      preflightCheck('hello world', { globalWords: /world/ }).reason,
      'profanity',
    );
    assert.equal(
      preflightCheck('hello world', { hostWords: /hello/ }).reason,
      'profanity',
    );
    assert.equal(
      preflightCheck('hello world', { globalWords: /nomatch/ }).reason,
      '',
    );
  });
});

describe('compileWordRegex', () => {
  it('returns null for an empty or blank-only list', () => {
    assert.equal(compileWordRegex([]), null);
    assert.equal(compileWordRegex(['  ', '']), null);
  });

  it('matches whole words only', () => {
    const re = compileWordRegex(['cat'])!;
    assert.equal(re.test('a cat here'), true);
    assert.equal(re.test('concatenate'), false);
  });

  it('escapes regex metacharacters in words', () => {
    const re = compileWordRegex(['a.b'])!;
    assert.equal(re.test('a.b'), true);
    assert.equal(re.test('axb'), false);
  });
});

describe('disallowedCategory', () => {
  const allAllowed = {
    allow_alphabet: true,
    allow_numeric: true,
    allow_symbol: true,
    allow_emoji: true,
  };

  it('passes when everything is allowed', () => {
    assert.equal(disallowedCategory('hi 123! 👋', allAllowed), '');
  });

  it('reports the first banned character class', () => {
    assert.equal(
      disallowedCategory('abc', { ...allAllowed, allow_alphabet: false }),
      'alphabet',
    );
    assert.equal(
      disallowedCategory('123', { ...allAllowed, allow_numeric: false }),
      'numeric',
    );
    assert.equal(
      disallowedCategory('hi!', { ...allAllowed, allow_symbol: false }),
      'symbol',
    );
    assert.equal(
      disallowedCategory('hi 👋', { ...allAllowed, allow_emoji: false }),
      'emoji',
    );
  });

  it('never rejects whitespace, even when everything is banned', () => {
    assert.equal(
      disallowedCategory('   ', {
        allow_alphabet: false,
        allow_numeric: false,
        allow_symbol: false,
        allow_emoji: false,
      }),
      '',
    );
  });
});

describe('extractYouTubeId', () => {
  it('accepts a bare 11-character video id', () => {
    assert.equal(extractYouTubeId('dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
    assert.equal(extractYouTubeId('  dQw4w9WgXcQ  '), 'dQw4w9WgXcQ');
  });

  it('accepts every common YouTube URL form', () => {
    assert.equal(
      extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'),
      'dQw4w9WgXcQ',
    );
    assert.equal(
      extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s'),
      'dQw4w9WgXcQ',
    );
    assert.equal(
      extractYouTubeId('https://youtube.com/live/dQw4w9WgXcQ'),
      'dQw4w9WgXcQ',
    );
    assert.equal(
      extractYouTubeId('https://www.youtube.com/embed/dQw4w9WgXcQ'),
      'dQw4w9WgXcQ',
    );
    assert.equal(extractYouTubeId('https://youtu.be/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
    assert.equal(
      extractYouTubeId('https://www.youtube.com/shorts/dQw4w9WgXcQ'),
      'dQw4w9WgXcQ',
    );
  });

  it('returns null for anything else', () => {
    assert.equal(extractYouTubeId(''), null);
    assert.equal(extractYouTubeId('short'), null);
    assert.equal(extractYouTubeId('not a url'), null);
    assert.equal(extractYouTubeId('https://example.com/'), null);
  });
});

describe('newStreamId', () => {
  it('returns 12 lowercase hex characters, unique per call', () => {
    const a = newStreamId();
    const b = newStreamId();
    assert.match(a, /^[0-9a-f]{12}$/);
    assert.match(b, /^[0-9a-f]{12}$/);
    assert.notEqual(a, b);
  });
});

describe('moderation limits', () => {
  it('pins the caps the block-list code relies on', () => {
    assert.equal(MAX_MESSAGE_LEN, 500);
    assert.equal(MAX_BLOCK_PATTERNS, 100);
    assert.equal(MIN_BLOCK_PATTERN_NORM_LEN, 3);
  });
});
