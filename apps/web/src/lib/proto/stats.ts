import { BRAND } from '@hrri/shared';
import ACH from './data/achievements.json';
import SHOW from './data/companies-showcase.json';

/**
 * Homepage statistics (the five green-and-gold cards below the hero). Single source of truth.
 *
 * Every number is derived from verified data, never typed in by hand:
 * - years: current year − founding year (2007, Pune). Rolls over automatically each January.
 * - clients / alumni employers: counts from the company-website showcase (scripts/legacy/build_companies.py).
 *   They are two different lists and are deliberately never added together.
 * - awards: entries in achievements.json; the note shows the first and last award year.
 * - programmes / areas: the published catalogue, passed in by the page.
 */
export interface HighlightStat {
  id: 'years' | 'clients' | 'alumni' | 'awards' | 'programmes';
  value: number;
  suffix: string;
  label: string;
  note: string;
}

/** A published claim from the CMS claims register (content kind "metric"), matched by id = slug. */
export interface ClaimOverride {
  slug: string;
  mode?: 'computed' | 'manual';
  value?: string;
  prefix?: string;
  suffix?: string;
  label?: string;
  note?: string;
  verification?: 'verified' | 'pending' | 'unverified';
  visible?: boolean;
  sortOrder?: number;
}

/** Where each homepage claim appears (shown in the claims register before publishing). */
export const CLAIM_USAGE: Record<HighlightStat['id'], string[]> = {
  years: ['/', '/about', '/placements'],
  clients: ['/', '/about', '/placements'],
  alumni: ['/', '/about', '/placements'],
  awards: ['/', '/about', '/placements'],
  programmes: ['/', '/about', '/placements'],
};

/**
 * Applies published claims over the computed defaults. Wording (prefix, suffix, label, note), order and visibility
 * always apply. A typed value replaces the computed one only for a manual claim marked verified, so an
 * unverified or invented number can never reach the page.
 */
export function applyClaims(stats: HighlightStat[], claims: ClaimOverride[] | null | undefined): (HighlightStat & { prefix?: string })[] {
  if (!claims?.length) return stats;
  const by = new Map(claims.map((c) => [c.slug, c]));
  return stats
    .map((s, i) => {
      const c = by.get(s.id);
      if (!c) return { ...s, order: i };
      if (c.visible === false) return null;
      const n = Number(String(c.value ?? '').replace(/[,\s]/g, ''));
      const value = c.mode === 'manual' && c.verification === 'verified' && Number.isFinite(n) && n >= 0 ? n : s.value;
      return { ...s, value, prefix: c.prefix || undefined, suffix: c.suffix ?? s.suffix, label: c.label || s.label, note: c.note || s.note, order: c.sortOrder ?? i };
    })
    .filter((s): s is HighlightStat & { prefix?: string; order: number } => s !== null)
    .sort((a, b) => a.order - b.order)
    .map(({ order: _o, ...s }) => s);
}

export function highlightStats({
  programmeCount,
  categoryCount,
  now = new Date(),
  claims,
}: {
  programmeCount: number;
  categoryCount: number;
  now?: Date;
  claims?: ClaimOverride[] | null;
}): (HighlightStat & { prefix?: string })[] {
  return applyClaims(computedStats({ programmeCount, categoryCount, now }), claims);
}

function computedStats({ programmeCount, categoryCount, now }: { programmeCount: number; categoryCount: number; now: Date }): HighlightStat[] {
  const awards = (ACH as { awards: { year: number }[] }).awards;
  const counts = (SHOW as { counts: { clients: number; alumni: number } }).counts;
  const first = Math.min(...awards.map((a) => a.year));
  const last = Math.max(...awards.map((a) => a.year));
  const years = Math.max(0, now.getFullYear() - BRAND.foundingYear);
  return [
    { id: 'years', value: years, suffix: '+', label: 'years since HR Remedy India was founded', note: `Founded in ${BRAND.foundingYear}, Pune` },
    { id: 'clients', value: counts.clients, suffix: '', label: 'organisations listed as clients', note: 'From the client showcase on hrremedyindia.com' },
    { id: 'alumni', value: counts.alumni, suffix: '', label: 'organisations where learners have worked', note: 'From “Our Students are working with”' },
    { id: 'awards', value: awards.length, suffix: '', label: 'awards and recognitions listed', note: `${first}–${last}, as listed on the company website` },
    { id: 'programmes', value: programmeCount, suffix: '', label: 'training programmes', note: `Across ${categoryCount} verified training areas` },
  ];
}

export interface AreaStat {
  slug: string;
  name: string;
  accent: string;
  count: number;
}

/**
 * Published programmes per training area, in catalogue order (the homepage "by training area" panel).
 * Counts come straight from the catalogue, so they always add up to the "training programmes" card.
 */
export function areaStats(
  categories: { slug: string; shortName: string; accent: string }[],
  programmes: { categorySlug: string }[],
): AreaStat[] {
  return categories
    .map((c) => ({ slug: c.slug, name: c.shortName, accent: c.accent, count: programmes.filter((p) => p.categorySlug === c.slug).length }))
    .filter((a) => a.count > 0);
}
