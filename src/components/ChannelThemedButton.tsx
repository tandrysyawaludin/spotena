'use client';

import type { ThemedButtonProps } from '@/lib/channel-theme-render';
import { themeButtonClass } from '@/lib/channel-theme-render';

export default function ChannelThemedButton({
  theme,
  children,
  className = '',
  onClick,
  type = 'button',
}: ThemedButtonProps) {
  return (
    <button type={type} onClick={onClick} className={`${themeButtonClass(theme)} ${className}`.trim()}>
      {children}
    </button>
  );
}
