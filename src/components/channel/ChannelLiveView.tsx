'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/components/auth-provider';
import { useLiveChat } from '@/hooks/use-live-chat';
import {
  endLiveStream,
  getBlockPatterns,
  updateBlockPatterns,
  contributeBlockPattern,
  getAllowPolicy,
  updateAllowPolicy,
} from '@/api/live';
import type { AllowPolicy, BlockPattern, ChatMessage, Stream } from '@/types';
import {
  Send,
  Eye,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Loader2,
  Filter,
  Shield,
  X as XIcon,
  Plus as PlusIcon,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export default function ChannelLiveView({
  stream,
  onEnded,
}: {
  stream: Stream;
  onEnded: () => void;
}) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const { messages, viewerCount, sendMessage, connected, loading, sending } = useLiveChat(stream.id);

  const [chatError, setChatError] = useState<string | null>(null);
  // Positive transient notice (e.g. "phrase added — host now blocks it").
  // Kept separate from chatError so styling stays distinct.
  const [chatNotice, setChatNotice] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [endingStream, setEndingStream] = useState(false);
  // id of the chat row currently showing the inline "Block this phrase"
  // form. Null = no row expanded. Single-open keeps the chat compact.
  const [contributingFor, setContributingFor] = useState<string | null>(null);

  const chatScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = chatScrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  // Known rejection codes get a translated message; anything else falls back
  // to the server's English string so new codes still say something useful.
  const localizeChatError = (code: string | undefined, fallback: string | undefined): string => {
    const map: Record<string, [string, string]> = {
      host_disallowed_alphabet: [
        'live.errors.disallowAlphabet',
        'The host has disabled letters in chat.',
      ],
      host_disallowed_numeric: [
        'live.errors.disallowNumeric',
        'The host has disabled numbers in chat.',
      ],
      host_disallowed_symbol: [
        'live.errors.disallowSymbol',
        'The host has disabled symbols in chat.',
      ],
      host_disallowed_emoji: [
        'live.errors.disallowEmoji',
        'The host has disabled emoji in chat.',
      ],
      auth_required: ['live.signInToChat', 'Sign in to chat'],
    };
    const entry = code ? map[code] : undefined;
    if (!entry) return fallback || t('common.error');
    return t(entry[0], { defaultValue: entry[1] });
  };

  const showChatError = (message: string) => {
    setChatError(message);
    setTimeout(() => setChatError(null), 4000);
  };

  const handleSend = async () => {
    const text = draft.trim();
    if (!text) return;
    if (!user) {
      showChatError(t('live.signInToChat'));
      return;
    }
    const result = await sendMessage(text);
    if (result.ok) {
      setDraft('');
      return;
    }
    showChatError(localizeChatError(result.code, result.message));
  };

  const handleEndStream = async () => {
    if (!user || stream.host_id !== user.id) return;
    if (!confirm(t('live.endConfirm'))) return;
    setEndingStream(true);
    try {
      await endLiveStream(stream.id);
      onEnded();
      router.push('/live');
    } finally {
      setEndingStream(false);
    }
  };

  // Authenticated viewer flow: take a phrase a fan typed (after looking at
  // the offending message), POST to the host's block list, and surface the
  // outcome as a chat-area toast. The pattern takes effect immediately on
  // the server, so there is no local state to sync.
  const submitContribution = async (
    rawPhrase: string,
  ): Promise<{ ok: boolean; messageKey?: string; messageDefault?: string }> => {
    const phrase = rawPhrase.trim();
    if (!phrase) {
      return {
        ok: false,
        messageKey: 'moderation.viewer.errors.empty',
        messageDefault: 'Type a phrase first.',
      };
    }
    try {
      await contributeBlockPattern(stream.id, phrase);
      setChatNotice(
        t('moderation.viewer.success', {
          defaultValue: 'Phrase added — the host now blocks it.',
        }),
      );
      setTimeout(() => setChatNotice(null), 4000);
      return { ok: true };
    } catch (err: unknown) {
      const code = (err as { response?: { data?: { code?: string } } })?.response
        ?.data?.code;
      const fallback = (err as { response?: { data?: { error?: string } } })
        ?.response?.data?.error;
      const map: Record<string, [string, string]> = {
        too_short: [
          'moderation.viewer.errors.tooShort',
          'Phrase is too short — type at least 3 characters.',
        ],
        room_full: [
          'moderation.viewer.errors.roomFull',
          "The host's block list is full. Ask them to clean up.",
        ],
        viewer_quota: [
          'moderation.viewer.errors.viewerQuota',
          "You've reached your block-phrase limit for this stream.",
        ],
        empty: [
          'moderation.viewer.errors.empty',
          'Type a phrase first.',
        ],
      };
      const [key, def] = map[code ?? ''] ?? [
        'common.error',
        fallback || 'Something went wrong.',
      ];
      return { ok: false, messageKey: key, messageDefault: def };
    }
  };

  const isHost = !!user && user.id === stream.host_id;
  const canContribute = !!user && !isHost; // host has the panel; their own messages aren't reported anyway

  const chatPanel = (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm flex flex-col h-[55vh] min-h-[380px] lg:h-auto lg:min-h-0 lg:flex-1">
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 shrink-0">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary-600" />
          <h2 className="text-sm font-semibold text-gray-900">
            {t('live.chatTitle')}
          </h2>
        </div>
        <div className="inline-flex items-center gap-1 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5">
          <ShieldCheck className="w-3 h-3" /> {t('live.moderated')}
        </div>
      </div>

      <div
        ref={chatScrollRef}
        className="flex-1 overflow-y-auto px-4 py-3 space-y-2 min-h-0"
      >
        {chatNotice && (
          <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md px-2 py-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> {chatNotice}
          </div>
        )}
        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="w-5 h-5 animate-spin text-primary-600" />
          </div>
        ) : messages.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-10">
            {t('live.chatEmpty')}
          </p>
        ) : (
          messages.map((m) => (
            <ChatRow
              key={m.id}
              m={m}
              canContribute={canContribute && !m.is_host && m.user_id !== user?.id}
              contributing={contributingFor === m.id}
              onStartContribute={() => setContributingFor(m.id)}
              onCancelContribute={() => setContributingFor(null)}
              onSubmitContribute={async (phrase) => {
                const r = await submitContribution(phrase);
                if (r.ok) setContributingFor(null);
                return r;
              }}
            />
          ))
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="border-t border-gray-100 px-3 py-3 shrink-0"
      >
        {chatError && (
          <div className="mb-2 flex items-center gap-2 text-xs text-red-700 bg-red-50 border border-red-100 rounded-md px-2 py-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {chatError}
          </div>
        )}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={500}
            placeholder={
              user ? t('live.chatPlaceholder') : t('live.signInToChat')
            }
            disabled={!user || sending || !connected}
            className="flex-1 px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none disabled:opacity-60"
          />
          {!user ? (
            <Link
              href={`/login?next=${encodeURIComponent(pathname)}`}
              className="bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-4 py-2 rounded-lg whitespace-nowrap"
            >
              {t('live.signInToChat')}
            </Link>
          ) : (
            <button
              type="submit"
              disabled={!draft.trim() || sending || !connected}
              className="bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white px-3 py-2 rounded-lg flex items-center justify-center"
              aria-label={t('common.send')}
            >
              <Send className="w-4 h-4" />
            </button>
          )}
        </div>
      </form>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      <div className="flex flex-col lg:flex-row lg:items-stretch gap-4">
        <div className="flex-1 min-w-0 flex flex-col gap-4">
          <div className="rounded-2xl overflow-hidden border border-gray-200 bg-black shadow-sm">
            <div className="relative w-full aspect-video">
              <iframe
                src={`https://www.youtube.com/embed/${stream.youtube_video_id}?autoplay=1&rel=0`}
                title={stream.title}
                className="absolute inset-0 w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                {stream.title}
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                <span className="font-medium text-gray-700">
                  @{stream.host_username}
                </span>
                <span className="mx-2 text-gray-300">·</span>
                <span className="inline-flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  {viewerCount} {t('live.viewers')}
                </span>
                <span className="mx-2 text-gray-300">·</span>
                <span className="inline-flex items-center gap-1 text-red-600 font-medium">
                  <span className="w-1.5 h-1.5 bg-red-600 rounded-full animate-pulse" />
                  {t('live.liveNow')}
                </span>
              </p>
              {stream.description && (
                <p className="mt-2 text-sm text-gray-600">{stream.description}</p>
              )}
            </div>
            {isHost && (
              <button
                onClick={handleEndStream}
                disabled={endingStream}
                className="inline-flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-700 disabled:opacity-60 transition-colors shrink-0"
              >
                {endingStream ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                {t('live.endStream')}
              </button>
            )}
          </div>

          {isHost && <HostModerationPanel streamId={stream.id} />}
        </div>

        <div className="w-full lg:w-[min(100%,380px)] xl:w-[400px] shrink-0 flex flex-col lg:min-h-0">
          {chatPanel}
        </div>
      </div>
    </div>
  );
}

function HostModerationPanel({ streamId }: { streamId: string }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [patterns, setPatterns] = useState<BlockPattern[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Allow policy: 4 checkboxes governing which character classes are
  // permitted in chat. We start with an "all on" optimistic guess so
  // the panel renders immediately; the GET below replaces it with the
  // server's real state on mount.
  const [policy, setPolicy] = useState<AllowPolicy>({
    allow_alphabet: true,
    allow_numeric: true,
    allow_symbol: true,
    allow_emoji: true,
  });
  const [policyBusy, setPolicyBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      getBlockPatterns(streamId).then(({ data }) => data.patterns ?? []),
      getAllowPolicy(streamId)
        .then(({ data }) => data.policy)
        .catch(() => null), // tolerate older servers / transient failures
    ])
      .then(([pats, pol]) => {
        if (cancelled) return;
        setPatterns(pats);
        if (pol) setPolicy(pol);
      })
      .catch(() => {
        // Failure here means the session expired or they're not the host
        // anymore — either way, hide the chips and let them retry.
        if (!cancelled) setPatterns([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [streamId]);

  // toggleAllow is optimistic: flip the box, fire the PUT, and if the
  // server rejects the change we roll back and surface the error. This
  // matches the snappy feel of the rest of the moderation panel.
  const toggleAllow = async (key: keyof AllowPolicy) => {
    const next = { ...policy, [key]: !policy[key] };
    setPolicy(next);
    setPolicyBusy(true);
    setError(null);
    try {
      const { data } = await updateAllowPolicy(streamId, { [key]: next[key] });
      setPolicy(data.policy);
    } catch (err: unknown) {
      setPolicy(policy);
      const msg = (err as { response?: { data?: { error?: string } } })?.response
        ?.data?.error;
      setError(msg || t('common.error'));
    } finally {
      setPolicyBusy(false);
    }
  };

  const persist = async (next: string[]) => {
    setBusy(true);
    setError(null);
    try {
      const { data } = await updateBlockPatterns(streamId, next);
      // Trust the server's post-validation list — empties + dupes get
      // dropped, and we want the UI to reflect that immediately.
      setPatterns(data.patterns ?? []);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response
        ?.data?.error;
      setError(msg || t('common.error'));
    } finally {
      setBusy(false);
    }
  };

  const addPattern = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = draft.trim();
    if (!v) return;
    if (patterns.some((p) => p.pattern === v)) {
      setDraft('');
      return;
    }
    await persist([...patterns.map((p) => p.pattern), v]);
    setDraft('');
  };

  const removePattern = async (target: BlockPattern) => {
    await persist(
      patterns.filter((p) => p.pattern !== target.pattern).map((p) => p.pattern),
    );
  };

  // Group viewer-contributed patterns under a small header so the host can
  // see at a glance who's helping. We bucket by username (not user_id)
  // because that's what's user-meaningful in the UI; collisions are
  // irrelevant for short-lived chat moderation.
  const hostPatterns = patterns.filter((p) => p.is_host_added);
  const viewerPatterns = patterns.filter((p) => !p.is_host_added);
  const viewerCounts = viewerPatterns.reduce<Record<string, number>>((acc, p) => {
    acc[p.by_username] = (acc[p.by_username] ?? 0) + 1;
    return acc;
  }, {});
  const topContributors = Object.entries(viewerCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/50">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 text-left"
      >
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-amber-700" />
          <span className="text-sm font-semibold text-amber-900">
            {t('moderation.title')}
          </span>
          {!loading && (
            <span className="text-xs text-amber-700 bg-amber-100 border border-amber-200 rounded-full px-2 py-0.5">
              {patterns.length}
            </span>
          )}
        </div>
        {open ? (
          <ChevronUp className="w-4 h-4 text-amber-700" />
        ) : (
          <ChevronDown className="w-4 h-4 text-amber-700" />
        )}
      </button>

      {open && (
        <div className="border-t border-amber-200 px-4 py-3 space-y-4">
          {/* Character-class allow policy. Each toggle is a single-flag
              PUT — the server treats omitted fields as "keep current",
              so the four checkboxes are independent. Defaults are
              all-on, which means a brand-new room is unaffected. */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-[11px] uppercase tracking-wide font-semibold text-amber-800/70">
                {t('moderation.allow.title', {
                  defaultValue: 'Allowed in chat',
                })}
              </p>
              {policyBusy && (
                <Loader2 className="w-3 h-3 animate-spin text-amber-700" />
              )}
            </div>
            <p className="text-[11px] text-amber-900/70 leading-relaxed">
              {t('moderation.allow.subtitle', {
                defaultValue:
                  'Untick a category to block any chat message that contains those characters. You bypass your own policy.',
              })}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['allow_alphabet', 'moderation.allow.alphabet', 'Alphabet'],
                  ['allow_numeric', 'moderation.allow.numeric', 'Numeric'],
                  ['allow_symbol', 'moderation.allow.symbol', 'Symbol'],
                  ['allow_emoji', 'moderation.allow.emoji', 'Emoji'],
                ] as Array<[keyof AllowPolicy, string, string]>
              ).map(([key, i18nKey, fallback]) => (
                <label
                  key={key}
                  className={`flex items-center gap-2 rounded-md border px-2.5 py-1.5 cursor-pointer text-xs select-none ${
                    policy[key]
                      ? 'border-amber-300 bg-white text-amber-900'
                      : 'border-amber-200 bg-amber-100/40 text-amber-900/60'
                  } ${policyBusy ? 'opacity-70 cursor-wait' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={policy[key]}
                    onChange={() => toggleAllow(key)}
                    disabled={policyBusy}
                    className="h-3.5 w-3.5 rounded border-amber-300 text-amber-600 focus:ring-amber-500 cursor-pointer disabled:cursor-wait"
                  />
                  <span className="font-medium">
                    {t(i18nKey, { defaultValue: fallback })}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="border-t border-amber-200/70 -mx-1" />

          <p className="text-xs text-amber-900/80 leading-relaxed">
            {t('moderation.subtitle')}
          </p>
          <p className="text-[11px] text-amber-800/70 leading-relaxed bg-amber-100/60 border border-amber-200 rounded-md px-2 py-1.5">
            {t('moderation.example')}
          </p>

          {error && (
            <div className="flex items-center gap-2 text-xs text-red-700 bg-red-50 border border-red-100 rounded-md px-2 py-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {error}
            </div>
          )}

          {loading ? (
            <div className="flex items-center gap-2 text-xs text-amber-800">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />{' '}
              {t('common.loading')}
            </div>
          ) : (
            <div className="space-y-3">
              <PatternChips
                title={t('moderation.yourPatterns', {
                  defaultValue: 'Your patterns',
                })}
                patterns={hostPatterns}
                busy={busy}
                onRemove={removePattern}
                emptyMessage={
                  patterns.length === 0
                    ? t('moderation.empty')
                    : t('moderation.noHostPatterns', {
                        defaultValue: 'No patterns added by you yet.',
                      })
                }
              />

              {viewerPatterns.length > 0 && (
                <div className="space-y-1.5">
                  <PatternChips
                    title={t('moderation.contributedTitle', {
                      defaultValue: 'Added by viewers',
                      count: viewerPatterns.length,
                    })}
                    patterns={viewerPatterns}
                    busy={busy}
                    onRemove={removePattern}
                    showAttribution
                  />
                  {topContributors.length > 0 && (
                    <p className="text-[11px] text-amber-800/70 pl-0.5">
                      {t('moderation.thanksTo', {
                        defaultValue: 'Thanks to',
                      })}
                      :{' '}
                      {topContributors
                        .map(([name, n]) => (n > 1 ? `@${name} (${n})` : `@${name}`))
                        .join(', ')}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          <form onSubmit={addPattern} className="flex items-center gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={200}
              placeholder={t('moderation.placeholder')}
              disabled={busy}
              className="flex-1 px-3 py-2 text-sm bg-white border border-amber-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={busy || !draft.trim()}
              className="inline-flex items-center gap-1 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-sm font-medium px-3 py-2 rounded-lg"
            >
              {busy ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <PlusIcon className="w-3.5 h-3.5" />
              )}
              {t('moderation.add')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function PatternChips({
  title,
  patterns,
  busy,
  onRemove,
  emptyMessage,
  showAttribution,
}: {
  title: string;
  patterns: BlockPattern[];
  busy: boolean;
  onRemove: (p: BlockPattern) => void;
  emptyMessage?: string;
  showAttribution?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wide font-semibold text-amber-800/70 mb-1">
        {title}
      </p>
      {patterns.length === 0 ? (
        emptyMessage ? (
          <span className="text-xs text-amber-800/70">{emptyMessage}</span>
        ) : null
      ) : (
        <div className="flex flex-wrap gap-2">
          {patterns.map((p) => (
            <span
              key={p.pattern}
              className="inline-flex items-center gap-1.5 bg-white border border-amber-300 text-amber-900 text-xs rounded-full pl-2.5 pr-1 py-0.5"
              title={
                showAttribution
                  ? t('moderation.addedBy', {
                      username: p.by_username,
                      defaultValue: 'added by @{{username}}',
                    })
                  : undefined
              }
            >
              <span className="font-mono">{p.pattern}</span>
              {showAttribution && (
                <span className="text-[10px] text-amber-700/80">
                  @{p.by_username}
                </span>
              )}
              <button
                type="button"
                onClick={() => onRemove(p)}
                disabled={busy}
                aria-label={t('moderation.remove')}
                className="rounded-full p-0.5 hover:bg-amber-100 disabled:opacity-50"
              >
                <XIcon className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

interface ChatRowProps {
  m: ChatMessage;
  canContribute: boolean;
  contributing: boolean;
  onStartContribute: () => void;
  onCancelContribute: () => void;
  onSubmitContribute: (
    phrase: string,
  ) => Promise<{ ok: boolean; messageKey?: string; messageDefault?: string }>;
}

function ChatRow({
  m,
  canContribute,
  contributing,
  onStartContribute,
  onCancelContribute,
  onSubmitContribute,
}: ChatRowProps) {
  const { t } = useTranslation();

  return (
    <div className="group flex items-start gap-2.5">
      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center shrink-0 overflow-hidden">
        {m.avatar ? (
          <img src={m.avatar} alt="" className="w-7 h-7 object-cover" />
        ) : (
          <span className="text-white font-bold text-xs">
            {m.username.charAt(0).toUpperCase()}
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 leading-none">
          <span
            className={`text-xs font-semibold ${
              m.is_host ? 'text-primary-700' : 'text-gray-700'
            }`}
          >
            {m.username}
          </span>
          {m.is_host && (
            <span className="text-[10px] uppercase tracking-wide bg-primary-100 text-primary-700 rounded px-1.5 py-0.5 font-bold">
              host
            </span>
          )}
        </div>

        <div className="flex items-start gap-2">
          <p className="text-sm text-gray-800 mt-0.5 break-words whitespace-pre-wrap flex-1">
            {m.text}
          </p>
          {canContribute && !contributing && (
            <button
              type="button"
              onClick={onStartContribute}
              aria-label={t('moderation.viewer.blockButton', {
                defaultValue: 'Block phrase from this message',
              })}
              title={t('moderation.viewer.blockButton', {
                defaultValue: 'Block phrase from this message',
              })}
              className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity shrink-0 rounded-full p-1 text-gray-400 hover:text-amber-700 hover:bg-amber-50 mt-0.5"
            >
              <Shield className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {contributing && (
          <ContributeForm
            referenceText={m.text}
            onCancel={onCancelContribute}
            onSubmit={onSubmitContribute}
          />
        )}
      </div>
    </div>
  );
}

// ContributeForm is the inline expansion below a chat message that lets a
// viewer extract the offending phrase and submit it as a block pattern.
// The reference text is shown above the input so the viewer can pick out
// the exact substring (e.g. "x . y . z" → "xyz") rather than blindly
// dumping the whole sentence, which would only catch verbatim repeats.
function ContributeForm({
  referenceText,
  onCancel,
  onSubmit,
}: {
  referenceText: string;
  onCancel: () => void;
  onSubmit: (
    phrase: string,
  ) => Promise<{ ok: boolean; messageKey?: string; messageDefault?: string }>;
}) {
  const { t } = useTranslation();
  const [phrase, setPhrase] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const r = await onSubmit(phrase);
    if (!r.ok) {
      setErr(t(r.messageKey ?? 'common.error', { defaultValue: r.messageDefault }));
    }
    setBusy(false);
  };

  return (
    <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 space-y-2">
      <p className="text-[11px] text-amber-900/80 leading-snug">
        {t('moderation.viewer.helper', {
          defaultValue:
            'Type the offending phrase below (e.g. "xyz" instead of the whole sentence). It will block this and similar messages immediately.',
        })}
      </p>
      <p className="text-[11px] text-gray-500 italic break-words line-clamp-2">
        “{referenceText}”
      </p>
      {err && (
        <div className="flex items-center gap-2 text-xs text-red-700">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {err}
        </div>
      )}
      <form onSubmit={submit} className="flex items-center gap-2">
        <input
          type="text"
          value={phrase}
          onChange={(e) => setPhrase(e.target.value)}
          maxLength={200}
          placeholder={t('moderation.viewer.placeholder', {
            defaultValue: 'phrase to block (e.g. xyz)',
          })}
          disabled={busy}
          autoFocus
          className="flex-1 px-2.5 py-1.5 text-sm bg-white border border-amber-300 rounded-md focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={busy || !phrase.trim()}
          className="inline-flex items-center gap-1 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs font-medium px-2.5 py-1.5 rounded-md"
        >
          {busy ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <Shield className="w-3 h-3" />
          )}
          {t('moderation.viewer.submit', { defaultValue: 'Block' })}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1.5"
        >
          {t('common.cancel', { defaultValue: 'Cancel' })}
        </button>
      </form>
    </div>
  );
}
