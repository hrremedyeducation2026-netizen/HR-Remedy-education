import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { CATEGORIES, DEPTH_SECTIONS, EXACT_KEYWORD_PAGES, KEYWORD_PAGES, KEYWORD_REDIRECTS, LANDING_PAGES, MOVED_LANDINGS, PILLAR_PAGES, PILLAR_VARIANT_REDIRECTS, PROGRAMMES } from '@hrri/content';

/**
 * The 77 keywords of the HR (40) and clinical research (37) sheets. Each owns one page whose slug, H1 and SEO title are
 * the keyword itself. The one exception is the area hub, whose address is the parent of every course page.
 */
const TARGETS: Record<string, string> = {
  'post graduate diploma in clinical research': '/training/post-graduate-diploma-in-clinical-research',
  'pg diploma in clinical research': '/pg-diploma-in-clinical-research',
  'diploma in clinical research': '/diploma-in-clinical-research',
  'clinical research courses': '/clinical-research-courses',
  'clinical research course': '/clinical-research-course',
  'clinical research course in pune': '/clinical-research-course-in-pune',
  'clinical research institute': '/clinical-research-institute',
  'clinical research courses pune': '/training/clinical-research-courses-pune',
  'best clinical research institute in india': '/best-clinical-research-institute-in-india',
  'clinical research certification': '/clinical-research-certification',
  'clinical data management course': '/clinical-data-management-course',
  'courses in clinical data management': '/training/courses-in-clinical-data-management',
  'clinical data management': '/clinical-data-management',
  'clinical data management courses': '/clinical-data-management-courses',
  'pharmacovigilance courses': '/pharmacovigilance-courses',
  'pharmacovigilance certificate course': '/pharmacovigilance-certificate-course',
  'pharmacovigilance course with placement': '/pharmacovigilance-course-with-placement',
  'pharmacovigilance training online': '/pharmacovigilance-training-online',
  'pharmacovigilance courses in pune': '/pharmacovigilance-courses-in-pune',
  'medical coding classes in pune': '/training/medical-coding-classes-in-pune',
  'medical coding course in pune': '/medical-coding-course-in-pune',
  'medical coding course': '/medical-coding-course',
  'medical coding classes': '/training/medical-coding-classes',
  'medical coding classes online': '/medical-coding-classes-online',
  'medical coding institute in pune': '/medical-coding-institute-in-pune',
  'hr training': '/training/hr-training',
  'hr courses in pune': '/hr-courses-in-pune',
  'hr classes in pune': '/training/hr-classes-in-pune',
  'hr training courses in pune': '/training/hr-training-courses-in-pune',
  'hr training institute in pune': '/hr-training-institute-in-pune',
  'hr courses pune': '/training/hr-courses-pune',
  'human resource management courses in pune': '/training/human-resource-management-courses-in-pune',
  'hr training in pune': '/training/hr-training-in-pune',
  'hr training courses': '/training/hr-training-courses',
  'hr training online classes': '/hr-training-online-classes',
  'human resource courses': '/training/human-resource-courses',
  'hr courses': '/hr-courses',
  'hr certification courses': '/hr-certification-courses',
  'hr classes': '/training/hr-classes',
  'hr certification classes': '/training/hr-certification-classes',
  'hr certification': '/training/hr-certification',
  'human resource certification': '/training/human-resource-certification',
  'human resource classes': '/training/human-resource-classes',
  'hr course in pune': '/training/hr-course-in-pune',
  'pg diploma in hr': '/pg-diploma-in-hr',
  'post graduate diploma in hr': '/training/post-graduate-diploma-in-hr',
  'pg diploma in human resource': '/training/pg-diploma-in-human-resource',
  'pg diploma in hrm': '/training/pg-diploma-in-hrm',
  'pg diploma in human resource management': '/training/pg-diploma-in-human-resource-management',
  'post graduate diploma in human resource management': '/training/post-graduate-diploma-in-human-resource-management',
  'hr analytics course': '/hr-analytics-course',
  'hr analytics certification course online': '/hr-analytics-certification-course-online',
  'hr analytics certification': '/training/hr-analytics-certification',
  'human resource analytics course': '/training/human-resource-analytics-course',
  'hr audit course in pune': '/hr-audit-course-in-pune',
  'hr audit course': '/hr-audit-course',
  'hr audit training': '/training/hr-audit-training',
  'certified hr auditor course': '/training/certified-hr-auditor-course',
  'clinical research training': '/training/clinical-research-training',
  'clinical research practical training': '/training/clinical-research-practical-training',
  'practical clinical research training': '/training/practical-clinical-research-training',
  'clinical research training in pune': '/training/clinical-research-training-in-pune',
  'pg diploma in clinical research in pune': '/training/pg-diploma-in-clinical-research-in-pune',
  'clinical trials course': '/training/clinical-trials-course',
  'clinical data management course in pune': '/training/clinical-data-management-course-in-pune',
  'pharmacovigilance course in pune': '/training/pharmacovigilance-course-in-pune',
  'medical coding practical training': '/training/medical-coding-practical-training',
  'regulatory affairs course': '/training/regulatory-affairs-course',
  'medical writing course': '/training/medical-writing-course',
  'hr generalist training in pune': '/training/hr-generalist-training-in-pune',
  'payroll training in pune': '/training/payroll-training-in-pune',
  'global payroll certification': '/training/global-payroll-certification',
  'compensation and benefits course': '/training/compensation-and-benefits-course',
  'performance management system training': '/training/performance-management-system-training',
  'hr business partner certification': '/training/hr-business-partner-certification',
  'advanced hr certification': '/training/advanced-hr-certification',
  'clinical research programmes': '/training/clinical-research',
};

const all = [...PILLAR_PAGES, ...KEYWORD_PAGES];
const live = new Set(all.map((p) => p.path));
// A keyword may also be owned by an existing area page such as /training/hr/pune.
const owners = new Set([...live, ...LANDING_PAGES.map((p) => p.path)]);

describe('keyword landing pages', () => {
  it('gives each of the 77 keywords its own page with the exact keyword as slug, H1 and title', () => {
    expect(Object.keys(TARGETS)).toHaveLength(77);
    expect(new Set(Object.values(TARGETS)).size).toBe(77);
    for (const [kw, url] of Object.entries(TARGETS)) {
      const hub = CATEGORIES.find((c) => `/training/${c.slug}` === url);
      const seo = hub ? hub.seo : LANDING_PAGES.find((p) => p.path === url && p.status === 'published')?.seo;
      expect(seo, kw).toBeDefined();
      expect(seo!.h1.toLowerCase(), kw).toBe(kw);
      expect(seo!.title, kw).toBe(seo!.h1);
      if (!hub) expect(url.split('/').pop(), kw).toBe(kw.replace(/ /g, '-'));
    }
  });

  it('never redirects a keyword page away, and sends every old address straight to a live page', () => {
    const redirects = [...KEYWORD_REDIRECTS, ...PILLAR_VARIANT_REDIRECTS, ...MOVED_LANDINGS];
    const sources = new Set(redirects.map((r) => r.source));
    expect(sources.size).toBe(redirects.length);
    for (const url of Object.values(TARGETS)) expect(sources.has(url), url).toBe(false);
    for (const r of redirects) expect(owners.has(r.destination), r.source).toBe(true);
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
      expect(p.path).toMatch(/^(\/training)?\/[a-z0-9]+(-[a-z0-9]+)*$/);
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
      for (const r of p.related ?? []) expect(live.has(r) || LANDING_PAGES.some((l) => l.path === r) || ['/placements', '/online-training'].includes(r), `${p.path} -> ${r}`).toBe(true);
      expect(JSON.stringify(p)).not.toMatch(/₹|\bRs\.?\s?\d|100% placement|guaranteed (job|placement)|\d+\s?lpa|\d+%/i);
    }
  });

  it('carries the redirects in next.config.ts', () => {
    const cfg = readFileSync(path.resolve(__dirname, '../../apps/web/next.config.ts'), 'utf8');
    for (const r of [...KEYWORD_REDIRECTS, ...MOVED_LANDINGS]) expect(cfg).toContain(`{ source: '${r.source}', destination: '${r.destination}', permanent: true }`);
  });
});
