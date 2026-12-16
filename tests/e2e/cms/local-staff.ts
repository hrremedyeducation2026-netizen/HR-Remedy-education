/**
 * Local-only fixtures for the visual CMS browser tests: one fictional account per role.
 * Refuses anything but the local Supabase stack. Uses @example.test addresses, which the
 * integration suite removes on its next run.
 */
import { existsSync, readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

export const PASSWORD = 'Local-test-pass-2026';
export const ROLES = ['owner', 'content_manager', 'editor', 'counsellor'] as const;
export type Role = (typeof ROLES)[number];
export const emailFor = (role: Role) => `cms-e2e-${role.replace('_', '-')}@example.test`;

export function localEnv() {
  const env: Record<string, string> = {};
  if (existsSync('.env.localstack')) for (const l of readFileSync('.env.localstack', 'utf8').split(/\r?\n/)) { const m = l.match(/^([A-Z_]+)=(.*)$/); if (m) env[m[1]] = m[2]; }
  const url = env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(url)) return null;
  return env;
}

export async function ensureStaff() {
  const env = localEnv();
  if (!env) throw new Error('Refusing: .env.localstack does not point at a local Supabase stack.');
  const svc = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
  const { data: list } = await svc.auth.admin.listUsers({ perPage: 1000 });
  for (const role of ROLES) {
    const email = emailFor(role);
    let id = list.users.find((u) => u.email === email)?.id;
    if (!id) {
      const { data, error } = await svc.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true });
      if (error) throw error;
      id = data.user!.id;
    }
    // Trusted local setup path (same as the runbook's first-owner bootstrap).
    await svc.from('staff_profiles').upsert({ user_id: id, display_name: `E2E ${role}`, email, active: true });
    await svc.from('staff_roles').delete().eq('user_id', id);
    await svc.from('staff_roles').insert({ user_id: id, role });
  }
}
