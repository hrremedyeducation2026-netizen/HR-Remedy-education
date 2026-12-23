import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { LANDING_PAGES } from '@hrri/content';

type Rule = { source: string; destination: string; permanent: boolean };
const cmsRows = [
  { source_path: '/hr-training', destination: '/hr-practical-training', status_code: 308 }, // repeats a fixed rule
  { source_path: '/training/hr-training', destination: '/contact', status_code: 308 }, // hijacks a keyword page
  { source_path: '/old-staff-page', destination: '/contact', status_code: 308 },
];

describe('redirect rules in next.config.ts', () => {
  let rules: Rule[] = [];

  beforeAll(async () => {
    vi.stubEnv('DATABASE_PROVIDER', 'supabase');
    vi.stubEnv('CMS_READ_SOURCE', 'supabase');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'test');
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify(cmsRows)));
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

  it('never redirects a published keyword or landing page away', () => {
    const live = new Set(LANDING_PAGES.filter((p) => p.status === 'published').map((p) => p.path));
    for (const r of rules) expect(live.has(r.source), r.source).toBe(false);
  });

  it('keeps ordinary CMS redirects but drops ones that conflict with the fixed rules', () => {
    expect(rules.find((r) => r.source === '/old-staff-page')?.destination).toBe('/contact');
    expect(rules.filter((r) => r.source === '/hr-training').map((r) => r.destination)).toEqual(['/training/hr-training']);
  });
});
