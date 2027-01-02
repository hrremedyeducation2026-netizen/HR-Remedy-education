import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ARTICLES, CATEGORIES, COURSE_KEYWORDS, DEPTH_SECTIONS, EXACT_KEYWORD_PAGES, KEYWORD_PAGES, LANDING_PAGES, MOVED_PAGES, PILLAR_PAGES, PILLAR_VARIANT_REDIRECTS, PROGRAMMES, cataloguePath, keywordPath, programmePath, publicPath } from '@hrri/content';

/**
 * The keywords of the HR and clinical research sheets, less the "best institute in India" claim, plus the Baner classroom page. Each owns one page whose slug, H1 and SEO title are
 * the keyword itself (the slug drops "in" before the place name; paths.ts holds the rule).
 */
const TARGETS: Record<string, string> = {
  'post graduate diploma in clinical research': '/post-graduate-diploma-in-clinical-research',
  'pg diploma in clinical research': '/pg-diploma-in-clinical-research',
  'diploma in clinical research': '/diploma-in-clinical-research',
  'clinical research courses': '/clinical-research-courses',
  'clinical research course': '/clinical-research-course',
  'clinical research course in pune': '/clinical-research-course-pune',
  'clinical research institute': '/clinical-research-institute',
  'clinical research courses pune': '/clinical-research-courses-pune',
  'clinical research certification': '/clinical-research-certification',
  'clinical data management course': '/clinical-data-management-course',
  'courses in clinical data management': '/courses-in-clinical-data-management',
  'clinical data management': '/clinical-data-management',
  'clinical data management courses': '/clinical-data-management-courses',
  'pharmacovigilance courses': '/pharmacovigilance-courses',
  'pharmacovigilance certificate course': '/pharmacovigilance-certificate-course',
  'pharmacovigilance course with placement assistance': '/pharmacovigilance-course-with-placement',
  'pharmacovigilance training online': '/pharmacovigilance-training-online',
  'pharmacovigilance courses in pune': '/pharmacovigilance-courses-pune',
  'medical coding classes in pune': '/medical-coding-classes-pune',
  'medical coding course in pune': '/medical-coding-course-pune',
  'medical coding course': '/medical-coding-course',
  'medical coding classes': '/medical-coding-classes',
  'medical coding classes online': '/medical-coding-classes-online',
  'medical coding institute in pune': '/medical-coding-institute-pune',
  'hr training': '/hr-training',
  'hr courses in pune': '/hr-courses-in-pune',
  'hr classes in pune': '/hr-classes-pune',
  'practical hr classes in baner': '/practical-hr-classes-in-baner',
  'hr training courses in pune': '/hr-training-courses-pune',
  'hr training institute in pune': '/hr-training-institute-pune',
  'hr courses pune': '/hr-courses-pune',
  'human resource management courses in pune': '/human-resource-management-courses-pune',
  'hr training in pune': '/hr-training-pune',
  'hr training courses': '/hr-training-courses',
  'hr training online classes': '/hr-training-online-classes',
  'human resource courses': '/human-resource-courses',
  'hr courses': '/hr-courses',
  'hr certification courses': '/hr-certification-courses',
  'hr classes': '/hr-classes',
  'hr certification classes': '/hr-certification-classes',
  'hr certification': '/hr-certification',
  'human resource certification': '/human-resource-certification',
  'human resource classes': '/human-resource-classes',
  'hr course in pune': '/hr-course-pune',
  'pg diploma in hr': '/pg-diploma-in-hr',
  'post graduate diploma in hr': '/post-graduate-diploma-in-hr',
  'pg diploma in human resource': '/pg-diploma-in-human-resource',
  'pg diploma in hrm': '/pg-diploma-in-hrm',
  'pg diploma in human resource management': '/pg-diploma-in-human-resource-management',
  'post graduate diploma in human resource management': '/post-graduate-diploma-in-human-resource-management',
  'hr analytics course': '/hr-analytics-course',
  'hr analytics certification course online': '/hr-analytics-certification-course-online',
  'hr analytics certification': '/hr-analytics-certification',
  'human resource analytics course': '/human-resource-analytics-course',
  'hr audit course in pune': '/hr-audit-course-pune',
  'hr audit course': '/hr-audit-course',
  'hr audit training': '/hr-audit-training',
  'certified hr auditor course': '/certified-hr-auditor-course',
  'clinical research training': '/clinical-research-training',
  'clinical research practical training': '/clinical-research-practical-training',
  'practical clinical research training': '/practical-clinical-research-training',
  'clinical research training in pune': '/clinical-research-training-pune',
  'pg diploma in clinical research in pune': '/pg-diploma-in-clinical-research-pune',
  'clinical trials course': '/clinical-trials-course',
  'clinical data management course in pune': '/clinical-data-management-course-pune',
  'pharmacovigilance course in pune': '/pharmacovigilance-course-pune',
  'medical coding practical training': '/medical-coding-practical-training',
  'regulatory affairs course': '/regulatory-affairs-course',
  'medical writing course': '/medical-writing-course',
  'hr generalist training in pune': '/hr-generalist-training-pune',
  'payroll training in pune': '/payroll-training-pune',
  'global payroll certification': '/global-payroll-certification',
  'compensation and benefits course': '/compensation-and-benefits-course',
  'performance management system training': '/performance-management-system-training',
  'hr business partner certification': '/hr-business-partner-certification',
  'advanced hr certification': '/advanced-hr-certification',
  'clinical research programmes': '/clinical-research-programmes',
};

/** Reworded on 2026-12-26 (the page offers assistance, not placement); the ranking address stays. */
const KEPT_ADDRESS = '/pharmacovigilance-course-with-placement';

const all = [...PILLAR_PAGES, ...KEYWORD_PAGES];
const live = new Set(all.map((p) => p.path));
const owners = new Set([...live, ...LANDING_PAGES.map((p) => p.path), ...Object.values(COURSE_KEYWORDS).map(keywordPath)]);

describe('keyword landing pages', () => {
  it('gives each of the 77 keywords its own page with the exact keyword as slug, H1 and title', () => {
    expect(Object.keys(TARGETS)).toHaveLength(77);
    expect(new Set(Object.values(TARGETS)).size).toBe(77);
    for (const [kw, url] of Object.entries(TARGETS)) {
      const hub = CATEGORIES.find((c) => `/training/${c.slug}` === cataloguePath(url));
      const seo = hub ? hub.seo : LANDING_PAGES.find((p) => p.path === url && p.status === 'published')?.seo;
      expect(seo, kw).toBeDefined();
      expect(seo!.h1.toLowerCase(), kw).toBe(kw);
      expect(seo!.title, kw).toBe(seo!.h1);
      expect(keywordPath(kw), kw).toBe(url === KEPT_ADDRESS ? `${url}-assistance` : url);
    }
  });

  it('keeps the address of the India institute page but not its "best" claim', () => {
    const p = LANDING_PAGES.find((x) => x.path === '/best-clinical-research-institute-india')!;
    expect([p.seo.title, p.seo.h1]).toEqual(['Clinical Research Institute in India', 'Clinical Research Institute in India']);
  });

  it('links the Pune overview and the Baner classroom page to each other', () => {
    const page = (path: string) => LANDING_PAGES.find((x) => x.path === path)!;
    expect(page('/hr-training-pune').related).toContain('/practical-hr-classes-in-baner');
    expect(page('/practical-hr-classes-in-baner').related).toContain('/hr-training-pune');
    expect(page('/practical-hr-classes-in-baner')).toMatchObject({ type: 'location', location: 'pune' });
  });

  it('never redirects a keyword page away, and sends every old address straight to a live page', () => {
    const redirects = [...PILLAR_VARIANT_REDIRECTS, ...MOVED_PAGES];
    const sources = new Set(redirects.map((r) => r.source));
    expect(sources.size).toBe(redirects.length);
    for (const url of Object.values(TARGETS)) expect(sources.has(url), url).toBe(false);
    for (const r of redirects) expect(owners.has(r.destination), r.source).toBe(true);
  });

  it('gives every area, course and article one unique title that is also its H1, and every listed course a published page', () => {
    const pub = <T extends { status: string }>(xs: T[]) => xs.filter((x) => x.status === 'published');
    const pages = [
      ...pub(LANDING_PAGES).map((p) => ({ path: p.path, seo: p.seo })),
      ...pub(CATEGORIES).map((c) => ({ path: publicPath(`/training/${c.slug}`), seo: c.seo })),
      ...pub(PROGRAMMES).map((p) => ({ path: programmePath(p), seo: p.seo })),
      ...pub(ARTICLES).map((a) => ({ path: `/blog/${a.slug}`, seo: a.seo })),
    ];
    for (const p of pages) expect(p.seo.title, p.path).toBe(p.seo.h1);
    for (const f of ['title', 'path'] as const) {
      const vals = pages.map((p) => (f === 'title' ? p.seo.title : p.path).toLowerCase());
      expect(vals.filter((v, i) => vals.indexOf(v) !== i), f).toEqual([]);
    }
    const paths = new Set(pages.map((p) => p.path));
    for (const k of Object.values(COURSE_KEYWORDS)) expect(paths.has(keywordPath(k)), k).toBe(true);
    for (const m of MOVED_PAGES) expect([paths.has(m.source), paths.has(m.destination)], m.source).toEqual([false, true]);
  });

  it('opens every keyword page with the exact keyword and gives it a full page of copy', () => {
    for (const [kw, url] of Object.entries(TARGETS)) {
      const p = LANDING_PAGES.find((x) => x.path === url);
      if (!p) continue; // the area hub is a category page
      expect(p.hero.lead.toLowerCase(), url).toContain(kw);
      const copy = [p.hero.lead, ...p.sections.flatMap((s) => [s.heading, ...s.body, ...(s.bullets ?? [])]), ...p.faqs.flatMap((f) => [f.q, f.a])].join(' ');
      expect(copy.split(/\s+/).length, url).toBeGreaterThanOrEqual(280);
    }
    for (const path of Object.keys(DEPTH_SECTIONS)) expect(Object.values(TARGETS)).toContain(path);
  });

  it('does not reuse body copy between the exact-keyword pages', () => {
    const seen = new Map<string, string>();
    for (const p of EXACT_KEYWORD_PAGES) for (const t of [p.hero.lead, p.seo.description, ...p.faqs.map((f) => f.a)]) {
      expect(seen.get(t), `${p.path}: ${t}`).toBeUndefined();
      seen.set(t, p.path);
    }
  });

  it('keeps the brand out of URL, title, description and H1', () => {
    for (const p of KEYWORD_PAGES) {
      for (const [n, t] of [['path', p.path], ['title', p.seo.title], ['description', p.seo.description], ['h1', p.seo.h1]] as const) expect(t, `${p.path} ${n}`).not.toMatch(/remedy/i);
      expect(p.path).toMatch(/^\/[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });

  it('has unique paths, titles, descriptions, H1s and primary keywords across the whole site', () => {
    for (const f of ['path', 'title', 'description', 'h1', 'primaryKeyword'] as const) {
      const vals = LANDING_PAGES.map((p) => (f === 'path' ? p.path : p.seo[f]).toLowerCase());
      expect(new Set(vals).size, f).toBe(vals.length);
    }
  });

  it('has title and description lengths in range, the keyword in the H1, and a real body', () => {
    for (const p of KEYWORD_PAGES) {
      expect(p.seo.title.length, p.path).toBeLessThanOrEqual(65);
      expect(p.seo.description.length, `${p.path} desc`).toBeGreaterThanOrEqual(120);
      expect(p.seo.description.length, `${p.path} desc`).toBeLessThanOrEqual(160);
      expect(p.seo.h1.toLowerCase(), p.path).toContain(p.seo.primaryKeyword.toLowerCase().split(' ').slice(0, 3).join(' '));
      expect(p.faqs.length, p.path).toBeGreaterThanOrEqual(3);
      expect(p.sections.length, p.path).toBeGreaterThanOrEqual(4);
    }
  });

  it('links only to real published programmes and real pages, and never claims fees, guarantees or placement numbers', () => {
    const slugs = new Set(PROGRAMMES.filter((x) => x.status === 'published').map((x) => x.slug));
    for (const p of KEYWORD_PAGES) {
      for (const s of p.programmeSlugs) expect(slugs.has(s), `${p.path} ${s}`).toBe(true);
      for (const r of p.related ?? []) expect(live.has(r) || LANDING_PAGES.some((l) => l.path === r) || ARTICLES.some((a) => a.status === 'published' && r === `/blog/${a.slug}`) || ['/placements', '/online-training'].includes(r), `${p.path} -> ${r}`).toBe(true);
      expect(JSON.stringify(p)).not.toMatch(/₹|\bRs\.?\s?\d|100% placement|guaranteed (job|placement)|\d+\s?lpa|\d+%/i);
    }
  });
});
