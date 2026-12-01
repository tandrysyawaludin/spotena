import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import type { CSSProperties } from 'react';

import {
  BUTTON_STYLES,
  CARD_STYLES,
  defaultChannelTheme,
} from './channel-theme';
import {
  BUTTON_ANIMATIONS,
  CARD_ANIMATIONS,
  themeButtonClass,
  themeCardClass,
  themeCssVars,
  themePageClass,
  themePageStyle,
} from './channel-theme-render';
import type { ChannelTheme } from '@/types';

/**
 * Eighth test target in the repo (see docs/ROADMAP.md, Phase 11): the
 * channel theme rendering half in ./channel-theme-render — every channel
 * page's class names and inline styles. `themePageClass` /
 * `themePageStyle` run on every channel render (channel-view.tsx and the
 * demo view), `themeButtonClass` / `themeCardClass` on every themed button
 * and card. The companion parser (./channel-theme) was covered on Day 23;
 * this file covers what the parsed theme turns into.
 *
 * Behaviour pinned here, verified against the source on 2026-12-01:
 * - The CSS custom properties are the theme colours verbatim — no hex
 *   validation or normalisation, matching the parser's pass-through.
 * - `themePageStyle` always sets backgroundSize/Position/Repeat, even
 *   with no background image; `backgroundImage` is only present when a
 *   URL exists, and is quoted: url("...").
 * - Animation classes are appended only when the animation is set and
 *   not 'none'. The default theme's card animation is 'fade-in', so a
 *   default-themed card DOES carry an animation class while a
 *   default-themed button does not.
 * - Every style/animation the lists offer has a matching rule in
 *   src/app/channel-theme.css — the CSS-coverage tests below read that
 *   file, so renaming a class in CSS without updating the lists (or
 *   vice versa) fails here instead of silently rendering unstyled.
 */

const channelThemeCss = readFileSync(
  new URL('../app/channel-theme.css', import.meta.url),
  'utf8',
);

function themed(overrides: Partial<ChannelTheme> = {}): ChannelTheme {
  return { ...defaultChannelTheme(), ...overrides };
}

/** CSSProperties has no string index signature; read a custom property via a record cast. */
function cssVar(style: CSSProperties, name: string): string | number | undefined {
  return (style as Record<string, string | number | undefined>)[name];
}

describe('themeCssVars', () => {
  it('maps the three colours to the --channel-* custom properties', () => {
    assert.deepEqual(themeCssVars(themed()), {
      '--channel-primary': '#7c3aed',
      '--channel-accent': '#a78bfa',
      '--channel-bg': '#faf5ff',
    });
  });

  it('returns exactly those three keys', () => {
    assert.deepEqual(Object.keys(themeCssVars(themed())).sort(), [
      '--channel-accent',
      '--channel-bg',
      '--channel-primary',
    ]);
  });

  it('passes colours through as-is with no validation', () => {
    const vars = themeCssVars(
      themed({
        primary_color: 'red',
        accent_color: '',
        background_color: 'not-a-colour',
      }),
    );
    assert.equal(cssVar(vars, '--channel-primary'), 'red');
    assert.equal(cssVar(vars, '--channel-accent'), '');
    assert.equal(cssVar(vars, '--channel-bg'), 'not-a-colour');
  });
});

describe('themePageClass', () => {
  it('is just ch-page-bg with no background image', () => {
    assert.equal(themePageClass(themed()), 'ch-page-bg');
  });

  it('adds ch-page-bg--image when a background image URL is set', () => {
    assert.equal(
      themePageClass(themed({ background_image_url: 'https://example.com/bg.jpg' })),
      'ch-page-bg ch-page-bg--image',
    );
  });

  it('treats an empty-string image URL as no image', () => {
    assert.equal(themePageClass(themed({ background_image_url: '' })), 'ch-page-bg');
  });
});

describe('themePageStyle', () => {
  it('includes the CSS vars plus background colour and cover positioning', () => {
    const style = themePageStyle(themed());
    assert.equal(cssVar(style, '--channel-primary'), '#7c3aed');
    assert.equal(cssVar(style, '--channel-accent'), '#a78bfa');
    assert.equal(cssVar(style, '--channel-bg'), '#faf5ff');
    assert.equal(style.backgroundColor, '#faf5ff');
    assert.equal(style.backgroundSize, 'cover');
    assert.equal(style.backgroundPosition, 'center');
    assert.equal(style.backgroundRepeat, 'no-repeat');
  });

  it('has no backgroundImage key when there is no background image', () => {
    assert.equal('backgroundImage' in themePageStyle(themed()), false);
  });

  it('sets a quoted url() backgroundImage when a URL is present', () => {
    const style = themePageStyle(
      themed({ background_image_url: 'https://example.com/bg.jpg' }),
    );
    assert.equal(style.backgroundImage, 'url("https://example.com/bg.jpg")');
  });

  it('does not mutate the input theme', () => {
    const theme = themed({ background_image_url: 'https://example.com/bg.jpg' });
    const before = { ...theme };
    themePageStyle(theme);
    assert.deepEqual(theme, before);
  });
});

describe('themeButtonClass', () => {
  it('is ch-btn plus the style class, with no animation class by default', () => {
    assert.equal(themeButtonClass(themed()), 'ch-btn ch-btn--solid');
  });

  it('emits ch-btn--<style> for every button style', () => {
    for (const style of BUTTON_STYLES) {
      assert.equal(
        themeButtonClass(themed({ button_style: style })),
        `ch-btn ch-btn--${style}`,
      );
    }
  });

  it('appends the animation class when a button animation is set', () => {
    assert.equal(
      themeButtonClass(themed({ button_animation: 'pulse' })),
      'ch-btn ch-btn--solid ch-btn-anim--pulse',
    );
  });

  it('appends ch-btn-anim--<animation> for every non-none button animation', () => {
    for (const animation of BUTTON_ANIMATIONS) {
      if (animation === 'none') continue;
      assert.equal(
        themeButtonClass(themed({ button_animation: animation })),
        `ch-btn ch-btn--solid ch-btn-anim--${animation}`,
      );
    }
  });

  it('adds no animation class for animation "none" or undefined', () => {
    assert.equal(
      themeButtonClass(themed({ button_animation: 'none' })),
      'ch-btn ch-btn--solid',
    );
    const { button_animation: _dropped, ...noAnimation } = themed();
    void _dropped;
    assert.equal(themeButtonClass(noAnimation), 'ch-btn ch-btn--solid');
  });
});

describe('themeCardClass', () => {
  it('carries the default fade-in animation class', () => {
    assert.equal(themeCardClass(themed()), 'ch-card ch-card--flat ch-card-anim--fade-in');
  });

  it('emits ch-card--<style> for every card style', () => {
    for (const style of CARD_STYLES) {
      assert.equal(
        themeCardClass(themed({ card_style: style })),
        `ch-card ch-card--${style} ch-card-anim--fade-in`,
      );
    }
  });

  it('appends ch-card-anim--<animation> for every non-none card animation', () => {
    for (const animation of CARD_ANIMATIONS) {
      if (animation === 'none') continue;
      assert.equal(
        themeCardClass(themed({ card_animation: animation })),
        `ch-card ch-card--flat ch-card-anim--${animation}`,
      );
    }
  });

  it('adds no animation class for animation "none" or undefined', () => {
    assert.equal(
      themeCardClass(themed({ card_animation: 'none' })),
      'ch-card ch-card--flat',
    );
    const { card_animation: _dropped, ...noAnimation } = themed();
    void _dropped;
    assert.equal(themeCardClass(noAnimation), 'ch-card ch-card--flat');
  });
});

describe('CSS coverage in channel-theme.css', () => {
  it('defines a .ch-btn--<style> rule for every button style', () => {
    for (const style of BUTTON_STYLES) {
      assert.ok(
        channelThemeCss.includes(`.ch-btn--${style}`),
        `missing .ch-btn--${style} in channel-theme.css`,
      );
    }
  });

  it('defines a .ch-card--<style> rule for every card style', () => {
    for (const style of CARD_STYLES) {
      assert.ok(
        channelThemeCss.includes(`.ch-card--${style}`),
        `missing .ch-card--${style} in channel-theme.css`,
      );
    }
  });

  it('defines a .ch-btn-anim--<animation> rule for every non-none button animation', () => {
    for (const animation of BUTTON_ANIMATIONS) {
      if (animation === 'none') continue;
      assert.ok(
        channelThemeCss.includes(`.ch-btn-anim--${animation}`),
        `missing .ch-btn-anim--${animation} in channel-theme.css`,
      );
    }
  });

  it('defines a .ch-card-anim--<animation> rule for every non-none card animation', () => {
    for (const animation of CARD_ANIMATIONS) {
      if (animation === 'none') continue;
      assert.ok(
        channelThemeCss.includes(`.ch-card-anim--${animation}`),
        `missing .ch-card-anim--${animation} in channel-theme.css`,
      );
    }
  });

  it('defines the .ch-page-bg--image rule used with a background image', () => {
    assert.ok(channelThemeCss.includes('.ch-page-bg--image'));
  });
});
