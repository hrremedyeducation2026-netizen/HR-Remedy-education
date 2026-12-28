import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { CATEGORIES, COURSE_KEYWORDS, keywordPath, LANDING_PAGES, PROGRAMMES, programmePath, publicPath } from '@hrri/content';

type Rule = { source: string; destination: string; permanent: boolean };
const cmsRows = [
  { source_path: '/training/hr-training', destination: '/hr-practical-training', status_code: 308 }, // repeats a fixed rule
  { source_path: '/hr-training', destination: '/contact', status_code: 308 }, // hijacks a keyword page
  { source_path: '/old-staff-page', destination: '/contact', status_code: 308 },
  { source_path: '/old-payroll-page', destination: '/training/hr/payroll', status_code: 308 }, // saved before the page moved
  { source_path: '/hr-generalist-practical-training', destination: '/practical-hr-training', status_code: 308 }, // a course that is not published
  { source_path: '/hr-audit-certification', destination: '/contact', status_code: 308 }, // left over from a course that is published
];
const UNPUBLISHED = '/training/hr/generalist';
const publishedCourses = Object.keys(COURSE_KEYWORDS).filter((p) => p.split('/').length === 4 && p !== UNPUBLISHED).map((path) => ({ path }));

describe('redirect rules in next.config.ts', () => {
  let rules: Rule[] = [];

  beforeAll(async () => {
    vi.stubEnv('DATABASE_PROVIDER', 'supabase');
    vi.stubEnv('CMS_READ_SOURCE', 'supabase');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'test');
    vi.stubGlobal('fetch', async (url: string) => new Response(JSON.stringify(url.includes('/content_entries?') ? publishedCourses : cmsRows)));
    vi.doMock('@next/env', () => ({ loadEnvConfig: () => undefined }));
    const config = (await import('../../apps/web/next.config')).default;
    rules = (await config.redirects!()) as Rule[];
    return () => vi.unstubAllGlobals();
  });
  afterEach(() => vi.unstubAllEnvs());

  it('has one destination per source, and no chain or loop', () => {
    const sources = rules.map((r) => r.source);
    expect(new Set(sources).size).toBe(sources.length);
    // /upcoming-batches is a page that redirects to /counselling, so pointing a rule at it would be a chain.
    for (const r of rules) expect([...sources, '/upcoming-batches'], r.source).not.toContain(r.destination);
  });

  it('never redirects a published landing, area or course page away', () => {
    const published = <T extends { status: string }>(xs: T[]) => xs.filter((x) => x.status === 'published');
    const live = new Set([...published(LANDING_PAGES).map((p) => p.path), ...published(CATEGORIES).map((c) => publicPath(`/training/${c.slug}`)), ...published(PROGRAMMES).map(programmePath)]);
    for (const r of rules) expect(live.has(r.source), r.source).toBe(false);
  });

  it('sends every old address of an unpublished course straight to the page the CMS chose for it', () => {
    const course = publicPath(UNPUBLISHED);
    const old = rules.filter((r) => ['/training/generalist', UNPUBLISHED].includes(r.source));
    expect(old.map((r) => r.destination)).toEqual(['/practical-hr-training', '/practical-hr-training']);
    expect(old.every((r) => r.permanent)).toBe(true);
    expect(rules.some((r) => r.destination === course)).toBe(false);
    // The course address itself is decided at request time, so the course shows as soon as it is published again.
    expect(rules.some((r) => r.source === course)).toBe(false);
  });

  it('keeps the old addresses of a published course on the course, whatever redirect the CMS still holds', () => {
    const course = publicPath('/training/hr/audit');
    expect(rules.find((r) => r.source === '/training/hr/audit')?.destination).toBe(course);
  });

  it('sends a course address without its area to the course, and never shadows a training area', () => {
    expect(rules.find((r) => r.source === '/training/ai-in-hr')?.destination).toBe('/ai-in-hr-training');
    for (const c of CATEGORIES) {
      const path = `/training/${c.slug}`;
      const keyword = COURSE_KEYWORDS[path];
      expect(rules.find((r) => r.source === path)?.destination, path).toBe(keyword && keywordPath(keyword));
    }
  });

  it('keeps ordinary CMS redirects but drops ones that conflict with the fixed rules', () => {
    expect(rules.find((r) => r.source === '/old-staff-page')?.destination).toBe('/contact');
    expect(rules.find((r) => r.source === '/old-payroll-page')?.destination).toBe('/master-certification-in-advanced-payroll-management');
    expect(rules.filter((r) => r.source === '/training/hr-training').map((r) => r.destination)).toEqual(['/hr-training']);
    expect(rules.some((r) => r.source === '/hr-training')).toBe(false);
  });
});
