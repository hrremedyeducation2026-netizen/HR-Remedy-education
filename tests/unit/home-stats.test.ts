import { describe, expect, it } from 'vitest';
import { highlightStats } from '../../apps/web/src/lib/proto/stats';

describe('homepage statistics', () => {
  const stats = highlightStats({ programmeCount: 42, categoryCount: 6, now: new Date('2026-12-14T00:00:00Z') });

  it('matches the approved five cards', () => {
    expect(stats.map((s) => `${s.value}${s.suffix}`)).toEqual(['19+', '65', '106', '24', '42']);
    expect(stats.map((s) => s.label)).toEqual([
      'years since HR Remedy India was founded',
      'organisations listed as clients',
      'organisations where learners have worked',
      'awards and recognitions listed',
      'training programmes',
    ]);
    expect(stats.map((s) => s.note)).toEqual([
      'Founded in 2007, Pune',
      'From the client showcase on hrremedyindia.com',
      'From “Our Students are working with”',
      '2009–2024, as listed on the company website',
      'Across 6 verified training areas',
    ]);
  });

  it('rolls the years figure forward from the 2007 founding year', () => {
    expect(highlightStats({ programmeCount: 42, categoryCount: 6, now: new Date('2027-06-01T00:00:00Z') })[0].value).toBe(20);
  });

  it('keeps client and alumni-employer counts separate (never a combined hiring-partner total)', () => {
    expect(stats.some((s) => s.value === 65 + 106)).toBe(false);
  });
});
