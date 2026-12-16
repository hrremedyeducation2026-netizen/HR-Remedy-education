import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Runs only for staff routes and draft previews. Refreshes the Supabase session cookie
 * (optimistic only: every admin page and action re-verifies the user and roles on the server)
 * and keeps private responses out of search engines and shared caches.
 * The Google verification file and public pages never pass through here.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (url && key && request.nextUrl.pathname.startsWith('/admin')) {
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list, headers) => {
          for (const { name, value } of list) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of list) response.cookies.set(name, value, options);
          for (const [k, v] of Object.entries(headers ?? {})) response.headers.set(k, v);
        },
      },
    });
    await supabase.auth.getClaims();
  }

  response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  response.headers.set('Cache-Control', 'private, no-store, max-age=0');
  return response;
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/api/admin/:path*',
    // Draft previews of public pages (Next draft-mode cookie present).
    { source: '/((?!_next/|api/|media/|assets/|google[a-z0-9]+\\.html).*)', has: [{ type: 'cookie', key: '__prerender_bypass' }] },
  ],
};
