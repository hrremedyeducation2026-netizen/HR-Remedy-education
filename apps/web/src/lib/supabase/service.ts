import 'server-only';
import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

/**
 * Elevated client using SUPABASE_SECRET_KEY. Import ONLY from narrowly scoped trusted server
 * operations: public lead intake, the notification outbox worker and owner staff invitations.
 * Never use it to serve staff CMS reads/writes or to "prove" that ordinary access works.
 */
export function createServiceSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!url || !key) return null;
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) },
  });
}

export type ServiceSupabase = NonNullable<ReturnType<typeof createServiceSupabase>>;
