import { describe, expect, it } from 'vitest';
import { highlightStats, ordinal, shownSuffix, type ClaimOverride } from '../../apps/web/src/lib/proto/stats';

describe('homepage statistics', () => {
  const stats = highlightStats({ programmeCount: 42, categoryCount: 6, now: new Date('2026-12-14T00:00:00Z') });

  it('without CMS figures shows only computed cards: students and hours wait for a supplied figure', () => {
    expect(stats.map((s) => `${s.value}${s.suffix}`)).toEqual(['20+', '106+', '42+']);
    expect(stats.map((s) => s.label)).toEqual(['Years of Operation', 'Organisations Where Learners Have Worked', 'Training Programmes']);
    expect(stats[0].note).toBe('In our 20th year of operations.');
    expect(stats.some((s) => s.id === 'students' || s.id === 'hours')).toBe(false);
  });

  it('keeps the approved 20+ and counts only its note on from the 2007 founding year', () => {
    const next = highlightStats({ programmeCount: 42, categoryCount: 6, now: new Date('2027-06-01T00:00:00Z') })[0];
    expect(`${next.value}${next.suffix}`).toBe('20+');
    expect(next.note).toBe('In our 21st year of operations.');
  });

  it('ends every figure in a plus and writes lakh as L', () => {
    expect(['', '+', ' Lakh', ' lakhs', ' Lakh+', 'L', 'L+'].map(shownSuffix)).toEqual(['+', '+', 'L+', 'L+', 'L+', 'L+', 'L+']);
  });

  it('writes ordinals correctly', () => {
    expect([1, 2, 3, 4, 11, 12, 13, 20, 21, 22, 23, 101, 111, 112].map(ordinal)).toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '20th', '21st', '22nd', '23rd', '101st', '111th', '112th']);
  });
});

describe('approved homepage figures (December 2026)', () => {
  const claims: ClaimOverride[] = [
    { slug: 'years', mode: 'computed', label: 'Years of Operation', note: '', suffix: '', verification: 'verified', sortOrder: 0 },
    { slug: 'students', mode: 'manual', value: '2.5', suffix: ' Lakh', label: 'Students Trained', note: '', verification: 'management', sortOrder: 1 },
    { slug: 'alumni', mode: 'manual', value: '1', suffix: ' Lakh', label: 'Organisations Where Learners Have Worked', note: '', verification: 'management', sortOrder: 2 },
    { slug: 'hours', mode: 'manual', value: '', verification: 'pending', visible: false, sortOrder: 3 },
    { slug: 'programmes', mode: 'manual', value: '100', suffix: '+', label: 'Training Programmes', note: '', verification: 'management', sortOrder: 4 },
  ];
  const out = highlightStats({ programmeCount: 42, categoryCount: 6, now: new Date('2026-12-22T00:00:00Z'), claims });

  it('shows 20+, 2.5L+, 1L+ and 100+ in order, with the hours card hidden', () => {
    expect(out.map((s) => `${s.value}${s.suffix}`)).toEqual(['20+', '2.5L+', '1L+', '100+']);
    expect(out.map((s) => s.label)).toEqual(['Years of Operation', 'Students Trained', 'Organisations Where Learners Have Worked', 'Training Programmes']);
    expect(out[0].note).toBe('In our 20th year of operations.');
  });

  it('keeps the headline programmes figure separate from the catalogue count', () => {
    expect(out.find((s) => s.id === 'programmes')!.value).toBe(100);
    expect(highlightStats({ programmeCount: 42, categoryCount: 6, claims: claims.filter((c) => c.slug !== 'programmes') }).find((s) => s.id === 'programmes')!.value).toBe(42);
  });

  it('never shows review wording on a public card', () => {
    const leaky = claims.map((c) => ({ ...c, note: 'Management-provided figure' }));
    const shown = highlightStats({ programmeCount: 42, categoryCount: 6, claims: leaky });
    for (const s of shown) expect(`${s.label} ${s.note}`).not.toMatch(/management|verified|evidence/i);
    expect(shown.find((s) => s.id === 'students')!.note).toBe('');
  });

  it('shows students and hours only once a positive manual figure is supplied', () => {
    const has = (slug: 'students' | 'hours', v: string) => highlightStats({ programmeCount: 42, categoryCount: 6, claims: [{ slug, mode: 'manual', value: v, verification: 'management' }] }).some((s) => s.id === slug);
    expect(has('hours', '')).toBe(false);
    expect(has('hours', '0')).toBe(false);
    expect(has('hours', '5000')).toBe(true);
    expect(has('students', '')).toBe(false);
    expect(has('students', '2.5')).toBe(true);
  });
});
