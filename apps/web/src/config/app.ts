/**
 * Centralised frontend runtime & demonstration mode configuration.
 *
 * Demonstration mode is opt-in only: NEXT_PUBLIC_DEMO_MODE must be exactly "true" (case and
 * whitespace ignored). Unset, empty, "false" or any other value means the live backend is used.
 * A Vercel production build (NEXT_PUBLIC_VERCEL_ENV=production, inlined at build time) can never
 * run in demonstration mode, so a missing variable can no longer silently simulate submissions.
 */
export const isDemoFlag = (flag: string | undefined, vercelEnv: string | undefined): boolean =>
  flag?.trim().toLowerCase() === 'true' && vercelEnv?.trim() !== 'production';

export const IS_DEMO_MODE: boolean = isDemoFlag(process.env.NEXT_PUBLIC_DEMO_MODE, process.env.NEXT_PUBLIC_VERCEL_ENV);

export const DEMO_BADGE_TEXT = 'Frontend Demo Preview';
