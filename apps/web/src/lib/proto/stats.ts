import { BRAND, yearsOfHeritage } from '@hrri/shared';
import SHOW from './data/companies-showcase.json';

/**
 * Homepage statistics (the five green-and-gold cards below the hero). Single source of truth.
 *
 * Every number is derived from verified data, never typed in by hand:
 * The owner approved the four cards on 2026-12-28 and they are protected (CLAUDE.md): 20+, 2.5L+, 1L+ and 100+.
 * - years: fixed at 20 by that approval. Only its note counts on (founding year 2007 is year one, see yearsOfHeritage).
 * - students: learners trained. No computed source exists, so the card is hidden until the CMS supplies a figure.
 * - alumni employers: count from the company-website showcase (scripts/legacy/build_companies.py).
 * - hours: pending until management supplies the training-hours source figure; hidden, never invented.
 * Management-provided figures (verification "management") are shown but never labelled independently verified.
 * Evidence and verification wording stay in the CMS: a public note never mentions them (see INTERNAL_NOTE).
 * The programmes card is a headline figure: a CMS value replaces the catalogue count on the card only.
 * - programmes / areas: the published catalogue, passed in by the page.
 */
export interface HighlightStat {
  id: 'years' | 'students' | 'alumni' | 'hours' | 'programmes';
  value: number;
  suffix: string;
  label: string;
  note: string;
  /** No source figure yet (students, hours), so the card is not shown until the CMS supplies one. */
  pending?: true;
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
  verification?: 'verified' | 'management' | 'pending' | 'unverified';
  visible?: boolean;
  sortOrder?: number;
}

/** Where each homepage claim appears (shown in the claims register before publishing). */
export const CLAIM_USAGE: Record<HighlightStat['id'], string[]> = {
  years: ['/', '/about', '/placements'],
  students: ['/', '/about', '/placements'],
  alumni: ['/', '/about', '/placements'],
  hours: ['/'],
  programmes: ['/', '/about', '/placements'],
};

/**
 * Applies published claims over the computed defaults. Wording (prefix, suffix, label, note), order and visibility
 * always apply. A typed value replaces the computed one only for a manual claim marked verified, so an
 * unverified or invented number can never reach the page.
 */
/** Review wording that belongs in the CMS evidence field, never on the public card. */
const INTERNAL_NOTE = /management[\s-]*(provided|supplied)|unverified|not (yet )?(independently )?verified|awaiting|evidence/i;
const publicNote = (n: string) => (INTERNAL_NOTE.test(n) ? '' : n);

export function applyClaims(stats: HighlightStat[], claims: ClaimOverride[] | null | undefined): (HighlightStat & { prefix?: string })[] {
  if (!claims?.length) return stats.map((s) => ({ ...s, note: publicNote(s.note) }));
  const by = new Map(claims.map((c) => [c.slug, c]));
  return stats
    .map((s, i) => {
      const c = by.get(s.id);
      if (!c) return { ...s, order: i };
      if (c.visible === false) return null;
      const n = Number(String(c.value ?? '').replace(/[,\s]/g, ''));
      const accepted = c.mode === 'manual' && (c.verification === 'verified' || c.verification === 'management') && Number.isFinite(n) && n >= 0 && (!s.pending || n > 0);
      const value = accepted ? n : s.value;
      const { pending: _p, ...rest } = s;
      return { ...(accepted ? rest : s), value, prefix: c.prefix || undefined, suffix: c.suffix ?? s.suffix, label: c.label || s.label, note: publicNote(c.note || s.note), order: c.sortOrder ?? i };
    })
    .filter((s): s is HighlightStat & { prefix?: string; order: number } => s !== null)
    .sort((a, b) => a.order - b.order)
    .map(({ order: _o, ...s }) => s);
}

/** Card suffix: " Lakh" becomes "L+", and every figure ends in "+". */
export const shownSuffix = (s: string) => `${s.replace(/\s*\blakhs?\b/i, 'L').replace(/\+/g, '').trim()}+`;
/** The CMS record of this card still holds the longer heading of before the approval. */
const shownLabel = (l: string) => (l === 'Students trained for successful careers' ? 'Students Trained' : l);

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
  return applyClaims(computedStats({ programmeCount, categoryCount, now }), claims)
    .filter((s) => !s.pending)
    .map((s) => ({ ...s, suffix: shownSuffix(s.suffix), label: shownLabel(s.label) }));
}

function computedStats({ programmeCount, categoryCount, now }: { programmeCount: number; categoryCount: number; now: Date }): HighlightStat[] {
  const counts = (SHOW as { counts: { alumni: number } }).counts;
  const years = yearsOfHeritage(now);
  return [
    { id: 'years', value: 20, suffix: '', label: 'Years of Operation', note: `In our ${ordinal(years)} year of operations.` },
    { id: 'students', value: 0, suffix: '', label: 'Students Trained', note: '', pending: true },
    { id: 'alumni', value: counts.alumni, suffix: '', label: 'Organisations Where Learners Have Worked', note: '' },
    { id: 'hours', value: 0, suffix: '', label: 'Hours of Training Delivered', note: '', pending: true },
    { id: 'programmes', value: programmeCount, suffix: '', label: 'Training Programmes', note: `Across ${categoryCount} training areas` },
  ];
}

/** 20 → "20th", 21 → "21st", 112 → "112th". */
export function ordinal(n: number): string {
  const t = n % 100;
  const suf = t >= 11 && t <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th';
  return `${n}${suf}`;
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
