import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CATEGORIES, getLandingPage, PROGRAMMES } from '@hrri/content';

const cms = vi.hoisted(() => ({ rows: [] as unknown[], categories: [] as unknown[], preview: false }));
vi.mock('server-only', () => ({}));
vi.mock('@/config/app', () => ({ IS_DEMO_MODE: false }));
vi.mock('@/lib/server/config', () => ({ cmsReadSource: () => 'supabase' }));
vi.mock('@/lib/cms/read', () => ({
  cmsLandingPages: async () => cms.rows,
  cmsCatalogue: async () => ({ categories: cms.categories, programmes: PROGRAMMES }),
  cmsArticles: async () => [],
  cmsDocs: async () => [],
  cmsPage: async () => null,
  cmsSetting: async () => null,
  isDraftPreview: async () => cms.preview,
}));

import { getCategoryPage, getLanding } from '../../apps/web/src/lib/data';

const repo = getLandingPage('/hr-courses')!;
const row = (updatedAt: string) => ({ ...repo, updatedAt, hero: { ...repo.hero, lead: 'Staff copy' }, seo: { ...repo.seo, title: 'HR Courses: Best Online', h1: 'Best HR Courses', description: 'Staff description' } });

describe('CMS content on exact-keyword pages', () => {
  beforeEach(() => {
    cms.preview = false;
  });

  it('serves the repository page while the imported row is unedited', async () => {
    cms.rows = [row('2026-12-22')];
    expect(await getLanding('/hr-courses')).toEqual(repo);
  });

  it('shows a later staff edit but keeps the exact title and H1', async () => {
    cms.rows = [row('2026-12-24')];
    const p = (await getLanding('/hr-courses'))!;
    expect([p.seo.title, p.seo.h1]).toEqual(['HR Courses', 'HR Courses']);
    expect([p.hero.lead, p.seo.description]).toEqual(['Staff copy', 'Staff description']);
  });

  it('shows the draft in a staff preview, with the exact title and H1', async () => {
    cms.preview = true;
    cms.rows = [row('2026-12-22')];
    const p = (await getLanding('/hr-courses'))!;
    expect([p.hero.lead, p.seo.title]).toEqual(['Staff copy', 'HR Courses']);
  });

  it('leaves other CMS pages alone', async () => {
    cms.rows = [{ ...getLandingPage('/online-training')!, seo: { ...getLandingPage('/online-training')!.seo, title: 'Staff title' } }];
    expect((await getLanding('/online-training'))!.seo.title).toBe('Staff title');
  });

  it('fixes the title and H1 of the clinical research area page only', async () => {
    cms.categories = CATEGORIES.map((c) => ({ ...c, seo: { ...c.seo, title: 'Staff title', h1: 'Staff heading' } }));
    expect((await getCategoryPage('clinical-research'))!.category.seo).toMatchObject({ title: 'Clinical Research Programmes', h1: 'Clinical Research Programmes' });
    expect((await getCategoryPage('hr'))!.category.seo.title).toBe('Staff title');
  });
});
