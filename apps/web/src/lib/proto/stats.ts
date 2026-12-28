import { BRAND } from '@hrri/shared';
import SHOW from './data/companies-showcase.json';

/**
 * Homepage statistics (the green-and-gold cards below the hero). Single source of truth.
 *
 * Every number can be checked on this website or in the company records (owner's decision, 2026-12-28):
 * - founded: the founding year, a plain year that never counts up.
 * - alumni employers: the organisations listed by name on /industry-connections (scripts/legacy/build_companies.py).
 * - programmes / areas: the published catalogue, passed in by the page.
 * - students / hours: no source that can be counted, so the cards stay hidden until a verified figure is published.
 * A figure typed in the CMS replaces the counted one only when it is marked verified, with evidence. A figure that
 * management supplied without evidence (verification "management") is kept in the CMS but not shown.
 * Evidence and verification wording stay in the CMS: a public note never mentions them (see INTERNAL_NOTE).
 */
export interface HighlightStat {
  id: 'founded' | 'students' | 'alumni' | 'hours' | 'programmes' | 'areas';
  value: number;
  /** A calendar year: shown as it is, without counting up and without a thousands separator. */
  year?: true;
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
  founded: ['/', '/about', '/placements'],
  students: ['/', '/about', '/placements'],
  alumni: ['/', '/about', '/placements'],
  hours: ['/', '/about', '/placements'],
  programmes: ['/', '/about', '/placements'],
  areas: ['/', '/about', '/placements'],
};

/**
 * Applies published claims over the computed defaults. Label, note, order and visibility always apply. A typed value
 * replaces the computed one only for a manual claim marked verified, so an unverified number can never reach the page.
 * Its prefix and unit belong to the typed figure ("1" + " Lakh") and are never put on a counted one.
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
      const accepted = c.mode === 'manual' && !s.year && c.verification === 'verified' && Number.isFinite(n) && n >= 0 && (!s.pending || n > 0);
      const value = accepted ? n : s.value;
      const { pending: _p, ...rest } = s;
      return { ...(accepted ? rest : s), value, prefix: (accepted && c.prefix) || undefined, suffix: accepted ? (c.suffix ?? s.suffix) : s.suffix, label: c.label || s.label, note: publicNote(c.note || s.note), order: c.sortOrder ?? i };
    })
    .filter((s): s is HighlightStat & { prefix?: string; order: number } => s !== null)
    .sort((a, b) => a.order - b.order)
    .map(({ order: _o, ...s }) => s);
}

export function highlightStats({
  programmeCount,
  categoryCount,
  claims,
}: {
  programmeCount: number;
  categoryCount: number;
  claims?: ClaimOverride[] | null;
}): (HighlightStat & { prefix?: string })[] {
  return applyClaims(computedStats({ programmeCount, categoryCount }), claims).filter((s) => !s.pending);
}

function computedStats({ programmeCount, categoryCount }: { programmeCount: number; categoryCount: number }): HighlightStat[] {
  const counts = (SHOW as { counts: { alumni: number } }).counts;
  return [
    { id: 'founded', value: BRAND.foundingYear, year: true, suffix: '', label: 'Founded in Pune', note: 'Working in HR since then.' },
    { id: 'students', value: 0, suffix: '', label: 'Students Trained', note: '', pending: true },
    { id: 'alumni', value: counts.alumni, suffix: '', label: 'Organisations Where Learners Have Worked', note: 'Listed by name on our industry connections page.' },
    { id: 'hours', value: 0, suffix: '', label: 'Hours of Training Delivered', note: '', pending: true },
    { id: 'programmes', value: programmeCount, suffix: '', label: 'Training Programmes', note: 'Published on this website.' },
    { id: 'areas', value: categoryCount, suffix: '', label: 'Training Areas', note: 'From human resources to data and technology.' },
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
