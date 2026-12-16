import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { supabasePublicConfig } from '@/lib/server/config';
import type { Database } from './database.types';

export const CMS_REVALIDATE_SECONDS = 300;

/**
 * Cookieless anonymous client for public pages. RLS limits it to published content.
 * Each request is cached by Next with the given tags so publishing can invalidate it.
 */
export function createPublicSupabase(tags: string[]) {
  const cfg = supabasePublicConfig();
  if (!cfg) return null;
  return createClient<Database>(cfg.url, cfg.publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      fetch: (input, init) => fetch(input, { ...init, next: { revalidate: CMS_REVALIDATE_SECONDS, tags: ['cms', ...tags] } } as RequestInit),
    },
  });
}
