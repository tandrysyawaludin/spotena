'use client';

import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
import type { ChannelTheme, User } from '@/types';
import { Button } from './Button';
import ChannelThemedButton from './ChannelThemedButton';
import ChannelThemedCard from './ChannelThemedCard';
import { BUTTON_STYLES, CARD_STYLES, parseChannelTheme } from '@/lib/channel-theme';
import {
  BUTTON_ANIMATIONS,
  CARD_ANIMATIONS,
  themePageClass,
  themePageStyle,
  type ButtonAnimation,
  type ButtonStyle,
  type CardAnimation,
  type CardStyle,
} from '@/lib/channel-theme-render';
import { removeChannelBackground, updateChannelTheme, uploadChannelBackground } from '@/api/channelTheme';

type Props = {
  user: User;
  onSaved?: () => void;
};

function StyleGrid<T extends string>({
  label,
  options,
  value,
  onChange,
  nameKey,
}: {
  label: string;
  options: readonly T[];
  value: string;
  onChange: (v: T) => void;
  nameKey: (id: T) => string;
}) {
  const { t } = useTranslation();
  return (
    <div>
      <p className="text-sm font-medium text-gray-700 mb-2">{label}</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
        {options.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className={`text-left text-xs rounded-lg border px-2.5 py-2 transition-colors ${
              value === id
                ? 'border-primary-500 bg-primary-50 text-primary-800 ring-2 ring-primary-200'
                : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
            }`}
          >
            {t(nameKey(id), { defaultValue: id })}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ChannelThemeEditor({ user, onSaved }: Props) {
  const { t } = useTranslation();
  const [theme, setTheme] = useState<ChannelTheme>(() => parseChannelTheme(user.channel_theme));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  // Discard unsaved edits when the owning page reloads the profile, so the
  // editor never shows a theme the server has already replaced.
  const [loadedTheme, setLoadedTheme] = useState(user.channel_theme);
  if (loadedTheme !== user.channel_theme) {
    setLoadedTheme(user.channel_theme);
    setTheme(parseChannelTheme(user.channel_theme));
  }

  const patch = (p: Partial<ChannelTheme>) => setTheme((prev) => ({ ...prev, ...p }));

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      const { data } = await updateChannelTheme(theme);
      setTheme(parseChannelTheme(data.channel_theme));
      onSaved?.();
    } catch {
      setError(t('channelTheme.saveError'));
    } finally {
      setSaving(false);
    }
  };

  const onBackground = async (file: File) => {
    setUploading(true);
    setError('');
    try {
      const { data } = await uploadChannelBackground(file);
      setTheme(parseChannelTheme(data.channel_theme));
      onSaved?.();
    } catch (err: unknown) {
      const apiError = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(apiError || t('channelTheme.uploadError'));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const onRemoveBackground = async () => {
    setUploading(true);
    setError('');
    try {
      const { data } = await removeChannelBackground();
      setTheme(parseChannelTheme(data.channel_theme));
      onSaved?.();
    } catch (err: unknown) {
      const apiError = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(apiError || t('channelTheme.uploadError'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">{t('channelTheme.title')}</h2>
        <p className="text-sm text-gray-600 mt-1">{t('channelTheme.subtitle')}</p>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm">
              <span className="font-medium text-gray-700">{t('channelTheme.primaryColor')}</span>
              <input type="color" value={theme.primary_color} onChange={(e) => patch({ primary_color: e.target.value })} className="mt-1 h-10 w-full rounded-lg border border-gray-200" />
            </label>
            <label className="text-sm">
              <span className="font-medium text-gray-700">{t('channelTheme.accentColor')}</span>
              <input type="color" value={theme.accent_color} onChange={(e) => patch({ accent_color: e.target.value })} className="mt-1 h-10 w-full rounded-lg border border-gray-200" />
            </label>
            <label className="text-sm col-span-2">
              <span className="font-medium text-gray-700">{t('channelTheme.backgroundColor')}</span>
              <input type="color" value={theme.background_color} onChange={(e) => patch({ background_color: e.target.value })} className="mt-1 h-10 w-full rounded-lg border border-gray-200" />
            </label>
          </div>

          <StyleGrid<ButtonStyle>
            label={t('channelTheme.buttonStyle')}
            options={BUTTON_STYLES}
            value={theme.button_style}
            onChange={(button_style) => patch({ button_style })}
            nameKey={(id) => `channelTheme.buttons.${id}`}
          />

          <StyleGrid<CardStyle>
            label={t('channelTheme.cardStyle')}
            options={CARD_STYLES}
            value={theme.card_style}
            onChange={(card_style) => patch({ card_style })}
            nameKey={(id) => `channelTheme.cards.${id}`}
          />

          <StyleGrid<ButtonAnimation>
            label={t('channelTheme.buttonAnimation')}
            options={BUTTON_ANIMATIONS}
            value={theme.button_animation ?? 'none'}
            onChange={(button_animation) => patch({ button_animation })}
            nameKey={(id) => `channelTheme.animations.${id}`}
          />

          <StyleGrid<CardAnimation>
            label={t('channelTheme.cardAnimation')}
            options={CARD_ANIMATIONS}
            value={theme.card_animation ?? 'none'}
            onChange={(card_animation) => patch({ card_animation })}
            nameKey={(id) => `channelTheme.animations.${id}`}
          />

          <div>
            <p className="text-sm font-medium text-gray-700">{t('channelTheme.backgroundImage')}</p>
            {theme.background_image_url ? (
              <div className="mt-2 relative rounded-xl overflow-hidden border border-gray-200 h-24">
                <img src={theme.background_image_url} alt="" className="w-full h-full object-cover" />
              </div>
            ) : null}
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/jpg"
              className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) onBackground(f); }}
            />
            <div className="mt-2 flex flex-wrap gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                icon={uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
                loading={uploading}
                onClick={() => fileRef.current?.click()}
              >
                {t('channelTheme.uploadBackground')}
              </Button>
              {theme.background_image_url ? (
                <Button type="button" variant="secondary" size="sm" icon={<Trash2 className="w-4 h-4" />} onClick={onRemoveBackground} disabled={uploading}>
                  {t('channelTheme.removeBackground')}
                </Button>
              ) : null}
            </div>
            <p className="text-xs text-gray-500 mt-1">{t('channelTheme.backgroundHint')}</p>
          </div>

          <Button onClick={save} loading={saving}>{t('common.save')}</Button>
        </div>

        <div className={`rounded-2xl p-6 min-h-[320px] ${themePageClass(theme)}`} style={themePageStyle(theme)}>
          <ChannelThemedCard theme={theme} className="p-5">
            <div className="flex items-center gap-3">
              {user.avatar_url ? (
                <img src={user.avatar_url} alt="" className="w-14 h-14 rounded-full object-cover" />
              ) : (
                <div className="w-14 h-14 rounded-full flex items-center justify-center text-white font-bold" style={{ backgroundColor: theme.primary_color }}>
                  {user.username.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <p className="font-bold text-gray-900">@{user.username}</p>
                <p className="text-sm text-gray-600 line-clamp-2">{user.bio || t('channelTheme.previewBio')}</p>
              </div>
            </div>
            <div className="mt-4">
              <ChannelThemedButton theme={theme}>{t('channelTheme.previewButton')}</ChannelThemedButton>
            </div>
          </ChannelThemedCard>
        </div>
      </div>
    </div>
  );
}
