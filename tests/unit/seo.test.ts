import { describe, expect, it } from 'vitest';
import { auditSite, canonicalUrl, isValidSlug, normalizePath, resolveProgrammeRefs, slugify, truncate, VERIFIED_LOCATIONS, type SeoPageSnapshot } from '@hrri/shared';

const page = (o: Partial<SeoPageSnapshot>): SeoPageSnapshot => ({
  path: '/a',
  status: 200,
  title: 'A reasonably descriptive page title for tests',
  description: 'A meta description long enough to pass the minimum length check used by the shared SEO audit rules here.',
  canonical: 'https://example.test/a',
  h1s: ['A'],
  text: 'word '.repeat(400),
  indexable: true,
  ...o,
});

describe('URL policy', () => {
  it('normalises paths: lowercase, no trailing slash, no query or hash', () => {
    expect(normalizePath('/Training/HR/?utm=1#x')).toBe('/training/hr');
    expect(normalizePath('training//hr/')).toBe('/training/hr');
    expect(normalizePath('/')).toBe('/');
  });
  it('builds canonicals with no trailing slash except the root', () => {
    expect(canonicalUrl('https://example.test/', '/training/hr/')).toBe('https://example.test/training/hr');
    expect(canonicalUrl('https://example.test', '/')).toBe('https://example.test/');
  });
  it('slugifies and validates slugs', () => {
    expect(slugify('HR & Payroll — Advanced!')).toBe('hr-and-payroll-advanced');
    expect(isValidSlug('hr-generalist')).toBe(true);
    expect(isValidSlug('HR_Generalist')).toBe(false);
    expect(isValidSlug('-bad-')).toBe(false);
  });
  it('truncates on a word boundary', () => {
    const t = truncate('Practical training taught by industry experts since 2007 in Pune and online', 40);
    expect(t.length).toBeLessThanOrEqual(40);
    expect(t.endsWith('…')).toBe(true);
  });
});

describe('site audit', () => {
  it('flags keyword cannibalisation, duplicate titles and broken links', () => {
    const issues = auditSite(
      [
        page({ path: '/a', canonical: 'https://example.test/a', primaryKeyword: 'hr course in pune', internalLinks: ['/b', '/missing'] }),
        page({ path: '/b', canonical: 'https://example.test/b', primaryKeyword: 'HR course in Pune', internalLinks: ['/a'] }),
      ],
      { siteUrl: 'https://example.test', entryPaths: ['/a'] },
    );
    const codes = issues.map((i) => i.code);
    expect(codes.filter((c) => c === 'keyword-cannibalisation')).toHaveLength(2);
    expect(codes).toContain('title-duplicate');
    expect(issues.find((i) => i.code === 'broken-link')?.message).toContain('/missing');
  });
  it('rejects location pages for unverified cities (no doorway pages)', () => {
    expect(VERIFIED_LOCATIONS).toEqual(['pune']);
    const issues = auditSite([page({ path: '/training/hr/mumbai', canonical: 'https://example.test/training/hr/mumbai', location: 'mumbai' })], { siteUrl: 'https://example.test', entryPaths: ['/training/hr/mumbai'] });
    expect(issues.some((i) => i.code === 'invalid-location' && i.severity === 'error')).toBe(true);
  });
  it('reports orphans, thin content and missing H1', () => {
    const issues = auditSite([page({ path: '/x', canonical: 'https://example.test/x', h1s: [], text: 'too short' })], { siteUrl: 'https://example.test', entryPaths: ['/'] });
    const codes = issues.map((i) => i.code);
    expect(codes).toEqual(expect.arrayContaining(['orphan', 'thin-content', 'h1-missing']));
  });
  it('ignores noindex pages for duplicate and canonical checks', () => {
    const issues = auditSite([page({ path: '/a', indexable: false, canonical: undefined }), page({ path: '/b', indexable: false, canonical: undefined })], { siteUrl: 'https://example.test', entryPaths: ['/a', '/b'] });
    expect(issues.filter((i) => ['title-duplicate', 'canonical-missing'].includes(i.code))).toHaveLength(0);
  });
});

describe('related programme resolution', () => {
  const all = [
    { slug: 'generalist', categorySlug: 'hr' },
    { slug: 'payroll', categorySlug: 'hr' },
    { slug: 'digital-marketing-with-ai', categorySlug: 'digital-marketing' },
  ];
  it('prefers the same category, falls back across categories, accepts category/slug refs', () => {
    expect(resolveProgrammeRefs(['payroll', 'digital-marketing-with-ai', 'nope'], 'hr', all).map((p) => `${p.categorySlug}/${p.slug}`)).toEqual(['hr/payroll', 'digital-marketing/digital-marketing-with-ai']);
    expect(resolveProgrammeRefs(['hr/generalist', 'hr/missing'], undefined, all)).toHaveLength(1);
  });
});
