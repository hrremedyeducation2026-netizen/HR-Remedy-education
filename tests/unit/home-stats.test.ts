import { describe, expect, it } from 'vitest';
import { highlightStats, type ClaimOverride } from '../../apps/web/src/lib/proto/stats';
import SHOW from '../../apps/web/src/lib/proto/data/companies-showcase.json';

const counts = { programmeCount: 42, categoryCount: 6 };
const text = (s: { prefix?: string; value: number; suffix: string }) => `${s.prefix ?? ''}${s.value}${s.suffix}`;

describe('homepage statistics', () => {
  const stats = highlightStats(counts);

  it('shows the founding year and three counted figures: students and hours wait for a verified figure', () => {
    expect(stats.map(text)).toEqual(['2007', '106', '42', '6']);
    expect(stats.map((s) => s.label)).toEqual(['Founded in Pune', 'Organisations Where Learners Have Worked', 'Training Programmes', 'Training Areas']);
    expect(stats.some((s) => s.id === 'students' || s.id === 'hours')).toBe(false);
  });

  it('shows the founding year as a year, and the programmes and areas as the catalogue has them', () => {
    expect(stats.filter((s) => s.year).map((s) => s.id)).toEqual(['founded']);
    expect(highlightStats({ programmeCount: 41, categoryCount: 7 }).map(text)).toEqual(['2007', '106', '41', '7']);
  });

  it('counts only organisations that are listed by name', () => {
    expect(stats.find((s) => s.id === 'alumni')!.value).toBe((SHOW as { counts: { alumni: number } }).counts.alumni);
  });
});

describe('figures stored in the CMS without evidence (owner, 2026-12-28)', () => {
  // The rows as they are published in the CMS since December 2026.
  const claims: ClaimOverride[] = [
    { slug: 'years', mode: 'computed', label: 'Years of Operation', note: '', suffix: '', verification: 'verified', sortOrder: 0 },
    { slug: 'students', mode: 'manual', value: '2.5', suffix: ' Lakh', label: 'Students Trained', note: '', verification: 'management', sortOrder: 1 },
    { slug: 'alumni', mode: 'manual', value: '1', suffix: ' Lakh', label: 'Organisations Where Learners Have Worked', note: '', verification: 'management', sortOrder: 2 },
    { slug: 'hours', mode: 'manual', value: '', verification: 'pending', visible: false, sortOrder: 3 },
    { slug: 'programmes', mode: 'manual', value: '100', suffix: '+', label: 'Training Programmes', note: '', verification: 'management', sortOrder: 4 },
  ];
  const withClaims = (c: ClaimOverride[]) => highlightStats({ ...counts, claims: c });

  it('replaces 20 years, 2.5 Lakh, 1 Lakh and 100+ with the counted figures, without their units', () => {
    const out = withClaims(claims);
    expect(out.map(text)).toEqual(['2007', '106', '42', '6']);
    expect(out.map((s) => s.label)).toEqual(['Founded in Pune', 'Organisations Where Learners Have Worked', 'Training Programmes', 'Training Areas']);
  });

  it('never shows review wording on a public card', () => {
    const verified = claims.map((c) => ({ ...c, verification: 'verified' as const, note: 'Management-provided figure' }));
    const shown = withClaims(verified);
    for (const s of shown) expect(`${s.label} ${s.note}`).not.toMatch(/management|verified|evidence/i);
    expect(shown.find((s) => s.id === 'students')!.note).toBe('');
  });

  it('shows students and hours only once a positive verified figure is supplied', () => {
    const has = (slug: 'students' | 'hours', value: string, verification: ClaimOverride['verification']) => withClaims([{ slug, mode: 'manual', value, verification }]).some((s) => s.id === slug);
    for (const slug of ['students', 'hours'] as const) {
      expect(has(slug, '', 'verified')).toBe(false);
      expect(has(slug, '0', 'verified')).toBe(false);
      expect(has(slug, '5000', 'management')).toBe(false);
      expect(has(slug, '5000', 'verified')).toBe(true);
    }
  });

  it('never lets a claim change the founding year', () => {
    expect(withClaims([{ slug: 'founded', mode: 'manual', value: '1990', verification: 'verified' }])[0].value).toBe(2007);
  });
});
