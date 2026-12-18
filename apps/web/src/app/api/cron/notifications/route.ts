import { timingSafeEqual } from 'node:crypto';
import { dispatchNotifications } from '@/lib/leads/notifications';
import { emailConfig } from '@/lib/server/config';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

function authorised(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret || secret.length < 24) return false;
  const given = Buffer.from(request.headers.get('authorization') ?? '');
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/**
 * Durable recovery for the notification outbox. Called by the Vercel schedule "notification-outbox"
 * (vercel.json, every 15 minutes; Hobby jitter up to 15 minutes) and optionally by Supabase pg_cron.
 * A path target is public, so every request must carry Bearer CRON_SECRET. Claims use leases, so
 * overlapping or repeated runs cannot send the same event twice; with no complete production
 * EmailJS configuration nothing is sent and events stay pending.
 */
async function run(request: Request) {
  if (!authorised(request)) return Response.json({ ok: false }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  const summary = await dispatchNotifications({ limit: 25, budgetMs: 45_000 });
  const { mode, missing } = emailConfig(); // names only, never values
  return Response.json({ ok: true, ...summary, email: { mode, missing } }, { headers: { 'Cache-Control': 'no-store' } });
}

export const GET = run;
export const POST = run;
