'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Eye, Loader2, Sparkles, UserCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getUserByUsername } from '@/api/users';
import { getLiveStreamByUsername } from '@/api/live';
import type { Stream } from '@/api/live';
import type { PublicUser } from '@/types';
import { useAuth } from '@/components/auth-provider';
import { userHasRole } from '@/lib/accountRole';
import { parseChannelTheme } from '@/lib/channel-theme';
import { parseChannelProfile, parseChannelStream } from '@/lib/channelRefreshState';
import { themeButtonClass, themePageClass, themePageStyle } from '@/lib/channel-theme-render';
import ChannelThemedCard from '@/components/ChannelThemedCard';
import ChannelThemedButton from '@/components/ChannelThemedButton';
import OnboardingChecklist from '@/components/OnboardingChecklist';
import ShareKit from '@/components/ShareKit';
import RateCardRequestModal from '@/components/RateCardRequestModal';
import ChannelLiveView from '@/components/channel/ChannelLiveView';

export default function ChannelView({
  username,
  initialProfile,
  initialStream,
  initialWeeklyViews,
}: {
  username: string;
  initialProfile: PublicUser;
  initialStream: Stream | null;
  /** Trailing-7-day view count for the owner; null when unknown or not the owner. */
  initialWeeklyViews: number | null;
}) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [profile, setProfile] = useState<PublicUser | null>(initialProfile);
  const [stream, setStream] = useState<Stream | null>(initialStream);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [refreshFailed, setRefreshFailed] = useState(false);
  const [refreshNonce, setRefreshNonce] = useState(0);
  // The server already rendered this channel's profile, so mounting never
  // shows the spinner — the refresh below runs silently. Only navigating to
  // a different username needs the loading state, adjusted during render
  // (the sanctioned "adjust state when a prop changes" pattern).
  const [prevUsername, setPrevUsername] = useState(username);
  if (prevUsername !== username) {
    setPrevUsername(username);
    setLoading(true);
  }

  useEffect(() => {
    let cancelled = false;
    // Profile and live status refresh independently: one failing half
    // must not discard the good half, and a malformed payload keeps the
    // server-rendered value instead of claiming the profile is gone or
    // the stream ended. Failures surface as a retryable notice.
    const profileLoad = getUserByUsername(username)
      .then(({ data }) => {
        const parsed = parseChannelProfile<PublicUser>(data);
        if (!parsed) throw new Error('malformed profile payload');
        if (!cancelled) setProfile(parsed);
        return true;
      })
      .catch(() => false);
    const streamLoad = getLiveStreamByUsername(username)
      .then(({ data }) => {
        const parsed = parseChannelStream<Stream>(data);
        if (!parsed.ok) throw new Error('malformed stream payload');
        if (!cancelled) setStream(parsed.stream);
        return true;
      })
      .catch(() => false);
    Promise.all([profileLoad, streamLoad]).then(([profileOk, streamOk]) => {
      if (cancelled) return;
      setRefreshFailed(!profileOk || !streamOk);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [username, refreshNonce]);

  // Record one page view per real browser visit. The server counts it
  // (POST /api/v1/channel-views) so RSC prefetches and bots that never run
  // this effect don't inflate the number; the ref guard keeps client-side
  // navigation to another channel from double-counting this one. A failed
  // count is silent — it must never surface to the visitor.
  const recordedFor = useRef<string | null>(null);
  useEffect(() => {
    if (recordedFor.current === username) return;
    recordedFor.current = username;
    fetch('/api/v1/channel-views', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username }),
      keepalive: true,
    }).catch(() => {});
  }, [username]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }
  if (!profile) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-gray-900">{t('channel.notFoundTitle')}</h1>
        <p className="mt-2 text-gray-600">{t('channel.notFoundBody')}</p>
        <Link href="/" className="inline-block mt-6 text-primary-600 font-medium hover:text-primary-700">
          {t('channel.backHome')}
        </Link>
      </div>
    );
  }

  if (stream) {
    return <ChannelLiveView stream={stream} onEnded={() => setStream(null)} />;
  }

  const isOwnProfile = user?.id === profile.id;
  const canRequest = userHasRole(user, 'brand') && !isOwnProfile;
  const theme = parseChannelTheme(profile.channel_theme);

  return (
    <div className={`min-h-[70vh] rounded-3xl overflow-hidden ${themePageClass(theme)}`} style={themePageStyle(theme)}>
      <div className="max-w-3xl mx-auto px-4 py-10">
        {isOwnProfile && (
          <OnboardingChecklist
            username={profile.username}
            hasAvatar={Boolean(profile.avatar_url)}
            hasBio={Boolean(profile.bio)}
          />
        )}
        {isOwnProfile && <ShareKit username={profile.username} />}
        {isOwnProfile && initialWeeklyViews !== null && (
          <div className="mb-4 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm text-gray-700 shadow-sm">
            <Eye className="h-4 w-4 shrink-0 text-primary-600" />
            <span>{t('channel.pageViewsThisWeek', { count: initialWeeklyViews })}</span>
          </div>
        )}
        {refreshFailed && (
          <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <span>{t('channel.refreshFailed')}</span>
            <button
              type="button"
              onClick={() => setRefreshNonce((n) => n + 1)}
              className="font-semibold underline hover:opacity-80"
            >
              {t('channel.retry')}
            </button>
          </div>
        )}
        <ChannelThemedCard theme={theme} className="p-8">
          <div className="flex flex-col sm:flex-row gap-6 items-start">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt="" className="w-24 h-24 rounded-full object-cover" />
            ) : (
              <div className="w-24 h-24 rounded-full flex items-center justify-center" style={{ backgroundColor: `${theme.primary_color}22` }}>
                <UserCircle className="w-12 h-12" style={{ color: theme.primary_color }} />
              </div>
            )}
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">@{profile.username}</h1>
              {profile.bio && <p className="mt-2 text-gray-600 whitespace-pre-wrap">{profile.bio}</p>}
              {isOwnProfile && (
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link href="/profile" className="text-sm font-medium hover:opacity-80" style={{ color: theme.primary_color }}>
                    {t('channel.editProfile')}
                  </Link>
                  {userHasRole(user, 'influencer') && (
                    <Link href="/live/new" className="text-sm font-medium hover:opacity-80" style={{ color: theme.primary_color }}>
                      {t('channel.goLive')}
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>

          {!isOwnProfile && (
            <div className="mt-8 pt-8 border-t border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900">{t('channel.collaborateTitle')}</h2>
              <p className="mt-2 text-sm text-gray-600">
                {t('channel.collaborateBody')}
              </p>
              {canRequest ? (
                <div className="mt-4">
                  <ChannelThemedButton theme={theme} onClick={() => setModalOpen(true)}>
                    {t('channel.requestRateCard')}
                  </ChannelThemedButton>
                </div>
              ) : user ? (
                <p className="mt-4 text-sm text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-4 py-3">
                  {t('channel.signInBrand')}
                </p>
              ) : (
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link
                    href={`/register?role=brand&next=/${profile.username}`}
                    className={themeButtonClass(theme)}
                  >
                    {t('channel.registerBrand')}
                  </Link>
                  <Link
                    href={`/login?role=brand&next=/${profile.username}`}
                    className="inline-flex items-center px-5 py-2.5 rounded-lg border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50"
                  >
                    {t('channel.brandLogIn')}
                  </Link>
                </div>
              )}
            </div>
          )}
        </ChannelThemedCard>

        {!isOwnProfile && (
          <div className="mt-6 rounded-3xl bg-gradient-to-r from-primary-600 to-primary-800 text-white p-6 sm:p-8 text-center shadow-sm">
            <Sparkles className="w-6 h-6 mx-auto opacity-80" />
            <h2 className="mt-2 text-xl font-bold">{t('channelVisitor.title')}</h2>
            <p className="mt-2 text-sm text-primary-100 max-w-md mx-auto leading-relaxed">
              {t('channelVisitor.subtitle')}
            </p>
            <Link
              href="/register?role=influencer"
              className="inline-block mt-5 bg-white text-primary-700 font-semibold px-5 py-2.5 rounded-xl hover:bg-primary-50 transition-colors"
            >
              {t('channelVisitor.button')}
            </Link>
          </div>
        )}

        <RateCardRequestModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          influencer={profile}
        />
      </div>
    </div>
  );
}
