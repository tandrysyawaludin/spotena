'use client';

import { createBrowserClient } from '@supabase/ssr';

import { publicEnv } from '@/lib/env';

let cached: ReturnType<typeof createBrowserClient> | undefined;

/**
 * Browser Supabase client. Used for sign-in/sign-out and for the live chat
 * Realtime subscription; all business data goes through /api/v1 instead.
 *
 * Memoised because every `createBrowserClient` call opens its own Realtime
 * socket, and the chat page would otherwise reconnect on each render.
 */
export function getSupabaseBrowserClient() {
  cached ??= createBrowserClient(publicEnv.supabaseUrl, publicEnv.supabaseAnonKey);
  return cached;
}
