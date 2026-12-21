import { describe, expect, it } from 'vitest';
import { ARTICLES, CATEGORIES, LANDING_PAGES, PROGRAMMES, TESTIMONIALS } from '@hrri/content';
import { BRAND, DISCOURAGED_NAV_TERMS, heritageLabel, isValidSlug, VERIFIED_LOCATIONS, yearsOfHeritage } from '@hrri/shared';

/**
 * Guards the "never invent" rules: no fees, ratings, placement numbers or unverified programmes slip into published content.
 */
describe('content integrity', () => {
  const published = PROGRAMMES.filter((p) => p.status === 'published');

  it('has unique, valid programme slugs per category and unique codes', () => {
    const keys = PROGRAMMES.map((p) => `${p.categorySlug}/${p.slug}`);
    expect(new Set(keys).size).toBe(keys.length);
    expect(new Set(PROGRAMMES.map((p) => p.code)).size).toBe(PROGRAMMES.length);
    for (const p of PROGRAMMES) expect(isValidSlug(p.slug), p.slug).toBe(true);
  });

  it('never publishes a proposed (unverified) programme', () => {
    expect(published.filter((p) => p.verification === 'proposed')).toEqual([]);
  });

  it('ships no invented fees in repository content', () => {
    for (const p of PROGRAMMES) expect((p as { feePaise?: number | null }).feePaise ?? null, p.slug).toBeNull();
  });

  it('contains no placement guarantees, ratings or invented statistics in published copy', () => {
    const banned = [/100\s?%\s?placement/i, /guaranteed?\s+(job|placement)/i, /\b\d(\.\d)?\s?\/\s?5\b/, /\b\d{2,3},?\d{3}\+?\s+(students|learners)\s+placed/i, /rank(ed)?\s+#?1\b/i];
    const text = JSON.stringify([published, CATEGORIES.filter((c) => c.status === 'published'), LANDING_PAGES, ARTICLES]);
    for (const re of banned) expect(text, String(re)).not.toMatch(re);
  });

  it('only creates location pages for verified locations', () => {
    for (const l of LANDING_PAGES.filter((x) => x.type === 'location')) expect(VERIFIED_LOCATIONS).toContain(l.location as 'pune');
  });

  it('gives every published programme and category an SEO title, description and unique primary keyword', () => {
    const pages = [...published.map((p) => ({ k: `${p.categorySlug}/${p.slug}`, seo: p.seo })), ...CATEGORIES.filter((c) => c.status === 'published').map((c) => ({ k: c.slug, seo: c.seo })), ...LANDING_PAGES.map((l) => ({ k: l.path, seo: l.seo }))];
    const owners = new Map<string, string>();
    for (const { k, seo } of pages) {
      expect(seo.title, k).toBeTruthy();
      expect(seo.description, k).toBeTruthy();
      const kw = seo.primaryKeyword?.toLowerCase();
      if (kw) {
        expect(owners.get(kw), `"${kw}" owned by ${owners.get(kw)} and ${k}`).toBeUndefined();
        owners.set(kw, k);
      }
    }
  });

  it('does not use "Courses" as a navigation label and keeps testimonials sourced', () => {
    for (const c of CATEGORIES) for (const re of DISCOURAGED_NAV_TERMS) expect(c.shortName ?? '', c.slug).not.toMatch(re);
    for (const t of TESTIMONIALS) expect(t.source, t.slug).toBeTruthy();
  });

  it('computes heritage dynamically from the founding year', () => {
    expect(BRAND.foundingYear).toBe(2007);
    expect(yearsOfHeritage(new Date('2026-06-01'))).toBe(20);
    expect(heritageLabel(new Date('2026-06-01'))).toMatch(/20\+ years/);
  });
});
