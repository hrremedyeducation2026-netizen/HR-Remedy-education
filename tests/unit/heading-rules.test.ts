import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CATEGORIES, LANDING_PAGES, PROGRAMMES, exactSeo, hasApprovedHeading, publicPath, withoutBrand } from '@hrri/content';
import { headingProblems } from '@hrri/shared';
import { publishBlockers } from '../../apps/web/src/lib/cms/kinds';
import { organizationJsonLd, websiteJsonLd } from '../../apps/web/src/lib/seo';
import { headingChanges, toSql, type Row } from '../../scripts/cms/heading-migration';
import { csvCell, headProblems, parseCsv, toCsv, type Head } from '../../scripts/seo/heading-rules';

const approved = parseCsv(readFileSync('docs/seo/approved-headings.csv', 'utf8'));
const heading = (path: string) => approved.find((r) => r.path === path)?.heading;

describe('approved headings', () => {
  it('has one clean, unique heading for every listed page', () => {
    expect(approved.length).toBeGreaterThan(170);
    for (const r of approved) expect(headingProblems(r.heading), r.path).toEqual([]);
    for (const k of ['path', 'heading'] as const) {
      const all = approved.map((r) => r[k].toLowerCase());
      expect(all.filter((v, i) => all.indexOf(v) !== i), k).toEqual([]);
    }
  });

  // The owner's acceptance list. The wording is typed here on purpose, not read from the website code.
  it.each([
    ['/', 'Professional Training Courses'],
    ['/about', 'About Us'],
    ['/contact', 'Contact Us'],
    ['/hr-training-pune', 'HR Training in Pune'],
    ['/practical-hr-classes-in-baner', 'Practical HR Classes in Baner'],
    ['/hr-courses-in-pune', 'HR Courses in Pune'],
    ['/hr-courses-pune', 'HR Courses Pune'],
    ['/hr-training-institute-pune', 'HR Training Institute in Pune'],
    ['/hr-training-courses-pune', 'HR Training Courses in Pune'],
    ['/hr-generalist-training-pune', 'HR Generalist Training in Pune'],
    ['/human-resource-management-courses-pune', 'Human Resource Management Courses in Pune'],
    ['/pg-diploma-in-hr', 'PG Diploma in HR'],
    ['/pgdhrm-syllabus', 'PGDHRM Syllabus'],
    ['/hr-certification', 'HR Certification'],
    ['/hr-audit-certification', 'HR Audit Certification'],
    ['/human-resource-certification', 'Human Resource Certification'],
    ['/human-resource-classes', 'Human Resource Classes'],
    ['/master-certification-in-compensation-and-benefits', 'Master Certification in Compensation and Benefits'],
    ['/best-clinical-research-institute-india', 'Clinical Research Institute in India'],
    ['/pharmacovigilance-course-with-placement', 'Pharmacovigilance Course with Placement Assistance'],
    ['/blog/what-does-an-hr-generalist-do', 'What Does an HR Generalist Do?'],
    ['/free-student-tools/career-roadmap', 'Career Roadmap Generator'],
  ])('%s is "%s"', (path, text) => expect(heading(path)).toBe(text));

  it('covers every published page of the content registry, with the same wording', () => {
    const pages = [
      ...LANDING_PAGES.filter((p) => p.status === 'published').map((p) => ({ path: p.path, seo: exactSeo(p.path, p.seo) })),
      ...CATEGORIES.filter((c) => c.status === 'published').map((c) => ({ path: publicPath(`/training/${c.slug}`), seo: exactSeo(`/training/${c.slug}`, c.seo) })),
      ...PROGRAMMES.filter((p) => p.status === 'published').map((p) => ({ path: publicPath(`/training/${p.categorySlug}/${p.slug}`), seo: p.seo })),
    ];
    const published = pages.filter((p) => PROGRAMMES.some((x) => x.status === 'published' && publicPath(`/training/${x.categorySlug}`) === p.path) || !CATEGORIES.some((c) => publicPath(`/training/${c.slug}`) === p.path));
    for (const p of published) expect([p.path, p.seo.title, p.seo.h1]).toEqual([p.path, heading(p.path), heading(p.path)]);
  });
});

describe('withoutBrand', () => {
  it.each([
    ['HR Audit Training | HR Remedy India', 'HR Audit Training'],
    ['HR Audit Training – HR Remedy India Education', 'HR Audit Training'],
    ['HR Audit Training — HR Remedy India | HR Remedy India Education', 'HR Audit Training'],
    ['HR Remedy India: HR Audit Training', 'HR Audit Training'],
    ['HR Audit Training·HR  Remedy', 'HR Audit Training'],
  ])('cleans "%s"', (from, to) => expect(withoutBrand(from)).toBe(to));
  it.each(['End-to-End Payroll Training', 'HR Business Partner (HRBP)', 'C++ Training', 'Start-up India 2026-27', 'HR Training in Pune – Practical HR Classes in Baner', 'HR Remedy India'])('leaves "%s" alone', (s) => expect(withoutBrand(s)).toBe(s));
});

describe('headingProblems', () => {
  it.each([
    ['HR Training in Pune | HR Remedy India', 'company name'],
    ['HR Remedy India', 'company name'],
    ['HR Training in Pune – Practical HR Classes in Baner', 'second phrase after a divider'],
    ['HR Training in Pune — Classes', 'second phrase after a divider'],
    ['HR Training in Pune ‒ Classes', 'second phrase after a divider'],
    ['HR Training in Pune|Classes', 'second phrase after a divider'],
    ['HR Training in Pune –', 'leftover divider'],
    ['HR Training &ndash; Pune', 'HTML entity'],
    ['{siteName} training', 'unfilled placeholder'],
    ['Home', 'generic fallback'],
    [' ', 'empty'],
  ])('refuses "%s"', (s, problem) => expect(headingProblems(s)).toContain(problem));
  it.each(['End-to-End Payroll Training', 'HR Business Partner (HRBP)', 'C++ Training', 'AI / ML Training', 'What Does an HR Generalist Do?', 'Batches 2026-27', 'Placements & Career Support', 'Certifications, Awards and Recognition'])('accepts "%s"', (s) => expect(headingProblems(s)).toEqual([]));
});

describe('publishing in the CMS', () => {
  const doc = (title: string, h1: string) => ({ title: 'Course', seo: { title, h1, description: 'Text' } });
  it('stops a new page with a second phrase, the company name or two different headings', () => {
    expect(publishBlockers('landing_page', doc('HR Course – Classes', 'HR Course – Classes')).join()).toMatch(/one clean phrase/);
    expect(publishBlockers('landing_page', doc('HR Course | HR Remedy India', '')).length).toBe(1);
    expect(publishBlockers('landing_page', doc('HR Course', 'HR Class')).join()).toMatch(/the same/);
    expect(publishBlockers('landing_page', doc('HR Course', 'HR Course'))).toEqual([]);
  });
  it('lets staff publish text edits on a page whose heading is set in the code', () => {
    expect([hasApprovedHeading('/training/hr/payroll'), hasApprovedHeading('/training/hr-training'), hasApprovedHeading('/staff-page'), hasApprovedHeading(null)]).toEqual([true, true, false, false]);
    expect(publishBlockers('programme', doc('Payroll | HR Remedy India', 'Payroll Course'), true)).toEqual([]);
  });
});

describe('heading audit', () => {
  const head = (over: Partial<Head> = {}): Head => ({ titles: ['HR Courses'], h1s: ['HR Courses'], h1Total: 1, titleInHead: true, ogTitles: ['HR Courses'], twitterTitles: ['HR Courses'], canonicals: [], robots: '', schemaNames: [], ...over });
  it('passes a clean page and names each difference', () => {
    expect(headProblems('server', head(), 'HR Courses')).toEqual([]);
    expect(headProblems('server', head({ titles: ['HR Courses | HR Remedy India'] }), 'HR Courses')).toHaveLength(1);
    expect(headProblems('server', head({ h1s: [], h1Total: 1 }), 'HR Courses')).toHaveLength(1);
    expect(headProblems('server', head({ titles: ['HR Courses', 'HR Courses'], schemaNames: ['Old'] }), 'HR Courses')).toHaveLength(2);
  });
  it('reads back what it writes and never emits a spreadsheet formula', () => {
    expect(parseCsv(toCsv(['a', 'b'], [{ a: 'x, "y"', b: '1\n2' }]))).toEqual([{ a: 'x, "y"', b: '1\n2' }]);
    expect(csvCell('=1+1')).toBe("'=1+1");
  });
});

describe('stored CMS headings (dry run)', () => {
  const row = (over: Partial<Row>): Row => ({ id: '00000000-0000-4000-8000-000000000001', kind: 'landing_page', slug: 'x', path: '/training/hr/pune', published_version: 3, published: { seo: { title: "HR Training in Pune – Learner's Classes", h1: 'HR Training in Pune' } }, ...over });
  const list = new Map([['/hr-training-pune', 'HR Training in Pune']]);
  it('lists only the fields that differ, by row id and version', () => {
    expect(headingChanges([row({})], list)).toEqual([{ id: row({}).id, kind: 'landing_page', path: '/hr-training-pune', version: 3, field: 'seo.title', before: "HR Training in Pune – Learner's Classes", after: 'HR Training in Pune' }]);
    expect(headingChanges([row({ published: { seo: { title: 'HR Training in Pune', h1: 'HR Training in Pune' } } }), row({ path: null })], list)).toEqual([]);
  });
  it('writes SQL that checks the old value and version, and a rollback that swaps them', () => {
    const changes = headingChanges([row({})], list);
    expect(toSql(changes)).toContain(`('${row({}).id}', 3, '{seo,title}', 'HR Training in Pune – Learner''s Classes', 'HR Training in Pune')`);
    expect(toSql(changes, true)).toContain(`('${row({}).id}', 3, '{seo,title}', 'HR Training in Pune', 'HR Training in Pune – Learner''s Classes')`);
  });
});

it('keeps the company in the site identity', () => {
  expect(websiteJsonLd().name).toBe('HR Remedy India Education');
  expect(organizationJsonLd()).toMatchObject({ name: 'HR Remedy India Education', alternateName: 'HR Remedy India' });
});
