import type { ThemedCardProps } from '@/lib/channel-theme-render';
import { themeCardClass } from '@/lib/channel-theme-render';

export default function ChannelThemedCard({ theme, children, className = '' }: ThemedCardProps) {
  return <div className={`${themeCardClass(theme)} ${className}`.trim()}>{children}</div>;
}
