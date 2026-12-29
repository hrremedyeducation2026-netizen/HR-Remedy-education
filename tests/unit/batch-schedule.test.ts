import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CATEGORIES, getLandingPage, LANDING_PAGES, PROGRAMMES, ARTICLES } from '@hrri/content';

/** Older text, as it can still stand in the CMS. The public pages leave the length of two programmes to the training desk. */
const cms = vi.hoisted(() => ({ landings: [] as unknown[], programmes: [] as unknown[], categories: [] as unknown[], articles: [] as unknown[], people: null as unknown }));
vi.mock('server-only', () => ({}));
vi.mock('@/config/app', () => ({ IS_DEMO_MODE: false }));
vi.mock('@/lib/server/config', () => ({ cmsReadSource: () => 'supabase' }));
vi.mock('@/lib/cms/read', () => ({
  cmsLandingPages: async () => cms.landings,
  cmsCatalogue: async () => ({ categories: cms.categories, programmes: cms.programmes }),
  cmsArticles: async () => cms.articles,
  cmsDocs: async () => [],
  cmsPage: async () => null,
  cmsSetting: async () => null,
  listEntries: async (kind: string) => (kind === 'setting' && cms.people ? [{ slug: 'shared-people', data: cms.people }] : []),
  isDraftPreview: async () => false,
}));

import { BATCH_SCHEDULE } from '../../apps/web/src/lib/batch-schedule';
import { getMilestones } from '../../apps/web/src/lib/cms/site-content';
import { getArticleBySlug, getCatalogue, getLanding, getProgrammePage, SITE_PROGRAMMES } from '../../apps/web/src/lib/data';
import { MILESTONES_COPY } from '../../apps/web/src/lib/proto/milestones';

const FIGURE = /\b(?:9|nine)[ -]months?\b|\b100\+ hours\b/i;
const STORED = '9 months (as published on the official page)';
const diploma = PROGRAMMES.find((p) => p.slug === 'pg-diploma-hrm')!;
const other = PROGRAMMES.find((p) => p.slug === 'pg-diploma-clinical-research')!;

describe('a programme whose length depends on the batch', () => {
  beforeEach(() => {
    cms.categories = CATEGORIES;
    cms.programmes = [
      { ...diploma, duration: STORED, intro: [...diploma.intro, 'A nine-month diploma after graduation.'], faqs: [{ q: 'Is the diploma 9 months long?', a: 'It runs for 9 months.' }], modules: [{ title: '9 months', items: ['9 months', 'Core HR'] }], summary: 'A nine-month HR diploma.' },
      { ...PROGRAMMES.find((p) => p.slug === 'generalist')!, status: 'published', duration: '100+ hours of learning' },
      { ...other, duration: '9 months (as published)' },
    ];
    cms.landings = [];
    cms.articles = [];
    cms.people = null;
  });

  it('shows no figure from an older CMS record, on the page or in the catalogue', async () => {
    const { programme } = (await getProgrammePage('hr', 'pg-diploma-hrm'))!;
    expect(programme.duration).toBe('');
    expect(JSON.stringify(programme)).not.toMatch(FIGURE);
    expect(programme.intro).toHaveLength(diploma.intro.length);
    expect(programme.faqs[0]).toEqual({ q: 'How long is the programme?', a: BATCH_SCHEDULE });
    expect(programme.modules).toEqual([{ title: 'Batch schedule', items: ['Core HR'] }]); // a button or heading always has a name
    expect(programme.summary).toBe('A HR diploma.');
    const { programmes } = await getCatalogue();
    expect(JSON.stringify(programmes.filter((p) => p.categorySlug === 'hr'))).not.toMatch(FIGURE);
    expect(JSON.stringify(SITE_PROGRAMMES)).not.toMatch(FIGURE);
  });

  it('keeps the length of every other programme, whatever it is', async () => {
    expect((await getCatalogue()).programmes.find((p) => p.slug === other.slug)?.duration).toBe('9 months');
    for (const p of SITE_PROGRAMMES.filter((x) => !['pg-diploma-hrm', 'generalist'].includes(x.slug))) {
      const stored = PROGRAMMES.find((x) => x.slug === p.slug && x.categorySlug === p.categorySlug)!.duration;
      expect(p.duration ? stored!.startsWith(p.duration) : !stored, p.slug).toBe(true);
    }
  });

  it('shows another length as soon as staff publish it, and leaves the stored record alone', async () => {
    expect(diploma.duration).toBe(STORED);
    cms.programmes = [{ ...diploma, duration: '12 weeks' }];
    expect((await getProgrammePage('hr', 'pg-diploma-hrm'))!.programme.duration).toBe('12 weeks');
  });

  it('keeps the rest of a sentence on an HR page or article, and leaves other areas untouched', async () => {
    const page = getLandingPage('/hr-training-pune')!;
    const long = 'A short course or a nine-month diploma.';
    cms.landings = [
      { ...page, sections: [{ heading: 'Options', body: ['Compare the options below. ' + long], bullets: ['The course covers payroll and labour laws in 100+ hours of learning', 'A 9 month diploma'] }] },
      { ...LANDING_PAGES.find((p) => p.categorySlug === 'digital-marketing')!, updatedAt: '2030-01-01', sections: [{ heading: 'Plan', body: [long] }] },
    ];
    const hr = (await getLanding('/hr-training-pune'))!;
    expect(hr.sections[0]).toEqual({ heading: 'Options', body: ['Compare the options below.'], bullets: ['The course covers payroll and labour laws'] });
    const dm = (await getLanding((cms.landings[1] as { path: string }).path))!;
    expect(dm.sections[0].body).toEqual([long]);

    const article = ARTICLES.find((a) => a.slug === 'what-does-an-hr-generalist-do')!;
    cms.articles = [{ ...article, body: [{ heading: 'Training', paragraphs: ['It covers payroll and labour law basics, and is published as 100+ hours of learning.'] }] }];
    expect((await getArticleBySlug(article.slug))!.body[0].paragraphs).toEqual(['It covers payroll and labour law basics.']);
  });
});

describe('company milestones', () => {
  it('are one list for both pages: confirmed ones only, without the editors’ notes', async () => {
    const list = await getMilestones();
    expect(MILESTONES_COPY.items.some((m) => m.confirm)).toBe(true);
    expect(list.map((m) => m.title)).toEqual(MILESTONES_COPY.items.filter((m) => !m.confirm).map((m) => m.title));
    for (const m of list) expect(Object.keys(m)).toEqual(['year', 'title', 'text']);
  });
});
