import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { config as loadDotenv } from 'dotenv';
import { z } from 'zod';

/**
 * The monorepo root (the package.json that declares workspaces). Apps run with their own cwd
 * (apps/api, apps/worker), so every project-relative path — .env, dev-mail, local storage — resolves from here.
 */
function findProjectRoot(): string {
  let dir = process.cwd();
  for (let i = 0; i < 6; i++) {
    const pkg = path.join(dir, 'package.json');
    if (existsSync(pkg) && readFileSync(pkg, 'utf8').includes('"workspaces"')) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return process.cwd();
}
export const PROJECT_ROOT = findProjectRoot();
export const fromRoot = (p: string) => path.resolve(PROJECT_ROOT, p);

const envFile = fromRoot('.env');
if (existsSync(envFile)) loadDotenv({ path: envFile, quiet: true });

const bool = z
  .string()
  .optional()
  .transform((v) => v === 'true' || v === '1');

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  APP_ENV: z.enum(['local', 'staging', 'production']).default('local'),
  SITE_URL: z.string().url().default('http://localhost:3000'),
  API_PORT: z.coerce.number().default(4000),
  API_PUBLIC_URL: z.string().url().default('http://localhost:4000'),
  CORS_ORIGINS: z.string().default('http://localhost:3000'),
  /** Only "true" in the verified production environment. Everything else is noindex. */
  ALLOW_INDEXING: bool,

  MONGODB_URI: z.string().default('mongodb://127.0.0.1:27017/hrri_education'),
  MONGODB_DB: z.string().optional(),

  SESSION_SECRET: z.string().min(32).default('dev-only-session-secret-change-me-0123456789'),
  SESSION_TTL_HOURS: z.coerce.number().default(24 * 7),
  STAFF_SESSION_TTL_HOURS: z.coerce.number().default(12),
  COOKIE_DOMAIN: z.string().optional(),

  EMAIL_PROVIDER: z.enum(['capture', 'emailjs']).default('capture'),
  EMAIL_ADMIN_RECIPIENTS: z.string().default('training@hrremedyindia.com'),
  EMAILJS_SERVICE_ID: z.string().optional(),
  EMAILJS_PUBLIC_KEY: z.string().optional(),
  EMAILJS_PRIVATE_KEY: z.string().optional(),
  EMAILJS_TEMPLATE_STAFF: z.string().optional(),
  EMAILJS_TEMPLATE_STUDENT: z.string().optional(),

  PAYMENT_PROVIDER: z.enum(['mock', 'razorpay']).default('mock'),
  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional(),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional(),
  GST_RATE: z.coerce.number().min(0).max(0.5).default(0.18),
  FEES_GST_INCLUSIVE: bool,

  STORAGE_DRIVER: z.enum(['local', 's3']).default('local'),
  STORAGE_LOCAL_DIR: z.string().default('storage'),
  STORAGE_PUBLIC_BASE_URL: z.string().default('/api/files'),
  S3_BUCKET: z.string().optional(),
  S3_REGION: z.string().optional(),
  S3_ENDPOINT: z.string().optional(),
  S3_ACCESS_KEY_ID: z.string().optional(),
  S3_SECRET_ACCESS_KEY: z.string().optional(),
  CDN_BASE_URL: z.string().optional(),

  REVALIDATE_SECRET: z.string().min(16).default('dev-only-revalidate-secret'),
  WEB_INTERNAL_URL: z.string().default('http://localhost:3000'),

  JOB_POLL_MS: z.coerce.number().default(3000),
  JOB_MAX_ATTEMPTS: z.coerce.number().default(6),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
});

export type Env = z.infer<typeof schema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = schema.safeParse(source);
  if (!parsed.success) {
    const msg = parsed.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Invalid environment configuration:\n${msg}`);
  }
  const env = parsed.data;
  assertProductionSafety(env);
  return env;
}

/** Production must never silently use simulated payments, captured email or development secrets. */
export function assertProductionSafety(env: Env): void {
  if (env.APP_ENV !== 'production') return;
  const problems: string[] = [];
  if (env.SESSION_SECRET.startsWith('dev-only')) problems.push('SESSION_SECRET must be set to a strong random value');
  if (env.REVALIDATE_SECRET.startsWith('dev-only')) problems.push('REVALIDATE_SECRET must be set');
  if (env.PAYMENT_PROVIDER === 'mock') problems.push('PAYMENT_PROVIDER=mock is not allowed in production');
  if (env.PAYMENT_PROVIDER === 'razorpay' && (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET || !env.RAZORPAY_WEBHOOK_SECRET))
    problems.push('RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET and RAZORPAY_WEBHOOK_SECRET are required');
  if (env.EMAIL_PROVIDER === 'capture') problems.push('EMAIL_PROVIDER=capture is not allowed in production');
  if (env.EMAIL_PROVIDER === 'emailjs' && (!env.EMAILJS_SERVICE_ID || !env.EMAILJS_PUBLIC_KEY || !env.EMAILJS_PRIVATE_KEY || !env.EMAILJS_TEMPLATE_STAFF))
    problems.push('EMAILJS_SERVICE_ID, EMAILJS_PUBLIC_KEY, EMAILJS_PRIVATE_KEY and EMAILJS_TEMPLATE_STAFF are required');
  if (env.MONGODB_URI.includes('127.0.0.1') || env.MONGODB_URI.includes('localhost')) problems.push('MONGODB_URI points to a local database');
  if (env.STORAGE_DRIVER === 'local') problems.push('STORAGE_DRIVER=local is not suitable for production; configure s3');
  if (problems.length) throw new Error(`Production configuration is unsafe:\n  - ${problems.join('\n  - ')}`);
}

let cached: Env | undefined;
export function env(): Env {
  cached ??= loadEnv();
  return cached;
}
/** Test hook. */
export function resetEnvCache() {
  cached = undefined;
}
