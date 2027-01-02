import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ARTICLES, CATEGORIES, COURSE_GUIDE_PAGES, LANDING_PAGES, PROGRAMMES, SUPPORT_CONTENT, TOPIC_GUIDE_PAGES, cataloguePath, getLandingPage, withSupport } from '@hrri/content';

const cms = vi.hoisted(() => ({ rows: [] as unknown[], faqs: [] as unknown[] }));
vi.mock('server-only', () => ({}));
vi.mock('@/config/app', () => ({ IS_DEMO_MODE: false }));
vi.mock('@/lib/server/config', () => ({ cmsReadSource: () => 'supabase' }));
vi.mock('@/lib/cms/read', async () => {
  const { sameValue } = await import('../../apps/web/src/lib/same-value');
  return {
    sameDocument: (a: object, b: object) => sameValue({ ...a, sortOrder: 0 }, { ...b, sortOrder: 0 }),
    cmsLandingPages: async () => cms.rows,
    cmsCatalogue: async () => ({ categories: CATEGORIES, programmes: PROGRAMMES }),
    cmsArticles: async () => ARTICLES.filter((a) => a.status === 'published'),
    cmsDocs: async (kind: string) => (kind === 'faq' ? cms.faqs : []),
    cmsPage: async () => null,
    cmsSetting: async () => null,
    listEntries: async () => [],
    isDraftPreview: async () => false,
  };
});

import { editableDoc, listBuiltInPages, newFromBuiltIn, pageBlockers, type EntryRow } from '../../apps/web/src/lib/admin/editable';
import { publishBlockers, validateDocument, type ContentKind } from '../../apps/web/src/lib/cms/kinds';
import { publicAnswer } from '../../apps/web/src/lib/cms/public-answer';
import { getGeneralFaqs } from '../../apps/web/src/lib/cms/site-content';
import { applyEntityBlocks, entityBlocks } from '../../apps/web/src/lib/cms/visual/editor-data';
import { validateLayout } from '../../apps/web/src/lib/cms/visual/resolve';
import { entityTemplate } from '../../apps/web/src/lib/cms/visual/templates';
import { BUILT_IN_PAGES, getLanding, type ProgrammeView } from '../../apps/web/src/lib/data';
import { pageLinks } from '../../apps/web/src/lib/page-links';
import { enquiryChoices, toExplorerCard } from '../../apps/web/src/lib/programme-props';

type Doc = Record<string, any>;
const row = (kind: ContentKind, path: string | null, published: unknown = null, published_at: string | null = '2026-12-16T00:00:00Z'): EntryRow => ({ kind, path, status: 'published', published, published_at });
/** The record of a page as the importer writes it. */
const record = ({ status: _s, updatedAt: _u, ...data }: Doc): Doc => ({ sortOrder: 0, featured: false, slug: 'x', ...data });

/** Each page with support text: its kind, its catalogue address and its own record. */
const SUPPORTED = Object.keys(SUPPORT_CONTENT).map((path) => {
  const landing = getLandingPage(path);
  if (landing) return { path, kind: 'landing_page' as const, stored: path, own: record(landing) };
  const stored = cataloguePath(path) ?? path; // a course without a keyword address keeps its catalogue address
  const [, , area, slug] = stored.split('/');
  const own = slug ? PROGRAMMES.find((p) => p.categorySlug === area && p.slug === slug)! : CATEGORIES.find((c) => c.slug === area)!;
  return { path, kind: slug ? ('programme' as const) : ('category' as const), stored, own: record(own) };
});

beforeEach(() => {
  cms.rows = [];
  cms.faqs = [];
});

describe('a guide that has only its built-in text', () => {
  it('opens as a complete draft that can be saved and published', async () => {
    expect(BUILT_IN_PAGES).toEqual(expect.arrayContaining([...COURSE_GUIDE_PAGES, ...TOPIC_GUIDE_PAGES]));
    for (const p of BUILT_IN_PAGES) {
      const doc = newFromBuiltIn(p.path)!;
      expect(validateDocument('landing_page', doc), p.path).toMatchObject({ ok: true });
      expect(publishBlockers('landing_page', doc, true), p.path).toEqual([]);
      expect([doc.path, doc.seo, doc.hero, doc.sections, doc.faqs, doc.related]).toEqual([p.path, p.seo, p.hero, p.sections, p.faqs, p.related]);
    }
    expect(await pageBlockers({ ...row('landing_page', null), status: 'draft', published_at: null }, newFromBuiltIn('/payroll-course')!)).toEqual([]);
    expect(newFromBuiltIn('/blog/digital-marketing-career-scope')).toBeNull();
  });

  it('shows exactly what staff publish, with the approved title and heading, and its built-in text again without the record', async () => {
    const page = getLandingPage('/payroll-course')!;
    const doc = newFromBuiltIn('/payroll-course')!;
    cms.rows = [{ ...doc, updatedAt: '2026-12-30', seo: { ...doc.seo, title: 'Other', h1: 'Other', description: 'Staff description' }, sections: doc.sections.slice(1), faqs: [], related: ['/hr-courses'] }];
    const live = (await getLanding('/payroll-course'))!;
    expect([live.seo.title, live.seo.h1, live.seo.description]).toEqual([page.seo.title, page.seo.h1, 'Staff description']);
    expect([live.sections.length, live.faqs, live.related]).toEqual([page.sections.length - 1, [], ['/hr-courses']]);
    cms.rows = [];
    expect((await getLanding('/payroll-course'))!.sections).toEqual(page.sections);
  });

  it('is listed until its record is published, with a link to a saved draft', async () => {
    const db = (rows: unknown[]) => ({ from: () => ({ select: () => ({ eq: () => ({ limit: async () => ({ data: rows, error: null }) }) }) }) }) as unknown as Parameters<typeof listBuiltInPages>[0];
    const entry = (status: string, path: string | null) => ({ id: `id-${status}`, path, status, content_drafts: { data: { path: '/seo-course' } } });
    const of = async (rows: unknown[]) => (await listBuiltInPages(db(rows)))!.find((p) => p.path === '/seo-course');
    expect(await of([])).toMatchObject({ title: 'SEO Course', entry: null });
    expect(await of([entry('archived', '/seo-course'), entry('draft', null)])).toMatchObject({ entry: { id: 'id-draft', status: 'draft' } });
    expect(await of([entry('published', '/seo-course')])).toBeUndefined();
  });
});

describe('support text on an existing page', () => {
  it('is in the editor once, valid, and stays as saved', () => {
    for (const { path, kind, stored, own } of SUPPORTED) {
      const { doc, filled } = editableDoc(row(kind, stored), own);
      expect([filled, doc.supportInCms], path).toEqual(['support', true]);
      const saved = validateDocument(kind, doc);
      expect(saved, path).toMatchObject({ ok: true });
      const data = (saved as { data: Doc }).data;
      expect(data.supportInCms, path).toBe(true);
      const shown = withSupport(own as any, path) as Doc;
      expect([data.sections, data.faqs, data.related], path).toEqual([(shown.sections as Doc[]).map((s) => ({ bullets: [], ...s })), shown.faqs, shown.related]);
      // Opened again, or shown on the page: nothing is added, also after staff removed everything.
      expect(editableDoc(row(kind, stored), data)).toEqual({ doc: data, filled: null });
      const emptied = { ...data, sections: [], faqs: [], related: [] } as any;
      const { sources } = SUPPORT_CONTENT[path];
      expect(withSupport(emptied, path), path).toEqual({ ...emptied, ...(sources ? { sources } : {}) });
    }
  });

  it('can be edited in the visual editor of course and area pages', () => {
    for (const { path, kind, stored, own } of SUPPORTED.filter((p) => p.kind !== 'landing_page')) {
      const t = entityTemplate(kind)!;
      const { doc } = editableDoc(row(kind, stored), own);
      const blocks = entityBlocks(t, doc);
      expect(blocks.find((b) => b.id === 'more')!.fields.sections, path).toEqual(doc.sections);
      const errors = validateLayout(t, blocks);
      expect(errors, path).toMatchObject({ ok: true });
      blocks.find((b) => b.id === 'more')!.fields = { sections: [], related: ['/hr-courses'] };
      expect(applyEntityBlocks(t, doc, blocks), path).toMatchObject({ supportInCms: true, sections: [], related: ['/hr-courses'] });
    }
  });

  it('leaves records of other pages alone', () => {
    const own = record(PROGRAMMES.find((p) => p.slug === 'global-payroll')!);
    expect(editableDoc(row('programme', '/training/hr/global-payroll'), own)).toEqual({ doc: own, filled: null });
  });
});

describe('a record that is still the first import', () => {
  const old = { ...record(getLandingPage('/hr-courses')!), hero: { eyebrow: '', lead: 'Imported text' } };
  const at = '2026-12-22T00:00:00Z';

  it('opens with the newer text of the website, and cannot replace it by accident', async () => {
    const r = row('landing_page', '/hr-courses', { ...old, sortOrder: 40 }, at);
    const { doc, filled } = editableDoc(r, old);
    expect([filled, doc.hero, doc.slug]).toEqual(['page', getLandingPage('/hr-courses')!.hero, 'x']);
    expect((await pageBlockers(r, old)).join()).toContain('newer text');
    expect(await pageBlockers(r, doc)).toEqual([]);
  });

  it('keeps a draft that staff already changed', () => {
    expect(editableDoc(row('landing_page', '/hr-courses', old, at), { ...old, hero: { eyebrow: '', lead: 'Staff text' } }).doc.hero.lead).toBe('Staff text');
  });
});

describe('addresses and links', () => {
  it('a page with an approved address keeps it', async () => {
    const doc = newFromBuiltIn('/payroll-course')!;
    expect((await pageBlockers(row('landing_page', '/payroll-course', doc, '2026-12-30T00:00:00Z'), { ...doc, path: '/payroll' })).join()).toContain('approved address (/payroll-course)');
    const python = record(PROGRAMMES.find((p) => p.slug === 'python')!);
    expect(await pageBlockers(row('programme', '/training/data-science/python'), python)).toEqual([]);
    expect((await pageBlockers(row('programme', '/training/data-science/python'), { ...python, slug: 'python-2' })).join()).toContain('slug');
    // A page without an approved address can still move.
    expect(await pageBlockers(row('landing_page', '/staff-page', {}, '2026-12-30T00:00:00Z'), { path: '/other-page' })).toEqual([]);
  });

  it('links to guides, courses, areas and site pages by their heading, and refuses links that lead nowhere', async () => {
    expect(await pageLinks(['/payroll-course', '/training/data-science/python', '/practical-hr-training', '/placements', '/placements', '/nowhere', '/blog/digital-marketing-career-scope'])).toEqual([
      { path: '/payroll-course', title: 'Payroll Course' },
      { path: '/python-course-pune', title: 'Python Course in Pune' },
      { path: '/practical-hr-training', title: 'Practical HR Training' },
      { path: '/placements', title: expect.any(String) },
    ]);
    expect((await pageBlockers(row('landing_page', null), { path: '/staff-page', related: ['/hr-courses', '/nowhere'] })).join()).toMatch(/not on the website: \/nowhere\./);
  });

  it('every link of a built-in page leads to a live page', async () => {
    cms.rows = LANDING_PAGES.filter((p) => !BUILT_IN_PAGES.includes(p)); // pages that exist only as CMS records
    const all = [...new Set([...LANDING_PAGES.filter((p) => p.status === 'published').flatMap((p) => p.related ?? []), ...Object.values(SUPPORT_CONTENT).flatMap((x) => x.related ?? [])])];
    expect((await pageLinks(all)).map((l) => l.path)).toEqual(all);
  });
});

it('shows the fee answers without the notes from before launch, wherever they are stored', async () => {
  const q = 'What are the fees?';
  const a = 'Fees depend on the programme, batch and format. Contact the training desk for current training fees.';
  expect((await getGeneralFaqs()).find((f) => f.q === q)!.a).toBe(a);
  cms.faqs = [{ group: 'general', question: q, answer: `${a} This prototype does not publish fees.` }];
  expect(await getGeneralFaqs()).toEqual([{ q, a }]);
  expect(publicAnswer('Ask us. Fees are not published until management approves them for the website.')).toBe('Ask us.');
  expect(publicAnswer('Fees are not published online. Ask us.')).toBe('Fees are not published online. Ask us.');
});

it('browser components get the card and form fields of a programme, not its syllabus or questions', () => {
  const programmes = PROGRAMMES as ProgrammeView[];
  const form = enquiryChoices({ programmes, categories: CATEGORIES });
  expect(form.programmes[0]).toEqual({ code: programmes[0].code, slug: programmes[0].slug, title: programmes[0].title, categorySlug: programmes[0].categorySlug });
  expect(form.categories[0]).toEqual({ slug: CATEGORIES[0].slug, name: CATEGORIES[0].name });
  for (const f of ['modules', 'faqs', 'intro', 'careers', 'sections', 'sourceNotes']) expect(Object.keys(toExplorerCard(programmes[0]))).not.toContain(f);
});
