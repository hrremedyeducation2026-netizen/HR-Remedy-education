import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PRODUCTION_ORIGIN, resolveSiteUrl } from '../../apps/web/src/lib/site';

describe('resolveSiteUrl: localhost never reaches production metadata', () => {
  it('falls back to the production origin on production when unset or local', () => {
    expect(resolveSiteUrl({ VERCEL_ENV: 'production' })).toBe(PRODUCTION_ORIGIN);
    expect(resolveSiteUrl({ VERCEL_ENV: 'production', NEXT_PUBLIC_SITE_URL: 'http://localhost:3000' })).toBe(PRODUCTION_ORIGIN);
    expect(resolveSiteUrl({ ALLOW_INDEXING: 'true', SITE_URL: 'http://127.0.0.1:3000/' })).toBe(PRODUCTION_ORIGIN);
    expect(resolveSiteUrl({ VERCEL_ENV: 'production', NEXT_PUBLIC_SITE_URL: '' , SITE_URL: '' })).toBe(PRODUCTION_ORIGIN);
    expect(resolveSiteUrl({ VERCEL_ENV: 'production', NEXT_PUBLIC_SITE_URL: 'https://hr-remedy-education-git-x.vercel.app' })).toBe(PRODUCTION_ORIGIN);
    expect(resolveSiteUrl({ VERCEL_ENV: 'production', NEXT_PUBLIC_SITE_URL: 'http://www.hrremedy-india.com' })).toBe(PRODUCTION_ORIGIN);
    expect(resolveSiteUrl({ VERCEL_ENV: 'production', NEXT_PUBLIC_SITE_URL: 'http://[::1]:3000' })).toBe(PRODUCTION_ORIGIN);
  });
  it('keeps an explicit public origin and strips the trailing slash', () => {
    expect(resolveSiteUrl({ VERCEL_ENV: 'production', NEXT_PUBLIC_SITE_URL: 'https://www.hrremedy-india.com/' })).toBe(PRODUCTION_ORIGIN);
    expect(resolveSiteUrl({ VERCEL_ENV: 'preview', NEXT_PUBLIC_SITE_URL: 'https://preview.example.test' })).toBe('https://preview.example.test');
  });
  it('stays local in development and previews without indexing', () => {
    expect(resolveSiteUrl({})).toBe('http://localhost:3000');
    expect(resolveSiteUrl({ VERCEL_ENV: 'preview' })).toBe('http://localhost:3000');
  });
});

describe('sitemap static routes', () => {
  it('lists the information pages that were missing', () => {
    const src = readFileSync('apps/web/src/app/sitemap.ts', 'utf8');
    for (const p of ['/placements', '/training-methodology', '/industry-expert-trainers', '/certifications-and-awards', '/leadership']) expect(src).toContain(`'${p}'`);
    expect(src).not.toContain("'/upcoming-batches'");
  });
  it('robots.txt names only the sitemap and does not hide noindex pages from crawlers', () => {
    const src = readFileSync('apps/web/src/app/robots.ts', 'utf8');
    expect(src).not.toMatch(/host:/);
    for (const p of ['/search', '/compare', '/saved', '/login', '/register']) expect(src).not.toContain(`'${p}'`);
  });
});
