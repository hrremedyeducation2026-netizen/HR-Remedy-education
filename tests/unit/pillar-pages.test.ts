import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { CATEGORIES, LANDING_PAGES, PILLAR_PAGES, PILLAR_VARIANT_REDIRECTS, PROGRAMMES } from '@hrri/content';

describe('keyword pillar pages', () => {
  it('serves HR practical training and clinical research from keyword URLs', () => {
    expect(PILLAR_PAGES.map((p) => p.path)).toEqual(['/hr-practical-training', '/clinical-research-course']);
  });

  it('puts the keyword in the URL, title, description, H1 and lead, with no brand in URL, title, description or H1', () => {
    for (const p of PILLAR_PAGES) {
      const kw = p.seo.primaryKeyword;
      expect(p.path.replace(/-/g, ' ')).toContain(kw.split(' ').slice(0, 2).join(' '));
      for (const [name, text] of [['title', p.seo.title], ['description', p.seo.description], ['h1', p.seo.h1], ['lead', p.hero.lead]] as const) expect(text.toLowerCase(), `${p.path} ${name}`).toContain(kw);
      expect(p.seo.title).not.toMatch(/HR Remedy/i);
      expect(p.seo.description).not.toMatch(/HR Remedy/i);
      expect(p.seo.h1).not.toMatch(/HR Remedy/i);
      expect(p.path).not.toMatch(/remedy/i);
      expect(p.seo.title.length, p.path).toBeLessThanOrEqual(65);
      expect(p.seo.description.length, p.path).toBeLessThanOrEqual(160);
      expect(p.seo.description.length, p.path).toBeGreaterThanOrEqual(120);
      expect(p.faqs.length).toBeGreaterThanOrEqual(5);
      expect([p.hero.lead, JSON.stringify(p.sections), JSON.stringify(p.faqs)].join(' ').split(/\s+/).length, `${p.path} depth`).toBeGreaterThan(1000);
    }
  });

  it('has one owner per primary keyword and no category page competing with a pillar', () => {
    const owners = new Map<string, string>();
    for (const l of LANDING_PAGES) {
      const k = l.seo.primaryKeyword.toLowerCase();
      expect(owners.get(k), k).toBeUndefined();
      owners.set(k, l.path);
    }
    for (const c of CATEGORIES) for (const p of PILLAR_PAGES) if (c.slug === p.categorySlug) expect(c.seo.primaryKeyword).not.toBe(p.seo.primaryKeyword);
  });

  it('links only to real published programmes and never claims fees, placement numbers or guarantees', () => {
    const slugs = new Set(PROGRAMMES.filter((x) => x.status === 'published').map((x) => x.slug));
    for (const p of PILLAR_PAGES) {
      for (const s of p.programmeSlugs) expect(slugs.has(s), `${p.path} ${s}`).toBe(true);
      const text = JSON.stringify(p);
      expect(text).not.toMatch(/₹|\bRs\.?\s?\d|100% placement|guaranteed (job|placement)|\d+\s?lpa/i);
    }
  });

  it('redirects keyword variants to the pillar, and next.config.ts carries the same list', () => {
    const cfg = readFileSync(path.resolve(__dirname, '../../apps/web/next.config.ts'), 'utf8');
    const paths = new Set(PILLAR_PAGES.map((p) => p.path));
    for (const r of PILLAR_VARIANT_REDIRECTS) {
      expect(paths.has(r.destination), r.source).toBe(true);
      expect(cfg).toContain(`{ source: '${r.source}', destination: '${r.destination}', permanent: true }`);
    }
  });
});
