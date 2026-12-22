import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { KEYWORD_PAGES, KEYWORD_REDIRECTS, LANDING_PAGES, PILLAR_PAGES, PILLAR_VARIANT_REDIRECTS, PROGRAMMES } from '@hrri/content';

/** The 58 supplied target keywords (25 clinical, 33 HR): each is a page URL here, or a 301 to the page that owns its intent. */
const TARGETS: Record<string, string> = {
  'post graduate diploma in clinical research': '/post-graduate-diploma-in-clinical-research',
  'pg diploma in clinical research': '/pg-diploma-in-clinical-research',
  'diploma in clinical research': '/diploma-in-clinical-research',
  'clinical research courses': '/clinical-research-courses',
  'clinical research course': '/clinical-research-course',
  'clinical research course in pune': '/clinical-research-course-in-pune',
  'clinical research institute': '/clinical-research-institute',
  'clinical research courses pune': '/clinical-research-courses-pune',
  'best clinical research institute in india': '/best-clinical-research-institute-in-india',
  'clinical research certification': '/clinical-research-certification',
  'clinical data management course': '/clinical-data-management-course',
  'courses in clinical data management': '/courses-in-clinical-data-management',
  'clinical data management': '/clinical-data-management',
  'clinical data management courses': '/clinical-data-management-courses',
  'pharmacovigilance courses': '/pharmacovigilance-courses',
  'pharmacovigilance certificate course': '/pharmacovigilance-certificate-course',
  'pharmacovigilance course with placement': '/pharmacovigilance-course-with-placement',
  'pharmacovigilance training online': '/pharmacovigilance-training-online',
  'pharmacovigilance courses in pune': '/pharmacovigilance-courses-in-pune',
  'medical coding classes in pune': '/medical-coding-classes-in-pune',
  'medical coding course in pune': '/medical-coding-course-in-pune',
  'medical coding course': '/medical-coding-course',
  'medical coding classes': '/medical-coding-classes',
  'medical coding classes online': '/medical-coding-classes-online',
  'medical coding institute in pune': '/medical-coding-institute-in-pune',
  // HR clusters A to D (33)
  'hr training': '/hr-training',
  'hr courses in pune': '/hr-courses-in-pune',
  'hr classes in pune': '/hr-classes-in-pune',
  'hr training courses in pune': '/hr-training-courses-in-pune',
  'hr training institute in pune': '/hr-training-institute-in-pune',
  'hr courses pune': '/hr-courses-pune',
  'human resource management courses in pune': '/human-resource-management-courses-in-pune',
  'hr training in pune': '/hr-training-in-pune',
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
  'hr course in pune': '/hr-course-in-pune',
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
  'hr audit course in pune': '/hr-audit-course-in-pune',
  'hr audit course': '/hr-audit-course',
  'hr audit training': '/hr-audit-training',
  'certified hr auditor course': '/certified-hr-auditor-course',
};

const all = [...PILLAR_PAGES, ...KEYWORD_PAGES];
const live = new Set(all.map((p) => p.path));
// A keyword may also be owned by an existing area page such as /training/hr/pune.
const owners = new Set([...live, ...LANDING_PAGES.map((p) => p.path)]);

describe('keyword landing pages', () => {
  it('covers all 58 target keywords: a page, or a 301 to the page that owns the intent', () => {
    expect(Object.keys(TARGETS)).toHaveLength(58);
    const redirects = new Map([...KEYWORD_REDIRECTS, ...PILLAR_VARIANT_REDIRECTS].map((r) => [r.source, r.destination]));
    for (const [kw, url] of Object.entries(TARGETS)) {
      const dest = live.has(url) ? url : redirects.get(url);
      expect(dest, kw).toBeDefined();
      expect(owners.has(dest!), `${kw} -> ${dest}`).toBe(true);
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
      for (const r of p.related ?? []) expect(live.has(r) || LANDING_PAGES.some((l) => l.path === r) || ['/placements', '/online-training'].includes(r), `${p.path} -> ${r}`).toBe(true);
      expect(JSON.stringify(p)).not.toMatch(/₹|\bRs\.?\s?\d|100% placement|guaranteed (job|placement)|\d+\s?lpa|\d+%/i);
    }
  });

  it('carries the redirects in next.config.ts', () => {
    const cfg = readFileSync(path.resolve(__dirname, '../../apps/web/next.config.ts'), 'utf8');
    for (const r of KEYWORD_REDIRECTS) expect(cfg).toContain(`{ source: '${r.source}', destination: '${r.destination}', permanent: true }`);
  });
});
