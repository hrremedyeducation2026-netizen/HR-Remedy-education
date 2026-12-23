import path from 'node:path';
import type { NextConfig } from 'next';
import { loadEnvConfig } from '@next/env';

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

async function loadRedirects() {
  if (useSupabase) {
    // Active CMS redirects (read-only, publishable key, public rows only). Redirects added after the
    // build are still honoured at request time by the dynamic routes (lib/cms/redirects.ts).
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!SUPABASE_ORIGIN || !key || process.env.CMS_READ_SOURCE !== 'supabase') return [];
    try {
      const res = await fetch(`${SUPABASE_ORIGIN}/rest/v1/redirects?select=source_path,destination,status_code&active=eq.true&limit=5000`, { headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(5000) });
      if (!res.ok) return [];
      const rows = (await res.json()) as { source_path: string; destination: string; status_code: number }[];
      return rows.map((r) => ({ source: r.source_path, destination: r.destination, permanent: r.status_code === 301 || r.status_code === 308 }));
    } catch {
      return [];
    }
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
      // Keyword variants → one pillar URL per intent (kept in step with PILLAR_VARIANT_REDIRECTS in @hrri/content; unit-tested).
      { source: '/practical-hr-training', destination: '/hr-practical-training', permanent: true },
      { source: '/hr-training', destination: '/training/hr-training', permanent: true },
      { source: '/hr-training-course', destination: '/hr-practical-training', permanent: true },
      { source: '/hr-course', destination: '/hr-practical-training', permanent: true },
      { source: '/clinical-research-training', destination: '/training/clinical-research-training', permanent: true },
      { source: '/clinical-research-practical-training', destination: '/training/clinical-research-practical-training', permanent: true },
      { source: '/practical-clinical-research-training', destination: '/training/practical-clinical-research-training', permanent: true },
      // Synonym and plural variants of the keyword pages (kept in step with KEYWORD_REDIRECTS in @hrri/content; unit-tested).
      { source: '/post-graduate-diploma-in-clinical-research', destination: '/training/post-graduate-diploma-in-clinical-research', permanent: true },
      { source: '/clinical-research-courses-pune', destination: '/training/clinical-research-courses-pune', permanent: true },
      { source: '/courses-in-clinical-data-management', destination: '/training/courses-in-clinical-data-management', permanent: true },
      { source: '/medical-coding-classes-in-pune', destination: '/training/medical-coding-classes-in-pune', permanent: true },
      { source: '/medical-coding-classes', destination: '/training/medical-coding-classes', permanent: true },
      // Pune area pages moved to their exact-keyword address (MOVED_LANDINGS in @hrri/content; unit-tested).
      { source: '/training/hr/pune', destination: '/training/hr-training-in-pune', permanent: true },
      { source: '/training/clinical-research/pune', destination: '/training/clinical-research-training-in-pune', permanent: true },
      // HR keyword variants (HR_KEYWORD_REDIRECTS in @hrri/content).
      { source: '/hr-training-courses', destination: '/training/hr-training-courses', permanent: true },
      { source: '/hr-training-in-pune', destination: '/training/hr-training-in-pune', permanent: true },
      { source: '/hr-courses-pune', destination: '/training/hr-courses-pune', permanent: true },
      { source: '/hr-course-in-pune', destination: '/training/hr-course-in-pune', permanent: true },
      { source: '/hr-classes-in-pune', destination: '/training/hr-classes-in-pune', permanent: true },
      { source: '/hr-training-courses-in-pune', destination: '/training/hr-training-courses-in-pune', permanent: true },
      { source: '/human-resource-management-courses-in-pune', destination: '/training/human-resource-management-courses-in-pune', permanent: true },
      { source: '/human-resource-courses', destination: '/training/human-resource-courses', permanent: true },
      { source: '/hr-classes', destination: '/training/hr-classes', permanent: true },
      { source: '/human-resource-classes', destination: '/training/human-resource-classes', permanent: true },
      { source: '/hr-certification', destination: '/training/hr-certification', permanent: true },
      { source: '/hr-certification-classes', destination: '/training/hr-certification-classes', permanent: true },
      { source: '/human-resource-certification', destination: '/training/human-resource-certification', permanent: true },
      { source: '/post-graduate-diploma-in-hr', destination: '/training/post-graduate-diploma-in-hr', permanent: true },
      { source: '/pg-diploma-in-human-resource', destination: '/training/pg-diploma-in-human-resource', permanent: true },
      { source: '/pg-diploma-in-hrm', destination: '/training/pg-diploma-in-hrm', permanent: true },
      { source: '/pg-diploma-in-human-resource-management', destination: '/training/pg-diploma-in-human-resource-management', permanent: true },
      { source: '/post-graduate-diploma-in-human-resource-management', destination: '/training/post-graduate-diploma-in-human-resource-management', permanent: true },
      { source: '/human-resource-analytics-course', destination: '/training/human-resource-analytics-course', permanent: true },
      { source: '/hr-analytics-certification', destination: '/training/hr-analytics-certification', permanent: true },
      { source: '/hr-audit-training', destination: '/training/hr-audit-training', permanent: true },
      { source: '/certified-hr-auditor-course', destination: '/training/certified-hr-auditor-course', permanent: true },
    ];
    // A CMS redirect may not repeat a rule above, nor take a visitor away from a page a rule above points to.
    const taken = new Set(legacy.flatMap((r) => [r.source, r.destination]));
    return [...legacy, ...(await loadRedirects()).filter((r) => !taken.has(r.source))];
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
