/**
 * SEO rules shared by the web app (metadata), the API (admin SEO health) and the CLI audit.
 * URL policy: lowercase, no trailing slash (except "/"), hyphenated slugs, no query strings in canonicals.
 */

export const SEO_LIMITS = {
  titleMin: 25,
  titleMax: 62,
  descriptionMin: 90,
  descriptionMax: 165,
  thinContentWords: 300,
  nearDuplicateThreshold: 0.85,
} as const;

export function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function normalizePath(path: string): string {
  let p = path.split('#')[0].split('?')[0].trim().toLowerCase();
  if (!p.startsWith('/')) p = `/${p}`;
  p = p.replace(/\/{2,}/g, '/');
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
  return p;
}

export function canonicalUrl(siteUrl: string, path: string): string {
  const base = siteUrl.replace(/\/+$/, '');
  const p = normalizePath(path);
  return p === '/' ? `${base}/` : `${base}${p}`;
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 40 ? cut.lastIndexOf(' ') : cut.length).trim()}…`;
}

export function wordCount(text: string): number {
  return (text.match(/[\p{L}\p{N}]+/gu) ?? []).length;
}

const BRAND_WORD = /\bHR\s*Remedy\b/i;
/** A spaced dash or colon, or a pipe or bullet anywhere. "End-to-End", "C++", "AI / ML" and "(HRBP)" do not match. */
const HEADING_DIVIDER = /\s[-:\u2010-\u2015]\s|\s?[|\u2022\u00b7]\s?/;
const HEADING_EDGE = /^[-\u2010-\u2015|:/\u2022\u00b7,]|[-\u2010-\u2015|:/\u2022\u00b7,]$/;
const GENERIC_HEADING = /^(home|page|untitled|index|undefined|null|new page)$/i;

/** What stops a text from being a page heading (SEO title = H1). An empty list means it is clean. */
export function headingProblems(heading: string): string[] {
  const t = heading.replace(/[\s\u00a0\u200b]+/g, ' ').trim();
  if (!t) return ['empty'];
  const out: string[] = [];
  if (GENERIC_HEADING.test(t)) out.push('generic fallback');
  if (BRAND_WORD.test(t)) out.push('company name');
  if (HEADING_EDGE.test(t)) out.push('leftover divider');
  else if (HEADING_DIVIDER.test(t)) out.push('second phrase after a divider');
  if (/&(?:[a-z]+|#x?[0-9a-f]+);/i.test(t)) out.push('HTML entity');
  if (/[{}]/.test(t)) out.push('unfilled placeholder');
  return out;
}

/** Word shingles for near-duplicate detection (Jaccard). */
export function shingles(text: string, size = 4): Set<string> {
  const words = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const out = new Set<string>();
  for (let i = 0; i + size <= words.length; i++) out.add(words.slice(i, i + size).join(' '));
  return out;
}

export function jaccard(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const s of a) if (b.has(s)) inter++;
  return inter / (a.size + b.size - inter);
}

export type SeoIssueSeverity = 'error' | 'warning' | 'info';
export interface SeoIssue {
  path: string;
  code: string;
  severity: SeoIssueSeverity;
  message: string;
}

export interface SeoPageSnapshot {
  path: string;
  status?: number;
  title?: string;
  description?: string;
  canonical?: string;
  robots?: string;
  h1s?: string[];
  primaryKeyword?: string;
  text?: string;
  internalLinks?: string[];
  imagesMissingAlt?: number;
  jsonLdTypes?: string[];
  expectedSchema?: string[];
  location?: string | null;
  indexable?: boolean;
}

/** Locations where HR Remedy India has a verified training presence. Extend only with evidence. */
export const VERIFIED_LOCATIONS = ['pune'] as const;

/** Page-level checks. Site-level checks (duplicates, orphans, cannibalisation) are in auditSite(). */
export function auditPage(p: SeoPageSnapshot, siteUrl: string): SeoIssue[] {
  const issues: SeoIssue[] = [];
  const add = (code: string, severity: SeoIssueSeverity, message: string) => issues.push({ path: p.path, code, severity, message });
  if (p.status && p.status >= 400) add('status', 'error', `Returns HTTP ${p.status}`);
  if (!p.title) add('title-missing', 'error', 'Missing <title>');
  else if (p.title.length > SEO_LIMITS.titleMax + 8) add('title-long', 'warning', `Title is ${p.title.length} characters`);
  else if (p.title.length < SEO_LIMITS.titleMin) add('title-short', 'warning', `Title is ${p.title.length} characters`);
  if (!p.description) add('description-missing', 'error', 'Missing meta description');
  else if (p.description.length > SEO_LIMITS.descriptionMax + 10) add('description-long', 'warning', `Description is ${p.description.length} characters`);
  else if (p.description.length < SEO_LIMITS.descriptionMin - 20) add('description-short', 'warning', `Description is ${p.description.length} characters`);
  const h1s = p.h1s ?? [];
  if (h1s.length === 0) add('h1-missing', 'error', 'Missing H1');
  if (h1s.length > 1) add('h1-multiple', 'warning', `${h1s.length} H1 elements`);
  if (p.indexable !== false) {
    if (!p.canonical) add('canonical-missing', 'error', 'Missing canonical URL');
    else if (p.canonical !== canonicalUrl(siteUrl, p.path)) add('canonical-mismatch', 'warning', `Canonical points to ${p.canonical}`);
    if (p.text !== undefined && wordCount(p.text) < SEO_LIMITS.thinContentWords) add('thin-content', 'warning', `Only ${wordCount(p.text)} words of content`);
    for (const t of p.expectedSchema ?? []) if (!(p.jsonLdTypes ?? []).includes(t)) add('schema-missing', 'warning', `Expected ${t} structured data`);
  }
  if ((p.imagesMissingAlt ?? 0) > 0) add('img-alt', 'warning', `${p.imagesMissingAlt} image(s) without alt attribute`);
  if (p.location && !VERIFIED_LOCATIONS.includes(p.location as (typeof VERIFIED_LOCATIONS)[number]))
    add('invalid-location', 'error', `Location "${p.location}" has no verified training presence`);
  if (p.path !== normalizePath(p.path)) add('url-policy', 'warning', 'URL is not lowercase/normalised');
  return issues;
}

export function auditSite(pages: SeoPageSnapshot[], opts: { siteUrl: string; entryPaths?: string[] }): SeoIssue[] {
  const issues: SeoIssue[] = pages.flatMap((p) => auditPage(p, opts.siteUrl));
  const indexable = pages.filter((p) => p.indexable !== false && (!p.status || p.status < 300));
  const group = (key: (p: SeoPageSnapshot) => string | undefined, code: string, label: string) => {
    const map = new Map<string, string[]>();
    for (const p of indexable) {
      const k = key(p)?.trim().toLowerCase();
      if (!k) continue;
      map.set(k, [...(map.get(k) ?? []), p.path]);
    }
    for (const [k, paths] of map)
      if (paths.length > 1)
        for (const path of paths)
          issues.push({ path, code, severity: 'error', message: `${label} "${k.slice(0, 60)}" shared with ${paths.filter((x) => x !== path).join(', ')}` });
  };
  group((p) => p.title, 'title-duplicate', 'Title');
  group((p) => p.description, 'description-duplicate', 'Description');
  group((p) => p.primaryKeyword, 'keyword-cannibalisation', 'Primary keyword');

  // Near-duplicate content
  const sh = indexable.filter((p) => p.text && wordCount(p.text) > 120).map((p) => ({ path: p.path, s: shingles(p.text!) }));
  for (let i = 0; i < sh.length; i++)
    for (let j = i + 1; j < sh.length; j++) {
      const score = jaccard(sh[i].s, sh[j].s);
      if (score >= SEO_LIMITS.nearDuplicateThreshold)
        issues.push({ path: sh[i].path, code: 'near-duplicate', severity: 'warning', message: `${Math.round(score * 100)}% similar to ${sh[j].path}` });
    }

  // Broken internal links and orphans
  const known = new Set(pages.filter((p) => !p.status || p.status < 400).map((p) => normalizePath(p.path)));
  const inbound = new Map<string, number>();
  for (const p of pages)
    for (const l of p.internalLinks ?? []) {
      const n = normalizePath(l);
      inbound.set(n, (inbound.get(n) ?? 0) + (n === normalizePath(p.path) ? 0 : 1));
      if (!known.has(n) && !n.startsWith('/api') && !/\.(xml|txt|pdf|png|jpe?g|webp|avif|svg)$/.test(n))
        issues.push({ path: p.path, code: 'broken-link', severity: 'error', message: `Links to unknown page ${n}` });
    }
  const entries = new Set((opts.entryPaths ?? ['/']).map(normalizePath));
  for (const p of indexable) {
    const n = normalizePath(p.path);
    if (!entries.has(n) && !inbound.get(n)) issues.push({ path: p.path, code: 'orphan', severity: 'warning', message: 'No internal links point to this page' });
  }
  return issues;
}

/**
 * Resolve related-programme slugs to programmes: a slug matches in the preferred category first,
 * otherwise in any category (e.g. a data-science page can relate to a digital-marketing programme).
 * Order follows `slugs`; unknown slugs are dropped.
 */
export function resolveProgrammeRefs<T extends { slug: string; categorySlug: string }>(slugs: readonly string[], preferCategory: string | undefined, all: readonly T[]): T[] {
  const out: T[] = [];
  for (const ref of slugs) {
    const [a, b] = ref.includes('/') ? ref.split('/') : [undefined, ref];
    const cat = a ?? preferCategory;
    const hit = all.find((p) => p.slug === b && p.categorySlug === cat) ?? (a ? undefined : all.find((p) => p.slug === b));
    if (hit && !out.includes(hit)) out.push(hit);
  }
  return out;
}
