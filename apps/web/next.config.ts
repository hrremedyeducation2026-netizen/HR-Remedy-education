import path from 'node:path';
import type { NextConfig } from 'next';
import { loadEnvConfig } from '@next/env';
import { COURSE_KEYWORDS, MOVED_PAGES, publicPath } from '../../packages/content/src/paths';

// One .env at the repository root serves the API, worker and web app.
// forceReload is required: Next has already loaded (and cached) env files for apps/web, which would make this call a no-op.
loadEnvConfig(path.resolve(process.cwd(), '../..'), process.env.NODE_ENV !== 'production', { info: () => undefined, error: console.error }, true);

const API_URL = process.env.API_URL ?? process.env.API_PUBLIC_URL ?? 'http://localhost:4000';
const indexable = process.env.ALLOW_INDEXING === 'true';
// Supabase is the data provider unless the legacy Express/MongoDB stack is explicitly selected.
const useSupabase = process.env.DATABASE_PROVIDER !== 'mongodb';
const SUPABASE_ORIGIN = (() => {
  try {
    const u = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? '');
    return u.protocol === 'https:' || u.hostname === '127.0.0.1' || u.hostname === 'localhost' ? u.origin : '';
  } catch {
    return '';
  }
})();

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(self "https://checkout.razorpay.com")' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      // Next.js inline bootstrap + GTM/GA4 + Razorpay checkout. No eval in production.
      `script-src 'self' 'unsafe-inline' ${process.env.NODE_ENV === 'development' ? "'unsafe-eval'" : ''} https://www.googletagmanager.com https://checkout.razorpay.com`,
      "style-src 'self' 'unsafe-inline'",
      `img-src 'self' data: blob: https://www.google-analytics.com https://www.googletagmanager.com ${SUPABASE_ORIGIN}`,
      "font-src 'self'",
      `connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://api.razorpay.com https://lumberjack.razorpay.com ${SUPABASE_ORIGIN}`,
      'frame-src https://api.razorpay.com https://checkout.razorpay.com https://www.youtube-nocookie.com',
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join('; '),
  },
];

// Same rule as src/config/app.ts: opt-in only, never in a Vercel production build.
const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE?.trim().toLowerCase() === 'true' && process.env.VERCEL_ENV !== 'production';

/** Public CMS rows (read-only, publishable key), or null when the CMS is off or cannot be read. */
async function cmsRows<T>(query: string): Promise<T[] | null> {
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!useSupabase || !SUPABASE_ORIGIN || !key || process.env.CMS_READ_SOURCE !== 'supabase') return null;
  try {
    const res = await fetch(`${SUPABASE_ORIGIN}/rest/v1/${query}`, { headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(5000) });
    return res.ok ? ((await res.json()) as T[]) : null;
  } catch {
    return null;
  }
}

/** Public addresses of the courses that the CMS does not publish, or none when the CMS cannot answer. */
async function unpublishedCourses(): Promise<Set<string>> {
  const rows = await cmsRows<{ path: string }>('content_entries?select=path&kind=eq.programme&status=eq.published&limit=1000');
  if (!rows?.length) return new Set();
  const live = new Set(rows.map((r) => publicPath(r.path)));
  return new Set(Object.keys(COURSE_KEYWORDS).filter((p) => p.split('/').length === 4).map(publicPath).filter((p) => !live.has(p)));
}

async function loadRedirects() {
  if (useSupabase) {
    // Active CMS redirects. Redirects added after the build are still honoured at request time by the
    // dynamic routes (lib/cms/redirects.ts).
    const rows = await cmsRows<{ source_path: string; destination: string; status_code: number }>('redirects?select=source_path,destination,status_code&active=eq.true&limit=5000');
    return (rows ?? []).map((r) => ({ source: r.source_path, destination: r.destination, permanent: r.status_code === 301 || r.status_code === 308 }));
  }
  if (isDemoMode) return [];
  // CMS-managed redirects (fetched at build/start). The API may be unavailable during a static build.
  try {
    const res = await fetch(`${API_URL}/api/public/redirects`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return [];
    const { items } = (await res.json()) as { items: { from: string; to: string | null; code: number }[] };
    return items.filter((r) => r.to && r.code !== 410).map((r) => ({ source: r.from, destination: r.to!, permanent: r.code === 301 || r.code === 308 }));
  } catch {
    return [];
  }
}

/** Training areas with a keyword URL: listed one by one below, because the ":cat" rule cannot look up the new address. */
const AREA_PATHS = Object.keys(COURSE_KEYWORDS).filter((p) => /^\/training\/[a-z-]+$/.test(p));

const config: NextConfig = {
  // Inlined from Vercel's always-present VERCEL_ENV so a production build can never be demo mode (src/config/app.ts).
  env: { NEXT_PUBLIC_VERCEL_ENV: process.env.VERCEL_ENV ?? '' },
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ['@hrri/shared', '@hrri/content'],
  trailingSlash: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [360, 480, 640, 768, 1024, 1280, 1600],
    imageSizes: [48, 64, 96, 128, 160, 256, 384],
    remotePatterns: [
      ...(process.env.CDN_BASE_URL ? [new URL(`${process.env.CDN_BASE_URL.replace(/\/$/, '')}/**`)] : []),
      ...(SUPABASE_ORIGIN ? [new URL(`${SUPABASE_ORIGIN}/storage/v1/object/public/**`)] : []),
    ],
    localPatterns: [{ pathname: '/media/**' }, { pathname: '/images/**' }, { pathname: '/api/files/**' }],
  },
  experimental: { optimizePackageImports: ['gsap'] },
  async rewrites() {
    // /api/* is served by this app's own route handlers when Supabase is the provider.
    if (isDemoMode || useSupabase) return { beforeFiles: [], afterFiles: [], fallback: [] };
    return { beforeFiles: [], afterFiles: [{ source: '/api/:path*', destination: `${API_URL}/api/:path*` }], fallback: [] };
  },
  async redirects() {
    const legacy = [
      // Prototype and common legacy paths → canonical "practical training" URLs
      { source: '/courses', destination: '/training', permanent: true },
      { source: '/courses/:path*', destination: '/training', permanent: true },
      { source: '/practical-training', destination: '/training', permanent: true },
      { source: '/practical-training/category/human-resources', destination: '/training/hr', permanent: true },
      { source: '/practical-training/category/pharmaceutical-training', destination: '/training/pharmaceutical', permanent: true },
      ...AREA_PATHS.map((p) => ({ source: p.replace('/training/', '/practical-training/category/'), destination: p, permanent: true })),
      { source: '/practical-training/category/:cat', destination: '/training/:cat', permanent: true },
      { source: '/batches', destination: '/counselling', permanent: true },
      { source: '/enquiry', destination: '/contact', permanent: true },
      { source: '/find-your-career-path', destination: '/free-student-tools/career-path-finder', permanent: true },
      { source: '/career-explorer', destination: '/free-student-tools/career-path-finder', permanent: true },
      { source: '/about/certifications', destination: '/certifications-and-awards', permanent: true },
      { source: '/about/history', destination: '/leadership', permanent: false },
      { source: '/about/training-methodology', destination: '/training-methodology', permanent: true },
      { source: '/about/industry-expert-trainers', destination: '/industry-expert-trainers', permanent: true },
      { source: '/placement-assistance', destination: '/placements', permanent: true },
      { source: '/student-stories', destination: '/student-success-stories', permanent: true },
      // Close keyword variants → the pillar page (kept in step with PILLAR_VARIANT_REDIRECTS in @hrri/content; unit-tested).
      { source: '/hr-training-course', destination: '/hr-practical-training', permanent: true },
      { source: '/hr-course', destination: '/hr-practical-training', permanent: true },
      // Every old address of a page that moved (packages/content/src/paths.ts).
      ...MOVED_PAGES.map((m) => ({ ...m, permanent: true })),
    ].map((r) => ({ ...r, destination: publicPath(r.destination) }));
    // A CMS redirect may not repeat a rule above, nor take a visitor away from a page a rule above points to.
    const taken = new Set(legacy.flatMap((r) => [r.source, r.destination]));
    // A course that is not published is itself redirected by the CMS: send its old addresses straight to that page,
    // so that no visitor or search engine follows two redirects. When the course is published again, the next
    // deployment sends them to the course.
    const [cms, unpublished] = await Promise.all([loadRedirects(), unpublishedCourses()]);
    const next = new Map(cms.filter((r) => r.permanent).map((r) => [publicPath(r.source), publicPath(r.destination)]));
    for (const r of legacy) {
      const to = unpublished.has(r.destination) ? next.get(r.destination) : undefined;
      if (to && !unpublished.has(to) && to !== r.source) r.destination = to;
    }
    return [...legacy, ...cms.filter((r) => !taken.has(r.source)).map((r) => ({ ...r, destination: publicPath(r.destination) }))];
  },
  async headers() {
    const h: { source: string; headers: { key: string; value: string }[]; has?: { type: 'cookie'; key: string }[] }[] = [{ source: '/:path*', headers: securityHeaders }];
    if (!indexable) h.push({ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] });
    h.push({ source: '/media/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }] });
    // Staff draft previews only (Next draft-mode cookie): allow framing by this same origin so the CMS
    // editor can show the real page. Every other response keeps frame-ancestors 'none' / DENY.
    h.push({
      source: '/((?!_next/|api/|admin/).*)',
      has: [{ type: 'cookie', key: '__prerender_bypass' }],
      headers: [
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Content-Security-Policy', value: (securityHeaders.find((x) => x.key === 'Content-Security-Policy')!.value as string).replace("frame-ancestors 'none'", "frame-ancestors 'self'") },
      ],
    });
    // Admin editors may embed same-origin pages (their preview frames). Public pages keep the stricter frame-src.
    h.push({
      source: '/admin/:path*',
      headers: [{ key: 'Content-Security-Policy', value: (securityHeaders.find((x) => x.key === 'Content-Security-Policy')!.value as string).replace('frame-src ', "frame-src 'self' ") }],
    });
    return h;
  },
};

export default config;
