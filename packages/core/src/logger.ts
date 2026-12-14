import pino from 'pino';
import { env } from './env';

/** Structured JSON logs. Credentials and personal data are redacted by path. */
export const REDACT_PATHS = [
  'password',
  '*.password',
  'passwordHash',
  '*.passwordHash',
  'token',
  '*.token',
  'req.headers.cookie',
  'req.headers.authorization',
  'res.headers["set-cookie"]',
  '*.mobile',
  '*.email',
  '*.fullName',
  'mobile',
  'email',
  'fullName',
  '*.signature',
  'secret',
  '*.secret',
];

export const logger = pino({
  level: env().NODE_ENV === 'test' ? 'silent' : env().LOG_LEVEL,
  redact: { paths: REDACT_PATHS, censor: '[redacted]' },
  base: { service: process.env.SERVICE_NAME ?? 'hrri' },
  timestamp: pino.stdTimeFunctions.isoTime,
});

/** Mask an email for logs and admin lists where the full value is unnecessary. */
export function maskEmail(email: string): string {
  const [u, d] = email.split('@');
  if (!d) return '***';
  return `${u.slice(0, 2)}***@${d}`;
}
export function maskMobile(m: string): string {
  return m.length > 4 ? `${'*'.repeat(m.length - 4)}${m.slice(-4)}` : '****';
}
