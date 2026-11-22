'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, Loader2, Sparkles, UserCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getUserByUsername } from '@/api/users';
import { getLiveStreamByUsername } from '@/api/live';
import type { Stream } from '@/api/live';
import type { PublicUser } from '@/types';
import { useAuth } from '@/components/auth-provider';
import { userHasRole } from '@/lib/accountRole';
import { parseChannelTheme } from '@/lib/channel-theme';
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
  const router = useRouter();
  const { t } = useTranslation();
  const { user } = useAuth();
  const [profile, setProfile] = useState<PublicUser | null>(initialProfile);
  const [stream, setStream] = useState<Stream | null>(initialStream);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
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
    Promise.all([
      getUserByUsername(username).then(({ data }) => data.user),
      getLiveStreamByUsername(username).then(({ data }) => data.stream),
    ])
      .then(([u, s]) => {
        if (cancelled) return;
        setProfile(u);
        setStream(s);
      })
      .catch(() => {
        // Keep the server-rendered profile if a refresh fails. Bouncing to
        // home would hide a page search engines already indexed.
        if (!cancelled && !initialProfile) router.replace('/');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [username, router, initialProfile]);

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
        <h1 className="text-2xl font-bold text-gray-900">Profile not found</h1>
        <p className="mt-2 text-gray-600">This influencer page does not exist.</p>
        <Link href="/" className="inline-block mt-6 text-primary-600 font-medium hover:text-primary-700">
          Back to home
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
                    Edit profile
                  </Link>
                  {userHasRole(user, 'influencer') && (
                    <Link href="/live/new" className="text-sm font-medium hover:opacity-80" style={{ color: theme.primary_color }}>
                      Go live
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>

          {!isOwnProfile && (
            <div className="mt-8 pt-8 border-t border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900">Collaborate privately</h2>
              <p className="mt-2 text-sm text-gray-600">
                Request this influencer&apos;s rate card. Pricing is shared only after they approve your request.
              </p>
              {canRequest ? (
                <div className="mt-4">
                  <ChannelThemedButton theme={theme} onClick={() => setModalOpen(true)}>
                    Request Rate Card
                  </ChannelThemedButton>
                </div>
              ) : user ? (
                <p className="mt-4 text-sm text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-4 py-3">
                  Sign in with a verified brand account to request rate cards.
                </p>
              ) : (
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link
                    href={`/register?role=brand&next=/${profile.username}`}
                    className={themeButtonClass(theme)}
                  >
                    Register as Brand
                  </Link>
                  <Link
                    href={`/login?role=brand&next=/${profile.username}`}
                    className="inline-flex items-center px-5 py-2.5 rounded-lg border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50"
                  >
                    Brand Log In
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
