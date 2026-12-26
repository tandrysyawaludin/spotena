'use client';

import { useState, useRef, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/components/auth-provider';
import { updateProfile, uploadAvatar } from '@/api/auth';
import { Edit3, Save, Link2, Check, Camera, X, Loader2 } from 'lucide-react';
import Link from 'next/link';
import InfluencerBlockedWords from '@/components/InfluencerBlockedWords';
import ChannelThemeEditor from '@/components/ChannelThemeEditor';
import { userHasRole } from '@/lib/accountRole';
import { trackFunnelEvent } from '@/lib/analytics';
import { markChannelShared } from '@/lib/onboardingShared';
import {
  canSaveProfile,
  profileUsernameChange,
  shouldCheckProfileUsername,
} from '@/lib/profileUsernameState';
import { canonicalizeUsernameCandidate } from '@/lib/username';
import { useUsernameAvailability } from '@/components/useUsernameAvailability';
import UsernameSuggestions from '@/components/UsernameSuggestions';

export default function Profile() {
  const { t } = useTranslation();
  const { user, refreshUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    username: user?.username || '',
    bio: user?.bio || '',
    avatar_url: user?.avatar_url || '',
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const update = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  // Renaming gets the same live check as claiming (Phases 18–21): a
  // short/reserved/taken name is caught while typing, not after Save,
  // and clearing the field no longer saves silently under the old name.
  // The current name is 'unchanged' (never "taken" by oneself); an
  // untrusted check ('unknown') stays advisory — the server decides.
  const usernameCandidate = canonicalizeUsernameCandidate(form.username);
  const usernameAvailability = useUsernameAvailability(
    usernameCandidate,
    shouldCheckProfileUsername({
      editing,
      currentUsername: user?.username ?? '',
      candidate: form.username,
    }),
  );
  const usernameChange = profileUsernameChange({
    currentUsername: user?.username ?? '',
    candidate: form.username,
    availability: usernameAvailability,
  });
  const saveAllowed = canSaveProfile({ change: usernameChange, saving, uploading });

  // window.location.origin is a browser-only value: read it through
  // useSyncExternalStore so the server render ('') and hydration agree, and
  // the client re-renders with the real origin right after hydration.
  // (Setting it from an effect is the set-state-in-effect the linter flags.)
  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => '',
  );
  const profileUrl = user ? `${origin}/${user.username}` : '';

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(profileUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      markChannelShared(user?.username);
      trackFunnelEvent('channel_shared', { method: 'copy_link' });
    } catch {
      const input = document.createElement('input');
      input.value = profileUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      markChannelShared(user?.username);
      trackFunnelEvent('channel_shared', { method: 'copy_link' });
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError(t('profile.invalidImage'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError(t('profile.fileTooLarge'));
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setAvatarPreview(previewUrl);
    setError('');
    setUploading(true);

    try {
      const res = await uploadAvatar(file);
      update('avatar_url', res.data.user.avatar_url);
      await refreshUser();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg || t('common.error'));
      setAvatarPreview(null);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveAvatar = async () => {
    setAvatarPreview(null);
    update('avatar_url', '');
  };

  const handleSave = async () => {
    if (!saveAllowed) return;
    setSaving(true);
    setError('');
    try {
      await updateProfile({
        username: form.username,
        bio: form.bio,
        avatar_url: form.avatar_url,
      });
      await refreshUser();
      setEditing(false);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg || t('common.error'));
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center shrink-0 overflow-hidden">
              {user.avatar_url ? (
                <img src={user.avatar_url} alt="" className="w-16 h-16 rounded-2xl object-cover" />
              ) : (
                <span className="text-white font-bold text-2xl">{user.username.charAt(0).toUpperCase()}</span>
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{user.username}</h1>
              <p className="text-gray-500 text-sm">{user.email}</p>
              {user.bio && !editing && <p className="text-gray-600 text-sm mt-1">{user.bio}</p>}
            </div>
          </div>
          {!editing && (
            <button
              type="button"
              onClick={() => {
                setForm({
                  username: user.username,
                  bio: user.bio || '',
                  avatar_url: user.avatar_url || '',
                });
                setEditing(true);
              }}
              className="flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 p-2.5 sm:px-4 sm:py-2 rounded-xl text-sm font-medium text-gray-700 transition-colors shrink-0"
            >
              <Edit3 className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{t('profile.editProfile')}</span>
            </button>
          )}
        </div>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2 bg-gray-50 rounded-lg px-3 py-3 border border-gray-200">
          <div className="flex items-center gap-2 min-w-0 sm:flex-1">
            <Link2 className="w-4 h-4 text-gray-400 shrink-0" />
            <span className="text-sm text-gray-600 truncate">{profileUrl}</span>
          </div>
          <button
            type="button"
            onClick={handleCopyLink}
            className={`flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-lg text-xs font-medium transition-colors ${
              copied ? 'bg-green-100 text-green-700' : 'bg-primary-50 text-primary-700 hover:bg-primary-100'
            }`}
          >
            {copied ? <Check className="w-4 h-4 sm:w-3.5 sm:h-3.5" /> : <Link2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />}
            {copied ? t('profile.linkCopied') : t('profile.shareLink')}
          </button>
        </div>
      </div>

      {editing && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mt-6 space-y-4">
          {error && <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg">{error}</div>}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{t('profile.profilePicture')}</label>
            <div className="flex items-center gap-4">
              <div className="relative group">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center shrink-0 overflow-hidden">
                  {(avatarPreview || form.avatar_url) ? (
                    <img src={avatarPreview || form.avatar_url} alt="" className="w-20 h-20 rounded-2xl object-cover" />
                  ) : (
                    <span className="text-white font-bold text-2xl">{user.username.charAt(0).toUpperCase()}</span>
                  )}
                  {uploading && (
                    <div className="absolute inset-0 bg-black/40 rounded-2xl flex items-center justify-center">
                      <Loader2 className="w-6 h-6 text-white animate-spin" />
                    </div>
                  )}
                </div>
                {(form.avatar_url || avatarPreview) && !uploading && (
                  <button type="button" onClick={handleRemoveAvatar}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors">
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
              <div className="flex-1">
                <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileSelect} className="hidden" />
                <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploading}
                  className="flex items-center gap-2 px-4 py-2.5 bg-primary-50 text-primary-700 hover:bg-primary-100 rounded-xl text-sm font-medium transition-colors disabled:opacity-50">
                  <Camera className="w-4 h-4" />
                  {uploading ? t('common.loading') : t('profile.uploadPhoto')}
                </button>
                <p className="text-xs text-gray-400 mt-1.5">JPEG, PNG, WebP. {t('profile.maxSize')}</p>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.username')}</label>
            <input type="text" value={form.username} onChange={(e) => update('username', e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
              aria-invalid={usernameChange === 'invalid' || usernameChange === 'reserved' || usernameChange === 'taken'}
              aria-describedby="profile-username-status" autoCapitalize="none" autoCorrect="off" spellCheck={false}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
            <p id="profile-username-status" aria-live="polite" className={`mt-1 text-xs ${usernameChange === 'invalid' || usernameChange === 'reserved' || usernameChange === 'taken' ? 'text-red-600' : 'text-gray-500'}`}>
              {usernameChange === 'invalid'
                ? t('profile.usernameInvalid')
                : usernameChange === 'reserved'
                  ? t('profile.usernameReserved')
                  : usernameChange === 'taken'
                    ? t('profile.usernameTaken')
                    : usernameChange === 'available'
                      ? t('profile.usernameAvailable')
                      : usernameChange === 'checking'
                        ? t('profile.usernameChecking')
                        : ''}
            </p>
            {usernameChange === 'taken' && (
              <UsernameSuggestions
                candidate={usernameCandidate}
                label={t('profile.usernameSuggestions')}
                variant="light"
                onPick={(username) => update('username', username)}
              />
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.bio')}</label>
            <textarea value={form.bio} onChange={(e) => update('bio', e.target.value)} rows={3}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none" />
          </div>

          <div className="flex gap-3">
            <button onClick={handleSave} disabled={!saveAllowed}
              className="flex items-center gap-2 bg-primary-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-primary-700 disabled:opacity-50 transition-colors">
              <Save className="w-4 h-4" /> {saving ? t('common.loading') : t('common.save')}
            </button>
            <button onClick={() => setEditing(false)}
              className="px-6 py-2.5 bg-gray-100 text-gray-600 font-medium rounded-xl hover:bg-gray-200 transition-colors">
              {t('common.cancel')}
            </button>
          </div>
        </div>
      )}
      <div className="mt-8 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">{t('profile.rateCardsTitle')}</h2>
        <p className="mt-2 text-sm text-gray-600">{t('profile.rateCardsBody')}</p>
        <Link href="/rate-cards" className="inline-block mt-4 text-sm font-semibold text-primary-600 hover:text-primary-700">
          {t('profile.rateCardsLink')}
        </Link>
      </div>
      {userHasRole(user, 'influencer') && (
        <div className="mt-8 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <ChannelThemeEditor user={user} onSaved={refreshUser} />
        </div>
      )}
      {userHasRole(user, 'influencer') && <InfluencerBlockedWords />}
    </div>
  );
}
