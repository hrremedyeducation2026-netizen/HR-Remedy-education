import { describe, expect, it } from 'vitest';
import { highlightStats } from '../../apps/web/src/lib/proto/stats';

describe('homepage statistics', () => {
  const stats = highlightStats({ programmeCount: 42, categoryCount: 6, now: new Date('2026-12-14T00:00:00Z') });

  it('shows four cards while the hours figure is pending', () => {
    expect(stats.map((s) => `${s.value}${s.suffix}`)).toEqual(['20+', '65', '106', '42']);
    expect(stats.map((s) => s.label)).toEqual([
      'years since HR Remedy India was founded',
      'organisations listed as clients',
      'organisations where learners have worked',
      'training programmes',
    ]);
    expect(stats.map((s) => s.note)).toEqual([
      'Founded in 2007, Pune',
      'From the client showcase on hrremedyindia.com',
      'From “Our Students are working with”',
      'Across 6 verified training areas',
    ]);
  });

  it('rolls the years figure forward from the 2007 founding year', () => {
    expect(highlightStats({ programmeCount: 42, categoryCount: 6, now: new Date('2027-06-01T00:00:00Z') })[0].value).toBe(21);
  });

  it('keeps client and alumni-employer counts separate (never a combined hiring-partner total)', () => {
    expect(stats.some((s) => s.value === 65 + 106)).toBe(false);
  });
});

describe('management-provided figures', () => {
  const claims = [
    { slug: 'years', mode: 'manual' as const, value: '20', suffix: '', verification: 'management' as const },
    { slug: 'clients', mode: 'manual' as const, value: '1250', verification: 'management' as const },
    { slug: 'alumni', mode: 'manual' as const, value: '1', suffix: ' Lakh', verification: 'management' as const },
  ];
  it('shows 20, 1250 and 1 Lakh, and still hides the hours card', () => {
    const out = highlightStats({ programmeCount: 42, categoryCount: 6, claims });
    expect(out.map((s) => `${s.value}${s.suffix}`)).toEqual(['20', '1250', '1 Lakh', '42']);
    expect(out.some((s) => s.id === 'hours')).toBe(false);
  });
  it('uses the 20th-year wording from the claim and never calls management figures verified', () => {
    const years = { ...claims[0], label: 'years of operation', note: 'Now in our 20th year (management-provided figure)' };
    const out = highlightStats({ programmeCount: 42, categoryCount: 6, claims: [years, claims[1], claims[2]] });
    expect(out[0]).toMatchObject({ id: 'years', label: 'years of operation' });
    for (const s of out.slice(0, 3)) expect(`${s.label} ${s.note}`).not.toMatch(/verified/i);
  });
  it('shows hours only once a positive manual figure is supplied', () => {
    const hours = (v: string) => highlightStats({ programmeCount: 42, categoryCount: 6, claims: [{ slug: 'hours', mode: 'manual', value: v, verification: 'management' }] }).some((s) => s.id === 'hours');
    expect(hours('')).toBe(false);
    expect(hours('0')).toBe(false);
    expect(hours('5000')).toBe(true);
  });
});
