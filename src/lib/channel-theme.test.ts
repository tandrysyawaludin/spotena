import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  ANIMATIONS,
  BUTTON_STYLES,
  CARD_STYLES,
  defaultChannelTheme,
  mergeChannelTheme,
  parseChannelTheme,
} from './channel-theme';
import type { ChannelTheme } from '@/types';

/**
 * Seventh test target in the repo (see docs/ROADMAP.md, Phase 7): the
 * channel theme parser in ./channel-theme — every channel page's look.
 * `parseChannelTheme` runs on every channel render (src/server/serialize.ts)
 * and on every theme save (the channel-theme API route), and
 * `mergeChannelTheme` decides whether a colour tweak keeps the creator's
 * uploaded background image.
 *
 * Behaviour pinned here, verified against the source on 2026-11-27:
 * - Unknown or retired style names fall back to the default instead of
 *   erroring, so a theme saved before a style was removed still renders.
 *   The alias tables ('pill' -> 'solid', 'rounded' -> 'soft-3d',
 *   'square' -> 'outline', 'soft' -> 'flat') are the migration path for
 *   those retired names.
 * - The animation fallbacks are asymmetric: an unknown button animation
 *   becomes 'none', but an unknown card animation becomes 'fade-in'
 *   (the default theme's card animation), not 'none'.
 * - `mergeChannelTheme` only preserves the stored background when the
 *   incoming theme carries no image URL at all; when the incoming theme
 *   HAS an image URL, the public id follows the incoming theme too —
 *   so an incoming image URL without a public id clears the stored one.
 *   That is the current behaviour; the editor always sends both together.
 * - Colours are taken as-is (no hex validation): an empty string falls
 *   back to the default, any other string passes through.
 */

describe('defaultChannelTheme', () => {
  it('returns the purple defaults', () => {
    assert.deepEqual(defaultChannelTheme(), {
      primary_color: '#7c3aed',
      accent_color: '#a78bfa',
      background_color: '#faf5ff',
      button_style: 'solid',
      card_style: 'flat',
      button_animation: 'none',
      card_animation: 'fade-in',
    });
  });

  it('returns a fresh object per call', () => {
    const a = defaultChannelTheme();
    const b = defaultChannelTheme();
    a.primary_color = '#000000';
    assert.equal(b.primary_color, '#7c3aed');
  });
});

describe('parseChannelTheme', () => {
  it('returns the default theme for null, undefined, and non-objects', () => {
    const def = defaultChannelTheme();
    assert.deepEqual(parseChannelTheme(null), def);
    assert.deepEqual(parseChannelTheme(undefined), def);
    assert.deepEqual(parseChannelTheme('purple'), def);
    assert.deepEqual(parseChannelTheme(42), def);
    assert.deepEqual(parseChannelTheme(true), def);
  });

  it('returns the default theme for an empty object and an empty array', () => {
    assert.deepEqual(parseChannelTheme({}), defaultChannelTheme());
    assert.deepEqual(parseChannelTheme([]), defaultChannelTheme());
  });

  it('passes a complete valid theme through unchanged', () => {
    const theme: ChannelTheme = {
      primary_color: '#ff0000',
      accent_color: '#00ff00',
      background_color: '#0000ff',
      background_image_url: 'https://example.com/bg.jpg',
      background_public_id: 'bg-123',
      button_style: 'gradient',
      card_style: 'glass',
      button_animation: 'pulse',
      card_animation: 'slide-up',
    };
    assert.deepEqual(parseChannelTheme(theme), theme);
  });

  it('fills missing fields from the defaults', () => {
    assert.deepEqual(parseChannelTheme({ primary_color: '#111111' }), {
      ...defaultChannelTheme(),
      primary_color: '#111111',
    });
  });

  it('falls back to the default colour for empty-string colours', () => {
    const parsed = parseChannelTheme({
      primary_color: '',
      accent_color: '',
      background_color: '',
    });
    assert.equal(parsed.primary_color, '#7c3aed');
    assert.equal(parsed.accent_color, '#a78bfa');
    assert.equal(parsed.background_color, '#faf5ff');
  });

  it('passes non-empty colour strings through without hex validation', () => {
    const parsed = parseChannelTheme({ primary_color: 'not-a-colour' });
    assert.equal(parsed.primary_color, 'not-a-colour');
  });

  it('maps retired button style names through the alias table', () => {
    assert.equal(parseChannelTheme({ button_style: 'pill' }).button_style, 'solid');
    assert.equal(parseChannelTheme({ button_style: 'rounded' }).button_style, 'soft-3d');
    assert.equal(parseChannelTheme({ button_style: 'square' }).button_style, 'outline');
  });

  it('maps the retired card style name through the alias table', () => {
    assert.equal(parseChannelTheme({ card_style: 'soft' }).card_style, 'flat');
  });

  it('keeps literal style names that are still in the lists', () => {
    // 'pill-ring' is a real button style; 'pill' is only an alias for 'solid'.
    assert.equal(parseChannelTheme({ button_style: 'pill-ring' }).button_style, 'pill-ring');
    assert.equal(parseChannelTheme({ button_style: 'neon' }).button_style, 'neon');
    assert.equal(parseChannelTheme({ card_style: 'brutalist' }).card_style, 'brutalist');
  });

  it('falls back to the default style for unknown style names', () => {
    assert.equal(parseChannelTheme({ button_style: 'sparkle' }).button_style, 'solid');
    assert.equal(parseChannelTheme({ card_style: 'marble' }).card_style, 'flat');
  });

  it('falls back to the default style for a missing style', () => {
    assert.equal(parseChannelTheme({ button_style: undefined }).button_style, 'solid');
    assert.equal(parseChannelTheme({ card_style: undefined }).card_style, 'flat');
  });

  it('keeps valid animations', () => {
    assert.equal(parseChannelTheme({ button_animation: 'bounce' }).button_animation, 'bounce');
    assert.equal(parseChannelTheme({ card_animation: 'zoom-in' }).card_animation, 'zoom-in');
  });

  it('falls back to none for an unknown button animation', () => {
    assert.equal(parseChannelTheme({ button_animation: 'spin' }).button_animation, 'none');
    assert.equal(parseChannelTheme({ button_animation: undefined }).button_animation, 'none');
  });

  it('falls back to fade-in (not none) for an unknown card animation', () => {
    assert.equal(parseChannelTheme({ card_animation: 'spin' }).card_animation, 'fade-in');
    assert.equal(parseChannelTheme({ card_animation: undefined }).card_animation, 'fade-in');
  });

  it('keeps every style and animation in the exported lists valid', () => {
    for (const style of BUTTON_STYLES) {
      assert.equal(parseChannelTheme({ button_style: style }).button_style, style);
    }
    for (const style of CARD_STYLES) {
      assert.equal(parseChannelTheme({ card_style: style }).card_style, style);
    }
    for (const animation of ANIMATIONS) {
      assert.equal(parseChannelTheme({ button_animation: animation }).button_animation, animation);
      assert.equal(parseChannelTheme({ card_animation: animation }).card_animation, animation);
    }
  });
});

describe('mergeChannelTheme', () => {
  const existing: ChannelTheme = {
    ...defaultChannelTheme(),
    background_image_url: 'https://example.com/old.jpg',
    background_public_id: 'old-123',
  };

  it('keeps the stored background when the incoming theme omits it', () => {
    const incoming: ChannelTheme = { ...defaultChannelTheme(), primary_color: '#123456' };
    const merged = mergeChannelTheme(existing, incoming);
    assert.equal(merged.background_image_url, 'https://example.com/old.jpg');
    assert.equal(merged.background_public_id, 'old-123');
    assert.equal(merged.primary_color, '#123456');
  });

  it('keeps the stored background when the incoming image URL is an empty string', () => {
    const incoming: ChannelTheme = {
      ...defaultChannelTheme(),
      background_image_url: '',
      background_public_id: '',
    };
    const merged = mergeChannelTheme(existing, incoming);
    assert.equal(merged.background_image_url, 'https://example.com/old.jpg');
    assert.equal(merged.background_public_id, 'old-123');
  });

  it('replaces the background when the incoming theme has a new image', () => {
    const incoming: ChannelTheme = {
      ...defaultChannelTheme(),
      background_image_url: 'https://example.com/new.jpg',
      background_public_id: 'new-456',
    };
    const merged = mergeChannelTheme(existing, incoming);
    assert.equal(merged.background_image_url, 'https://example.com/new.jpg');
    assert.equal(merged.background_public_id, 'new-456');
  });

  it('clears the stored public id when the incoming image has none', () => {
    // The merge only guards on background_image_url, so a new image URL
    // without a public id drops the stored one. Pinned so the editor's
    // always-send-both assumption stays visible.
    const incoming: ChannelTheme = {
      ...defaultChannelTheme(),
      background_image_url: 'https://example.com/new.jpg',
    };
    const merged = mergeChannelTheme(existing, incoming);
    assert.equal(merged.background_image_url, 'https://example.com/new.jpg');
    assert.equal(merged.background_public_id, undefined);
  });

  it('takes all non-background fields from the incoming theme', () => {
    const incoming: ChannelTheme = {
      primary_color: '#111111',
      accent_color: '#222222',
      background_color: '#333333',
      button_style: 'glow',
      card_style: 'glass',
      button_animation: 'wiggle',
      card_animation: 'float',
    };
    const merged = mergeChannelTheme(existing, incoming);
    assert.equal(merged.primary_color, '#111111');
    assert.equal(merged.accent_color, '#222222');
    assert.equal(merged.background_color, '#333333');
    assert.equal(merged.button_style, 'glow');
    assert.equal(merged.card_style, 'glass');
    assert.equal(merged.button_animation, 'wiggle');
    assert.equal(merged.card_animation, 'float');
  });

  it('does not mutate either input', () => {
    const incoming: ChannelTheme = { ...defaultChannelTheme(), primary_color: '#123456' };
    mergeChannelTheme(existing, incoming);
    assert.equal(existing.background_image_url, 'https://example.com/old.jpg');
    assert.equal(incoming.background_image_url, undefined);
    assert.equal(incoming.primary_color, '#123456');
  });
});
