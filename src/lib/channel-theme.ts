import type { ChannelTheme } from '@/types';

/**
 * Channel theme parsing and validation, ported from
 * internal/domain/channel_theme.go.
 *
 * Shared by the API (which validates on save) and the channel page (which
 * renders stored values that may predate a style being renamed), so the alias
 * tables have to live somewhere both can import.
 */

const BUTTON_STYLE_ALIASES: Record<string, string> = {
  pill: 'solid',
  rounded: 'soft-3d',
  square: 'outline',
};

const CARD_STYLE_ALIASES: Record<string, string> = {
  soft: 'flat',
};

export const BUTTON_STYLES = [
  'solid', 'gradient', 'outline', 'ghost', 'glow', 'neon', 'soft-3d', 'hard-3d',
  'glass-btn', 'shimmer', 'underline', 'pill-ring', 'retro', 'minimal', 'inset',
] as const;

export const CARD_STYLES = [
  'flat', 'elevated', 'outline', 'glass', 'gradient-ring', 'neumorphic',
  'brutalist', 'floating', 'inset', 'mesh',
] as const;

export const ANIMATIONS = [
  'none', 'pulse', 'bounce', 'wiggle', 'glow-pulse', 'lift', 'fade-in',
  'flip-in', 'slide-up', 'zoom-in', 'float',
] as const;

export function defaultChannelTheme(): ChannelTheme {
  return {
    primary_color: '#7c3aed',
    accent_color: '#a78bfa',
    background_color: '#faf5ff',
    button_style: 'solid',
    card_style: 'flat',
    button_animation: 'none',
    card_animation: 'fade-in',
  };
}

/**
 * Coerces stored or submitted JSON into a complete, valid theme. Unknown or
 * retired style names fall back to the default rather than erroring, so a
 * theme saved before a style was removed still renders.
 */
export function parseChannelTheme(raw: unknown): ChannelTheme {
  const def = defaultChannelTheme();
  if (!raw || typeof raw !== 'object') return def;

  const input = raw as Partial<ChannelTheme>;
  const theme: ChannelTheme = { ...def, ...input };

  theme.primary_color = input.primary_color || def.primary_color;
  theme.accent_color = input.accent_color || def.accent_color;
  theme.background_color = input.background_color || def.background_color;

  let buttonStyle = input.button_style ?? '';
  buttonStyle = BUTTON_STYLE_ALIASES[buttonStyle] ?? buttonStyle;
  theme.button_style = (BUTTON_STYLES as readonly string[]).includes(buttonStyle)
    ? buttonStyle
    : def.button_style;

  let cardStyle = input.card_style ?? '';
  cardStyle = CARD_STYLE_ALIASES[cardStyle] ?? cardStyle;
  theme.card_style = (CARD_STYLES as readonly string[]).includes(cardStyle)
    ? cardStyle
    : def.card_style;

  const buttonAnimation = input.button_animation ?? '';
  theme.button_animation = (ANIMATIONS as readonly string[]).includes(buttonAnimation)
    ? buttonAnimation
    : 'none';

  const cardAnimation = input.card_animation ?? '';
  theme.card_animation = (ANIMATIONS as readonly string[]).includes(cardAnimation)
    ? cardAnimation
    : def.card_animation;

  return theme;
}

/**
 * Keeps the stored background when the client omits it.
 *
 * The theme editor posts the whole theme on every save but does not carry the
 * uploaded image fields, so without this a colour tweak would silently clear
 * the user's background. Clearing is done through DELETE /profile/background.
 */
export function mergeChannelTheme(existing: ChannelTheme, incoming: ChannelTheme): ChannelTheme {
  const out = { ...incoming };
  if (!out.background_image_url) {
    out.background_image_url = existing.background_image_url;
    out.background_public_id = existing.background_public_id;
  }
  return out;
}
