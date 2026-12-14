import type { NextFunction, Request, Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import { env } from '@hrri/core';
import { HttpError } from './error';

const SAFE = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * CSRF defence for cookie-authenticated requests: state-changing requests must come from an allowed
 * Origin (or same-origin Referer) and carry the X-Requested-With header that cross-site forms cannot set.
 * Webhooks are exempt (they are authenticated by signature).
 */
export function csrfGuard(req: Request, _res: Response, next: NextFunction) {
  if (SAFE.has(req.method) || req.path.startsWith('/api/payments/webhook')) return next();
  const allowed = new Set([...env().CORS_ORIGINS.split(',').map((s) => s.trim()), env().SITE_URL, env().API_PUBLIC_URL]);
  const origin = req.get('origin') ?? (req.get('referer') ? new URL(req.get('referer')!).origin : undefined);
  if (origin && !allowed.has(origin)) return next(new HttpError(403, 'Cross-site request blocked', 'csrf'));
  if (req.get('x-requested-with') !== 'fetch') return next(new HttpError(403, 'Missing request header', 'csrf'));
  next();
}

const json429 = (message: string) => ({ error: { code: 'rate_limited', message } });
const testMode = () => env().NODE_ENV === 'test' && process.env.RATE_LIMIT_IN_TESTS !== '1';

export const globalLimiter = rateLimit({ windowMs: 60_000, limit: 300, standardHeaders: 'draft-8', legacyHeaders: false, skip: testMode, message: json429('Too many requests. Please slow down.') });
export const enquiryLimiter = rateLimit({ windowMs: 10 * 60_000, limit: 8, standardHeaders: 'draft-8', legacyHeaders: false, skip: testMode, message: json429('You have sent several enquiries. Please wait a few minutes or call us directly.') });
export const authLimiter = rateLimit({ windowMs: 15 * 60_000, limit: 20, standardHeaders: 'draft-8', legacyHeaders: false, skip: testMode, message: json429('Too many attempts. Please try again later.') });
export const uploadLimiter = rateLimit({ windowMs: 60_000, limit: 60, standardHeaders: 'draft-8', legacyHeaders: false, skip: testMode, message: json429('Upload rate limit reached.') });

/** Private API responses must never be cached by shared caches or indexed. */
export function privateNoStore(_req: Request, res: Response, next: NextFunction) {
  res.set('Cache-Control', 'private, no-store');
  res.set('X-Robots-Tag', 'noindex, nofollow');
  next();
}
