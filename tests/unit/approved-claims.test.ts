import { beforeEach, describe, expect, it, vi } from 'vitest';

const cms = vi.hoisted(() => ({ on: false, rows: null as unknown[] | null }));
vi.mock('@/lib/data', () => ({ fromCms: async () => cms.on }));
vi.mock('@/lib/cms/read', () => ({ listEntries: async () => cms.rows }));
import { getClaims } from '../../apps/web/src/lib/claims';
import { highlightStats } from '../../apps/web/src/lib/proto/stats';

describe('statistics cards with and without the CMS', () => {
  beforeEach(() => Object.assign(cms, { on: false, rows: null }));

  const APPROVED = ['20+ Years of Operation', '2.5L+ Students Trained', '1L+ Organisations Where Learners Have Worked', '100+ Training Programmes'];
  const row = (slug: string, sortOrder: number, data: object) => ({ slug, sortOrder, data: { verification: 'management', visible: true, ...data } });
  const PUBLISHED = [
    row('years', 0, { mode: 'computed', suffix: '', label: 'Years of Operation' }),
    row('students', 1, { mode: 'manual', value: '2.5', suffix: ' Lakh', label: 'Students trained for successful careers' }),
    row('alumni', 2, { mode: 'manual', value: '1', suffix: ' Lakh', label: 'Organisations Where Learners Have Worked' }),
    row('programmes', 4, { mode: 'manual', value: '100', suffix: '+', label: 'Training Programmes' }),
  ];

  it.each([
    ['is off', { on: false, rows: null }],
    ['cannot be read', { on: true, rows: null }],
    ['holds no records', { on: true, rows: [] }],
    ['holds only some of the cards', { on: true, rows: PUBLISHED.slice(0, 2) }],
    ['holds all four cards', { on: true, rows: PUBLISHED }],
  ])('shows the four approved cards when the CMS %s', async (_name, state) => {
    Object.assign(cms, state);
    const claims = await getClaims();
    for (const now of ['2026-12-28', '2027-06-01']) expect(highlightStats({ programmeCount: 41, categoryCount: 6, now: new Date(now), claims }).map((s) => `${s.value}${s.suffix} ${s.label}`)).toEqual(APPROVED);
  });

  it('lets a published record decide as soon as the CMS answers', async () => {
    Object.assign(cms, { on: true, rows: [{ slug: 'students', sortOrder: 7, data: { mode: 'manual', value: '3' } }] });
    expect(await getClaims()).toContainEqual({ slug: 'students', sortOrder: 7, mode: 'manual', value: '3' });
  });
});
