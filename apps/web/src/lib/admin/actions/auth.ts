'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { adminStatus, configHint, siteOrigin } from '@/lib/server/config';
import { createUserSupabase } from '@/lib/supabase/server';
import { getStaff } from '../auth';

export interface FormState {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  data?: Record<string, string>;
}

const email = z.string().trim().toLowerCase().email('Enter the email address you use for staff sign-in.').max(254);
const password = z.string().min(12, 'Use at least 12 characters.').max(128).refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), 'Use letters and numbers.');
const safeNext = (v: FormDataEntryValue | null) => {
  const s = typeof v === 'string' ? v : '';
  return /^\/admin(\/[A-Za-z0-9/_-]*)?$/.test(s) ? s : '/admin';
};

async function client() {
  const s = adminStatus();
  if (!s.enabled) return { error: `Staff sign-in is not configured yet.${configHint(s.missing)}` } as const;
  const db = await createUserSupabase();
  if (!db) return { error: 'Staff sign-in is not configured yet.' } as const;
  return { db } as const;
}

export async function signInAction(_: FormState, fd: FormData): Promise<FormState> {
  const c = await client();
  if ('error' in c) return { message: c.error };
  const parsed = z.object({ email, password: z.string().min(1, 'Enter your password.').max(128) }).safeParse({ email: fd.get('email'), password: fd.get('password') });
  if (!parsed.success) return { errors: Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])), data: { email: String(fd.get('email') ?? '') } };
  const { error } = await c.db.auth.signInWithPassword(parsed.data);
  // One message for every failure, so the form does not reveal which accounts exist.
  if (error) return { message: 'That email and password did not match a staff account, or the account is not confirmed yet.', data: { email: parsed.data.email } };
  const staff = await getStaff();
  if (!staff) {
    await c.db.auth.signOut();
    return { message: 'This account does not have active staff access. Ask an owner to add you.', data: { email: parsed.data.email } };
  }
  redirect(safeNext(fd.get('next')));
}

export async function requestResetAction(_: FormState, fd: FormData): Promise<FormState> {
  const c = await client();
  if ('error' in c) return { message: c.error };
  const parsed = email.safeParse(fd.get('email'));
  if (!parsed.success) return { errors: { email: parsed.error.issues[0].message } };
  await c.db.auth.resetPasswordForEmail(parsed.data, { redirectTo: `${siteOrigin()}/admin/auth/confirm?next=/admin/reset-password` });
  return { ok: true, message: 'If that address belongs to a staff account, a reset link is on its way. The link works once and expires soon.' };
}

export async function updatePasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  const c = await client();
  if ('error' in c) return { message: c.error };
  const { data: user } = await c.db.auth.getUser();
  if (!user.user) return { message: 'This reset link has expired. Request a new one.' };
  const p = password.safeParse(fd.get('password'));
  if (!p.success) return { errors: { password: p.error.issues[0].message } };
  if (fd.get('password') !== fd.get('confirm')) return { errors: { confirm: 'The two passwords do not match.' } };
  const { error } = await c.db.auth.updateUser({ password: p.data });
  if (error) return { message: error.message.includes('different') ? 'Choose a password you have not used before.' : 'Your password could not be changed. Request a new reset link.' };
  redirect('/admin');
}

export async function signOutAction() {
  const db = await createUserSupabase();
  await db?.auth.signOut();
  redirect('/admin/login');
}

/** Re-enter the password to refresh the session's authentication time before critical changes. */
export async function confirmIdentityAction(_: FormState, fd: FormData): Promise<FormState> {
  const staff = await getStaff();
  if (!staff) return { message: 'Your session has ended. Sign in again.' };
  const { error } = await staff.db.auth.signInWithPassword({ email: staff.email, password: String(fd.get('password') ?? '') });
  if (error) return { errors: { password: 'That password is not correct.' } };
  redirect(safeNext(fd.get('next')));
}

// ── Two-step verification (TOTP) ───────────────────────────────────────────
export async function startTotpEnrolAction(_: FormState): Promise<FormState> {
  const staff = await getStaff();
  if (!staff) return { message: 'Your session has ended. Sign in again.' };
  const { data: factors } = await staff.db.auth.mfa.listFactors();
  for (const f of factors?.all ?? []) if (f.status === 'unverified') await staff.db.auth.mfa.unenroll({ factorId: f.id });
  const { data, error } = await staff.db.auth.mfa.enroll({ factorType: 'totp', friendlyName: `HR Remedy admin ${new Date().toISOString().slice(0, 10)}` });
  if (error || !data) return { message: 'Two-step verification could not be started. It may not be enabled for this project yet.' };
  return { ok: true, data: { factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret } };
}

export async function verifyTotpAction(_: FormState, fd: FormData): Promise<FormState> {
  const staff = await getStaff();
  if (!staff) return { message: 'Your session has ended. Sign in again.' };
  let factorId = String(fd.get('factorId') ?? '');
  if (!factorId) {
    const { data } = await staff.db.auth.mfa.listFactors();
    factorId = data?.totp?.[0]?.id ?? '';
  }
  const code = String(fd.get('code') ?? '').replace(/\s/g, '');
  if (!/^\d{6}$/.test(code)) return { errors: { code: 'Enter the 6-digit code from your authenticator app.' }, data: { factorId } };
  const { error } = await staff.db.auth.mfa.challengeAndVerify({ factorId, code });
  if (error) return { errors: { code: 'That code did not work. Check the time on your phone and try again.' }, data: { factorId } };
  redirect('/admin');
}
