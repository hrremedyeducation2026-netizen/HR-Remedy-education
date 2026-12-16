import type { EmailOtpType } from '@supabase/supabase-js';
import { NextResponse, type NextRequest } from 'next/server';
import { createUserSupabase } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

/** Landing point for Supabase Auth email links (password recovery and staff invitations). */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const nextParam = url.searchParams.get('next') ?? '/admin/reset-password';
  const next = /^\/admin(\/[A-Za-z0-9/_-]*)?$/.test(nextParam) ? nextParam : '/admin';
  const db = await createUserSupabase();
  const fail = NextResponse.redirect(new URL('/admin/forgot-password?expired=1', url.origin));
  if (!db) return fail;

  const code = url.searchParams.get('code');
  const tokenHash = url.searchParams.get('token_hash');
  const type = url.searchParams.get('type') as EmailOtpType | null;
  let ok = false;
  if (code) ok = !(await db.auth.exchangeCodeForSession(code)).error;
  else if (tokenHash && type && ['recovery', 'invite', 'email', 'signup', 'magiclink'].includes(type)) ok = !(await db.auth.verifyOtp({ type, token_hash: tokenHash })).error;
  if (!ok) return fail;
  return NextResponse.redirect(new URL(type === 'invite' ? '/admin/reset-password?welcome=1' : next, url.origin));
}
