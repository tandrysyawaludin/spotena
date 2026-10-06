import type { CSSProperties, ReactNode } from 'react';

import type { BUTTON_STYLES, CARD_STYLES } from '@/lib/channel-theme';
import type { ChannelTheme } from '@/types';

/**
 * The rendering half of the SPA's channelTheme module. Validation and the
 * canonical style lists live in @/lib/channel-theme, which the API route
 * handlers also import; this file is browser-only and pairs the stored theme
 * with the class names declared in src/app/channel-theme.css.
 */

/**
 * Split per target because a button and a card do not accept the same set —
 * the theme editor renders one picker for each.
 */
export const BUTTON_ANIMATIONS = ['none', 'pulse', 'bounce', 'wiggle', 'glow-pulse', 'lift'] as const;
export const CARD_ANIMATIONS = ['none', 'fade-in', 'flip-in', 'slide-up', 'zoom-in', 'float', 'pulse'] as const;

export type ButtonStyle = (typeof BUTTON_STYLES)[number];
export type CardStyle = (typeof CARD_STYLES)[number];
export type ButtonAnimation = (typeof BUTTON_ANIMATIONS)[number];
export type CardAnimation = (typeof CARD_ANIMATIONS)[number];

export function themeCssVars(theme: ChannelTheme): CSSProperties {
  return {
    ['--channel-primary' as string]: theme.primary_color,
    ['--channel-accent' as string]: theme.accent_color,
    ['--channel-bg' as string]: theme.background_color,
  };
}

export function themePageClass(theme: ChannelTheme): string {
  return theme.background_image_url ? 'ch-page-bg ch-page-bg--image' : 'ch-page-bg';
}

export function themePageStyle(theme: ChannelTheme): CSSProperties {
  const style: CSSProperties = {
    ...themeCssVars(theme),
    backgroundColor: theme.background_color,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
  };
  if (theme.background_image_url) {
    style.backgroundImage = `url("${theme.background_image_url}")`;
  }
  return style;
}

export function themeButtonClass(theme: ChannelTheme): string {
  const parts = ['ch-btn', `ch-btn--${theme.button_style}`];
  if (theme.button_animation && theme.button_animation !== 'none') {
    parts.push(`ch-btn-anim--${theme.button_animation}`);
  }
  return parts.join(' ');
}

export function themeCardClass(theme: ChannelTheme): string {
  const parts = ['ch-card', `ch-card--${theme.card_style}`];
  if (theme.card_animation && theme.card_animation !== 'none') {
    parts.push(`ch-card-anim--${theme.card_animation}`);
  }
  return parts.join(' ');
}

export type ThemedButtonProps = {
  theme: ChannelTheme;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
};

export type ThemedCardProps = {
  theme: ChannelTheme;
  children: ReactNode;
  className?: string;
};
