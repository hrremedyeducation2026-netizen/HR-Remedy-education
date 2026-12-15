import path from 'node:path';
import type { NextConfig } from 'next';
import { loadEnvConfig } from '@next/env';

// One .env at the repository root serves the API, worker and web app.
// forceReload is required: Next has already loaded (and cached) env files for apps/web, which would make this call a no-op.
loadEnvConfig(path.resolve(process.cwd(), '../..'), process.env.NODE_ENV !== 'production', { info: () => undefined, error: console.error }, true);

const API_URL = process.env.API_URL ?? process.env.API_PUBLIC_URL ?? 'http://localhost:4000';
const indexable = process.env.ALLOW_INDEXING === 'true';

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
      "img-src 'self' data: blob: https://www.google-analytics.com https://www.googletagmanager.com",
      "font-src 'self'",
      "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://api.razorpay.com https://lumberjack.razorpay.com",
      'frame-src https://api.razorpay.com https://checkout.razorpay.com https://www.youtube-nocookie.com',
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join('; '),
  },
];

const isDemoMode =
  process.env.NEXT_PUBLIC_DEMO_MODE === 'true' ||
  (process.env.NEXT_PUBLIC_DEMO_MODE !== 'false' &&
    (!process.env.NEXT_PUBLIC_USE_LIVE_API || process.env.NEXT_PUBLIC_USE_LIVE_API !== 'true'));

async function loadRedirects() {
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
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ['@hrri/shared', '@hrri/content'],
  trailingSlash: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [360, 480, 640, 768, 1024, 1280, 1600],
    imageSizes: [48, 64, 96, 128, 160, 256, 384],
    remotePatterns: process.env.CDN_BASE_URL ? [new URL(`${process.env.CDN_BASE_URL.replace(/\/$/, '')}/**`)] : [],
    localPatterns: [{ pathname: '/media/**' }, { pathname: '/api/files/**' }],
  },
  experimental: { optimizePackageImports: ['gsap'] },
  async rewrites() {
    if (isDemoMode) return { beforeFiles: [], afterFiles: [], fallback: [] };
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
      { source: '/batches', destination: '/upcoming-batches', permanent: true },
      { source: '/enquiry', destination: '/contact', permanent: true },
      { source: '/find-your-career-path', destination: '/free-student-tools/career-path-finder', permanent: true },
      { source: '/career-explorer', destination: '/free-student-tools/career-path-finder', permanent: true },
      { source: '/about/certifications', destination: '/certifications-and-awards', permanent: true },
      { source: '/about/history', destination: '/leadership', permanent: false },
      { source: '/about/training-methodology', destination: '/training-methodology', permanent: true },
      { source: '/about/industry-expert-trainers', destination: '/industry-expert-trainers', permanent: true },
      { source: '/placement-assistance', destination: '/placements', permanent: true },
      { source: '/student-stories', destination: '/student-success-stories', permanent: true },
    ];
    return [...legacy, ...(await loadRedirects())];
  },
  async headers() {
    const h = [{ source: '/:path*', headers: securityHeaders }];
    if (!indexable) h.push({ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] });
    h.push({ source: '/media/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }] });
    return h;
  },
};

export default config;
