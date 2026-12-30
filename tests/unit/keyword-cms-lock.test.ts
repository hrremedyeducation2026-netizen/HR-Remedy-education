import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CATEGORIES, getLandingPage, PROGRAMMES, SUPPORT_CONTENT } from '@hrri/content';

const cms = vi.hoisted(() => ({ rows: [] as unknown[], categories: [] as unknown[], programmes: [] as unknown[], preview: false }));
vi.mock('server-only', () => ({}));
vi.mock('@/config/app', () => ({ IS_DEMO_MODE: false }));
vi.mock('@/lib/server/config', () => ({ cmsReadSource: () => 'supabase' }));
vi.mock('@/lib/cms/read', () => ({
  cmsLandingPages: async () => cms.rows,
  cmsCatalogue: async () => ({ categories: cms.categories, programmes: cms.programmes }),
  cmsArticles: async () => [],
  cmsDocs: async () => [],
  cmsPage: async () => null,
  cmsSetting: async () => null,
  isDraftPreview: async () => cms.preview,
}));

import { getCatalogue, getCategoryPage, getLanding, getProgrammePage } from '../../apps/web/src/lib/data';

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
    cms.rows = [{ ...row('2026-12-22'), draft: true }];
    const p = (await getLanding('/hr-courses'))!;
    expect([p.hero.lead, p.seo.title]).toEqual(['Staff copy', 'HR Courses']);
    // An unedited import shows what visitors see, in a preview too.
    cms.rows = [row('2026-12-22')];
    expect(await getLanding('/hr-courses')).toEqual(repo);
  });

  it('serves a row saved at an old address from the current one, with its staff copy and the exact title and H1', async () => {
    const pune = getLandingPage('/data-science-course-pune')!;
    cms.rows = [{ ...pune, path: '/training/data-science/pune', hero: { ...pune.hero, lead: 'Staff copy' }, seo: { ...pune.seo, title: 'Best Course', h1: 'Best Course' }, related: ['/training/hr'] }];
    const p = (await getLanding('/data-science-course-pune'))!;
    expect([p.seo.title, p.seo.h1, p.hero.lead]).toEqual(['Data Science Course in Pune', 'Data Science Course in Pune', 'Staff copy']);
    expect(p.related).toEqual(['/practical-hr-training']);
    expect(await getLanding('/training/data-science/pune')).toBeNull();
  });

  it('adds the support text once, after the staff copy', async () => {
    const pharma = getLandingPage('/pharma-courses-pune')!;
    const support = SUPPORT_CONTENT['/pharma-courses-pune'];
    const added = support.sections![0].heading;
    const staff = { heading: 'Staff section', body: ['Staff text'] };
    for (const sections of [[staff], [staff, ...support.sections!]]) {
      cms.rows = [{ ...pharma, updatedAt: '2027-01-05', sections, faqs: [] }];
      const headings = (await getLanding('/pharma-courses-pune'))!.sections.map((s) => s.heading);
      expect(headings[0]).toBe('Staff section');
      expect(headings.filter((h) => h === added)).toHaveLength(1);
    }
  });

  it('serves a new keyword page that has no CMS row, and the staff copy once it has one', async () => {
    const page = getLandingPage('/payroll-course')!;
    cms.rows = [];
    expect((await getLanding('/payroll-course'))!.hero).toEqual(page.hero);
    cms.rows = [{ ...page, updatedAt: '2027-01-05', hero: { ...page.hero, lead: 'Staff copy' } }];
    expect((await getLanding('/payroll-course'))!.hero.lead).toBe('Staff copy');
  });

  it('uses the heading of a page created in the CMS as its title too, without the company name', async () => {
    cms.rows = [{ ...repo, path: '/staff-page', seo: { ...repo.seo, title: 'Staff title', h1: 'Staff heading | HR Remedy India' } }];
    expect((await getLanding('/staff-page'))!.seo).toMatchObject({ title: 'Staff heading', h1: 'Staff heading' });
  });

  it('fixes the title and H1 of area and course pages', async () => {
    cms.categories = CATEGORIES.map((c) => ({ ...c, seo: { ...c.seo, title: 'Staff title', h1: 'Staff heading' } }));
    cms.programmes = PROGRAMMES.map((p) => ({ ...p, seo: { ...p.seo, title: 'Staff title', h1: 'Staff heading' } }));
    expect((await getCategoryPage('clinical-research'))!.category.seo).toMatchObject({ title: 'Clinical Research Programmes', h1: 'Clinical Research Programmes' });
    expect((await getProgrammePage('data-science', 'python'))!.programme.seo).toMatchObject({ title: 'Python Course in Pune', h1: 'Python Course in Pune' });
  });

  it('lists no training area without a programme', async () => {
    cms.categories = [CATEGORIES.find((c) => c.slug === 'hr')!, { ...CATEGORIES[0], slug: 'hr-copy' }];
    cms.programmes = PROGRAMMES.filter((p) => p.categorySlug === 'hr');
    expect((await getCatalogue()).categories.map((c) => c.slug)).toEqual(['hr']);
    expect(await getCategoryPage('hr-copy')).toBeNull();
  });
});
