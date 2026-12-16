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

/** Vercel sets VERCEL_ENV; anything other than the production deployment is treated as non-production. */
export const isProductionDeployment = () => appEnv() === 'production' && (process.env.VERCEL_ENV ? process.env.VERCEL_ENV === 'production' : true);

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
 * EmailJS is used only when EMAIL_PROVIDER=emailjs AND this is the production deployment.
 * Tests, local development and Vercel previews always use the capture adapter, so they can
 * never send a real email. If EmailJS is selected but incomplete, email is "disabled":
 * leads are still saved and their notifications stay pending for the worker.
 */
export function emailConfig(): EmailConfig {
  const provider = process.env.EMAIL_PROVIDER?.trim().toLowerCase();
  if (provider !== 'emailjs') return { mode: 'capture', missing: [] };
  if (process.env.VITEST || !isProductionDeployment()) return { mode: 'capture', missing: [] };
  const missing = missingOf(['EMAILJS_SERVICE_ID', 'EMAILJS_PUBLIC_KEY', 'EMAILJS_PRIVATE_KEY', 'EMAILJS_TEMPLATE_STAFF', 'EMAILJS_TEMPLATE_STUDENT']);
  if (missing.length) return { mode: 'disabled', missing };
  return {
    mode: 'emailjs',
    missing: [],
    serviceId: process.env.EMAILJS_SERVICE_ID!.trim(),
    publicKey: process.env.EMAILJS_PUBLIC_KEY!.trim(),
    privateKey: process.env.EMAILJS_PRIVATE_KEY!.trim(),
    templateStaff: process.env.EMAILJS_TEMPLATE_STAFF!.trim(),
    templateStudent: process.env.EMAILJS_TEMPLATE_STUDENT!.trim(),
  };
}

/** Where public pages read editorial content from. "supabase" only after the documented cutover. */
export const cmsReadSource = (): 'supabase' | 'static' => (process.env.CMS_READ_SOURCE?.trim() === 'supabase' ? 'supabase' : 'static');

export function siteOrigin(): string {
  return resolveSiteUrl({ ...process.env, NEXT_PUBLIC_SITE_URL: process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL });
}

/** Development-only hint listing missing variable names. Production shows a generic message. */
export const configHint = (missing: string[]) => (process.env.NODE_ENV === 'development' && missing.length ? ` Missing: ${missing.join(', ')}.` : '');
