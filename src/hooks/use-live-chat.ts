'use client';

import { useCallback, useEffect, useState } from 'react';
import { REALTIME_SUBSCRIBE_STATES } from '@supabase/supabase-js';
import type {
  RealtimePostgresDeletePayload,
  RealtimePostgresInsertPayload,
} from '@supabase/supabase-js';

import { publicEnv } from '@/lib/env';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import type { ChatMessage } from '@/types';

/**
 * Live chat for one stream, replacing the single WebSocket the Go room served.
 *
 * Three transports stand in for the room's event stream:
 *
 *   - history   GET /api/v1/live/:id/messages, in place of the replay the room
 *               pushed on register.
 *   - fan-out   Realtime Postgres Changes on public.live_messages. An INSERT
 *               is the old chat.message event; a DELETE (the AI moderator
 *               removing a row) is chat.remove.
 *   - viewers   Realtime Presence on the same channel, in place of chat.viewers
 *               counting WebSocket connections.
 *
 * Sending goes over HTTP because RLS grants the browser select but no insert:
 * only the route handler, after auth, rate limiting, and moderation, may write
 * the table.
 */

/** Matches the old client's cap on rendered backlog. */
const MAX_MESSAGES_IN_VIEW = 200;

interface LiveMessageRecord {
  id: number | string;
  stream_id: string;
  user_id: string | null;
  username: string;
  avatar_url: string | null;
  is_host: boolean;
  text: string;
  created_at: string;
}

export interface SendResult {
  ok: boolean;
  /**
   * Rejection code from the send pipeline, carried through so the caller can
   * localise it: rate_limited, profanity, empty, too_long, all_caps,
   * host_blocked, host_disallowed_<category>, or auth_required.
   */
  code?: string;
  /** Server-supplied English fallback for codes the caller doesn't know. */
  message?: string;
}

export interface UseLiveChatResult {
  messages: ChatMessage[];
  viewerCount: number;
  /** True once the Realtime channel is subscribed. */
  connected: boolean;
  /** True while the initial history request is in flight. */
  loading: boolean;
  sending: boolean;
  sendMessage: (text: string) => Promise<SendResult>;
}

/**
 * All per-stream state in one object, tagged with the stream it belongs to, so
 * switching streams is a single render-phase reset and a late callback from the
 * previous stream's channel can be discarded by comparing the tag.
 */
interface ChatState {
  streamId: string;
  messages: ChatMessage[];
  viewerCount: number;
  connected: boolean;
  loading: boolean;
}

function freshState(streamId: string): ChatState {
  return {
    streamId,
    messages: [],
    viewerCount: 0,
    connected: false,
    loading: Boolean(streamId),
  };
}

function toChatMessage(record: LiveMessageRecord): ChatMessage {
  return {
    id: String(record.id),
    stream_id: record.stream_id,
    user_id: record.user_id ?? '',
    username: record.username,
    avatar: record.avatar_url || undefined,
    text: record.text,
    created_at: record.created_at,
    is_host: record.is_host,
  };
}

/** Keeps the list ascending by id and tolerates history arriving late. */
function appendMessage(previous: ChatMessage[], message: ChatMessage): ChatMessage[] {
  if (previous.some((m) => m.id === message.id)) return previous;

  const next = [...previous, message].sort((a, b) => Number(a.id) - Number(b.id));
  return next.length > MAX_MESSAGES_IN_VIEW ? next.slice(next.length - MAX_MESSAGES_IN_VIEW) : next;
}

export function useLiveChat(streamId: string): UseLiveChatResult {
  const [state, setState] = useState<ChatState>(() => freshState(streamId));
  const [sending, setSending] = useState(false);

  // Adjusting state during render on a changed input, rather than in an
  // effect: the previous stream's backlog must never be painted under the new
  // stream's id.
  if (state.streamId !== streamId) setState(freshState(streamId));
  const current = state.streamId === streamId ? state : freshState(streamId);

  useEffect(() => {
    if (!streamId) return;

    let active = true;
    const controller = new AbortController();

    /** Drops updates that arrive after the hook moved to another stream. */
    const update = (patch: (previous: ChatState) => ChatState) =>
      setState((previous) => (previous.streamId === streamId ? patch(previous) : previous));

    fetch(`/api/v1/live/${streamId}/messages`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : { messages: [] }))
      .then((body: { messages?: ChatMessage[] }) => {
        if (!active) return;
        // Merge rather than replace: a Realtime insert may already have landed.
        update((previous) => ({
          ...previous,
          messages: (body.messages ?? []).reduce(appendMessage, previous.messages),
          loading: false,
        }));
      })
      .catch(() => {
        if (active) update((previous) => ({ ...previous, loading: false }));
      });

    if (!publicEnv.supabaseUrl || !publicEnv.supabaseAnonKey) {
      return () => {
        active = false;
        controller.abort();
      };
    }

    const supabase = getSupabaseBrowserClient();
    const channel = supabase
      .channel(`live:${streamId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'live_messages',
          filter: `stream_id=eq.${streamId}`,
        },
        (payload: RealtimePostgresInsertPayload<LiveMessageRecord>) => {
          update((previous) => ({
            ...previous,
            messages: appendMessage(previous.messages, toChatMessage(payload.new)),
          }));
        },
      )
      .on(
        'postgres_changes',
        // Unfiltered on purpose: a delete only carries the replica identity,
        // which is the primary key, so a stream_id filter could never match.
        // Ids are unique table-wide, so removing by id stays correct.
        { event: 'DELETE', schema: 'public', table: 'live_messages' },
        (payload: RealtimePostgresDeletePayload<LiveMessageRecord>) => {
          const removedId = payload.old?.id;
          if (removedId === undefined) return;
          update((previous) => ({
            ...previous,
            messages: previous.messages.filter((m) => m.id !== String(removedId)),
          }));
        },
      )
      .on('presence', { event: 'sync' }, () => {
        const count = Object.keys(channel.presenceState()).length;
        update((previous) => ({ ...previous, viewerCount: count }));
      })
      .subscribe((status: REALTIME_SUBSCRIBE_STATES) => {
        if (!active) return;
        const subscribed = status === REALTIME_SUBSCRIBE_STATES.SUBSCRIBED;
        update((previous) => ({ ...previous, connected: subscribed }));
        if (subscribed) void channel.track({});
      });

    return () => {
      active = false;
      controller.abort();
      void supabase.removeChannel(channel);
    };
  }, [streamId]);

  const sendMessage = useCallback(
    async (text: string): Promise<SendResult> => {
      const trimmed = text.trim();
      if (!trimmed) return { ok: false, code: 'empty', message: "message can't be empty" };

      setSending(true);
      try {
        const response = await fetch(`/api/v1/live/${streamId}/messages`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: trimmed }),
        });

        // An accepted message arrives through the Realtime INSERT, so there is
        // nothing to apply locally on success — only rejections need surfacing.
        if (response.ok) return { ok: true };

        const body: { error?: string; code?: string } = await response.json().catch(() => ({}));
        return {
          ok: false,
          code: body.code ?? (response.status === 401 ? 'auth_required' : undefined),
          message: body.error ?? 'your message could not be sent',
        };
      } catch {
        return { ok: false, code: 'network', message: 'your message could not be sent' };
      } finally {
        setSending(false);
      }
    },
    [streamId],
  );

  return {
    messages: current.messages,
    viewerCount: current.viewerCount,
    connected: current.connected,
    loading: current.loading,
    sending,
    sendMessage,
  };
}
