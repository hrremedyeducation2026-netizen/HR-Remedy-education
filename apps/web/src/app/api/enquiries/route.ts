import { processEnquiry } from '@/lib/leads/intake';

export const dynamic = 'force-dynamic';

const MAX_BYTES = 16 * 1024;

const json = (status: number, body: unknown) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });

/** Single validated intake for every public enquiry form. Same-origin JSON only. */
export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (origin && host && new URL(origin).host !== host) return json(403, { ok: false, error: { code: 'forbidden', message: 'Cross-site submissions are not accepted.' } });
  if (!request.headers.get('content-type')?.includes('application/json')) return json(415, { ok: false, error: { code: 'invalid', message: 'Unsupported request.' } });
  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > MAX_BYTES) return json(413, { ok: false, error: { code: 'invalid', message: 'Your message is too long.' } });

  const text = await request.text();
  if (text.length > MAX_BYTES) return json(413, { ok: false, error: { code: 'invalid', message: 'Your message is too long.' } });
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return json(400, { ok: false, error: { code: 'invalid', message: 'Unsupported request.' } });
  }

  const ip = request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? null;
  const result = await processEnquiry(raw, { ip });
  return json(result.status, result.body);
}
