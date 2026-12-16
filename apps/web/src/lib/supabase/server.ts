import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { supabasePublicConfig } from '@/lib/server/config';
import type { Database } from './database.types';

/**
 * Per-request Supabase client acting AS THE SIGNED-IN USER (publishable key + session cookie).
 * Row Level Security applies to everything it does. This is the client the CMS uses;
 * the secret key is never used for ordinary staff work.
 */
export async function createUserSupabase() {
  const cfg = supabasePublicConfig();
  if (!cfg) return null;
  const store = await cookies();
  return createServerClient<Database>(cfg.url, cfg.publishableKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {
          // Called from a Server Component: the proxy refreshes the session cookie instead.
        }
      },
    },
  });
}

export type UserSupabase = NonNullable<Awaited<ReturnType<typeof createUserSupabase>>>;
