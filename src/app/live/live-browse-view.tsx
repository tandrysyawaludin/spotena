'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/components/auth-provider';
import { listLiveStreams, type Stream } from '@/api/live';
import {
  liveBrowseState,
  parseLiveStreams,
  type LiveLoadOutcome,
} from '@/lib/liveBrowseState';
import { Eye, Plus, Loader2, ShieldCheck, Sparkles } from 'lucide-react';

export default function LiveBrowse({
  initialStreams,
  initialLoadFailed = false,
}: {
  initialStreams: Stream[];
  initialLoadFailed?: boolean;
}) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [streams, setStreams] = useState<Stream[]>(initialStreams);
  // A failed server load is not an empty room: stay pending until the
  // first client poll settles, then say so honestly if it fails too.
  const [outcome, setOutcome] = useState<LiveLoadOutcome>(
    initialLoadFailed ? 'pending' : 'loaded',
  );
  const mounted = useRef(true);

  const load = useCallback(
    () =>
      listLiveStreams()
        .then(({ data }) => {
          const parsed = parseLiveStreams<Stream>(data);
          if (!parsed) throw new Error('malformed live streams payload');
          if (!mounted.current) return;
          setStreams(parsed);
          setOutcome('loaded');
        })
        .catch(() => {
          if (mounted.current) setOutcome('error');
        }),
    [],
  );

  useEffect(() => {
    mounted.current = true;
    load();
    const int = setInterval(load, 10_000);
    return () => {
      mounted.current = false;
      clearInterval(int);
    };
  }, [load]);

  const state = liveBrowseState({ outcome, streamCount: streams.length });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-primary-600" /> {t('live.browseTitle')}
          </h1>
          <p className="mt-1 text-sm text-gray-500 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" /> {t('live.browseSubtitle')}
          </p>
          <Link
            href="/live-chat-moderation"
            className="mt-1 inline-block text-sm font-medium text-primary-600 hover:underline"
          >
            {t('live.moderationGuide')}
          </Link>
        </div>
        {user ? (
          <Link
            href="/live/new"
            className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg shadow-sm"
          >
            <Plus className="w-4 h-4" /> {t('live.startStream')}
          </Link>
        ) : (
          <Link
            href="/login"
            className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg shadow-sm"
          >
            {t('live.loginToStart')}
          </Link>
        )}
      </div>

      {state === 'loading' ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-7 h-7 animate-spin text-primary-600" />
        </div>
      ) : state === 'load-error' ? (
        <div className="text-center py-16 bg-white border border-dashed border-gray-200 rounded-2xl">
          <p className="text-sm text-gray-500 max-w-md mx-auto">{t('live.loadError')}</p>
          <button
            type="button"
            onClick={load}
            className="mt-6 inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg shadow-sm"
          >
            {t('live.retry')}
          </button>
        </div>
      ) : state === 'empty' ? (
        <EmptyState />
      ) : (
        <>
          {outcome === 'error' && (
            <p className="mb-4 text-sm text-amber-700">{t('live.refreshFailed')}</p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {streams.map((s) => (
              <StreamCard key={s.id} s={s} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function StreamCard({ s }: { s: Stream }) {
  const { t } = useTranslation();
  const thumb = `https://i.ytimg.com/vi/${s.youtube_video_id}/hqdefault.jpg`;
  return (
    <Link
      href={`/${s.host_username}`}
      className="group block rounded-xl overflow-hidden bg-white border border-gray-200 hover:border-primary-300 hover:shadow-lg transition"
    >
      <div className="relative aspect-video bg-gray-100">
        <img src={thumb} alt={s.title} className="absolute inset-0 w-full h-full object-cover" />
        <span className="absolute top-2 left-2 inline-flex items-center gap-1 text-xs font-bold bg-red-600 text-white px-2 py-0.5 rounded">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          {t('live.liveBadge')}
        </span>
        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 text-xs text-white bg-black/70 backdrop-blur px-2 py-0.5 rounded">
          <Eye className="w-3 h-3" /> {s.viewer_count}
        </span>
      </div>
      <div className="p-3">
        <h3 className="font-semibold text-gray-900 line-clamp-2 group-hover:text-primary-700">{s.title}</h3>
        <p className="mt-1 text-xs text-gray-500">@{s.host_username}</p>
      </div>
    </Link>
  );
}

function EmptyState() {
  const { t } = useTranslation();
  return (
    <div className="text-center py-16 bg-white border border-dashed border-gray-200 rounded-2xl">
      <Sparkles className="w-10 h-10 text-primary-300 mx-auto" />
      <h3 className="mt-3 text-lg font-semibold text-gray-900">{t('live.emptyTitle')}</h3>
      <p className="mt-1 text-sm text-gray-500 max-w-md mx-auto">{t('live.emptySubtitle')}</p>
      <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link
          href="/register"
          className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg shadow-sm"
        >
          {t('live.emptyClaimPage')}
        </Link>
        <Link
          href="/demo"
          className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 text-gray-700 text-sm font-semibold px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm"
        >
          {t('home.viewDemoChannel')}
        </Link>
      </div>
    </div>
  );
}
