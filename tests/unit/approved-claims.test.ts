import { beforeEach, describe, expect, it, vi } from 'vitest';

const cms = vi.hoisted(() => ({ on: false, rows: null as unknown[] | null }));
vi.mock('@/lib/data', () => ({ fromCms: async () => cms.on }));
vi.mock('@/lib/cms/read', () => ({ listEntries: async () => cms.rows }));
import { getClaims } from '../../apps/web/src/lib/claims';
import { highlightStats } from '../../apps/web/src/lib/proto/stats';

describe('statistics cards without the CMS', () => {
  beforeEach(() => Object.assign(cms, { on: false, rows: null }));

  it('shows only counted figures when the CMS is off, cannot be read or holds no claims', async () => {
    for (const state of [{ on: false, rows: null }, { on: true, rows: null }, { on: true, rows: [] }]) {
      Object.assign(cms, state);
      const claims = await getClaims();
      expect(claims).toBeNull();
      expect(highlightStats({ programmeCount: 42, categoryCount: 6, claims }).map((s) => s.id)).toEqual(['founded', 'alumni', 'programmes', 'areas']);
    }
  });

  it('passes on the published claims as soon as the CMS answers', async () => {
    Object.assign(cms, { on: true, rows: [{ slug: 'students', sortOrder: 7, data: { mode: 'manual', value: '3' } }] });
    expect(await getClaims()).toEqual([{ slug: 'students', sortOrder: 7, mode: 'manual', value: '3' }]);
  });
});
