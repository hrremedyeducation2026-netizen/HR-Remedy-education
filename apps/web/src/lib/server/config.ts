import 'server-only';
import { resolveSiteUrl } from '@/lib/site';

/**
 * Server-side feature configuration. Each feature validates only the variables it needs,
 * and reports missing variable NAMES (never values) so a partially configured deployment
 * degrades honestly instead of pretending to work.
 */

/** Strict boolean parsing: only the text "true" is true. `Boolean("false")` is never used. */
export const isTrue = (v: string | undefined) => v?.trim().toLowerCase() === 'true';
export const isFalse = (v: string | undefined) => v?.trim().toLowerCase() === 'false';

const present = (name: string) => {
  const v = process.env[name];
  return typeof v === 'string' && v.trim() !== '';
};
const missingOf = (names: string[]) => names.filter((n) => !present(n));

export type AppEnv = 'local' | 'staging' | 'production';
export function appEnv(): AppEnv {
  const v = process.env.APP_ENV?.trim();
  return v === 'production' || v === 'staging' ? v : 'local';
}

/**
 * Production = the Vercel production deployment (VERCEL_ENV is set by Vercel and cannot come from a
 * request). Off Vercel (self-hosted), APP_ENV=production is required instead. Previews and local
 * runs are never production, whatever APP_ENV says.
 */
export const isProductionDeployment = () => (process.env.VERCEL_ENV ? process.env.VERCEL_ENV.trim() === 'production' : appEnv() === 'production');

export interface SupabaseServerConfig {
  url: string;
  publishableKey: string;
}

const SUPABASE_PUBLIC = ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'];

export function supabasePublicConfig(): SupabaseServerConfig | null {
  if (missingOf(SUPABASE_PUBLIC).length) return null;
  return { url: process.env.NEXT_PUBLIC_SUPABASE_URL!.trim().replace(/\/$/, ''), publishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!.trim() };
}

/** Admin sign-in requires Supabase Auth and an explicit ADMIN_PANEL_ENABLED=true. */
export function adminStatus(): { enabled: boolean; missing: string[] } {
  const missing = missingOf([...SUPABASE_PUBLIC, 'ADMIN_PANEL_ENABLED']);
  return { enabled: missing.length === 0 && isTrue(process.env.ADMIN_PANEL_ENABLED), missing };
}

/** Lead persistence requires the server-only secret key (used only by the intake service and outbox). */
export function leadStoreStatus(): { ready: boolean; missing: string[] } {
  const missing = missingOf([...SUPABASE_PUBLIC, 'SUPABASE_SECRET_KEY']);
  return { ready: missing.length === 0, missing };
}

export type EmailMode = 'emailjs' | 'capture' | 'disabled';
export interface EmailConfig {
  mode: EmailMode;
  missing: string[];
  serviceId?: string;
  publicKey?: string;
  privateKey?: string;
  templateStaff?: string;
  templateStudent?: string;
}

/**
 * EmailJS is used only in the production deployment with EMAIL_PROVIDER=emailjs and the service, public key, private key and staff template.
 * Tests, local development and Vercel previews always use the capture adapter, so they can
 * never send a real email. If EmailJS is selected but incomplete, email is "disabled":
 * leads are still saved and their notifications stay pending for the worker.
 */
export function emailConfig(): EmailConfig {
  const provider = process.env.EMAIL_PROVIDER?.trim().toLowerCase();
  if (process.env.VITEST || !isProductionDeployment()) return { mode: 'capture', missing: [] };
  // Production never captures: without EmailJS the events stay pending (not suppressed), so they are
  // sent once the configuration is completed instead of being silently lost.
  if (provider !== 'emailjs') return { mode: 'disabled', missing: ['EMAIL_PROVIDER'] };
  // The student template is optional: without it staff alerts still send and student jobs fail visibly.
  const missing = missingOf(['EMAILJS_SERVICE_ID', 'EMAILJS_PUBLIC_KEY', 'EMAILJS_PRIVATE_KEY', 'EMAILJS_TEMPLATE_STAFF']);
  if (missing.length) return { mode: 'disabled', missing };
  return {
    mode: 'emailjs',
    missing: [],
    serviceId: process.env.EMAILJS_SERVICE_ID!.trim(),
    publicKey: process.env.EMAILJS_PUBLIC_KEY!.trim(),
    privateKey: process.env.EMAILJS_PRIVATE_KEY!.trim(),
    templateStaff: process.env.EMAILJS_TEMPLATE_STAFF!.trim(),
    templateStudent: process.env.EMAILJS_TEMPLATE_STUDENT?.trim() || undefined,
  };
}

/** Where public pages read editorial content from. "supabase" only after the documented cutover. */
export const cmsReadSource = (): 'supabase' | 'static' => (process.env.CMS_READ_SOURCE?.trim() === 'supabase' ? 'supabase' : 'static');

export function siteOrigin(): string {
  return resolveSiteUrl({ ...process.env, NEXT_PUBLIC_SITE_URL: process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL });
}

/** Development-only hint listing missing variable names. Production shows a generic message. */
export const configHint = (missing: string[]) => (process.env.NODE_ENV === 'development' && missing.length ? ` Missing: ${missing.join(', ')}.` : '');
