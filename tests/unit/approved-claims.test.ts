import { beforeEach, describe, expect, it, vi } from 'vitest';

const cms = vi.hoisted(() => ({ on: false, rows: null as unknown[] | null }));
vi.mock('@/lib/data', () => ({ fromCms: async () => cms.on }));
vi.mock('@/lib/cms/read', () => ({ listEntries: async () => cms.rows }));
import { APPROVED_CLAIMS, getClaims } from '../../apps/web/src/lib/claims';

describe('statistics cards without the CMS', () => {
  beforeEach(() => Object.assign(cms, { on: false, rows: null }));

  it('shows the approved figures when the CMS is off or cannot be read', async () => {
    expect(await getClaims()).toBe(APPROVED_CLAIMS);
    cms.on = true;
    expect(await getClaims()).toBe(APPROVED_CLAIMS);
    expect(APPROVED_CLAIMS.filter((c) => c.visible !== false).map((c) => c.slug)).toEqual(['years', 'students', 'alumni', 'programmes']);
  });

  it('lets the CMS decide as soon as it answers, also when staff emptied the register', async () => {
    Object.assign(cms, { on: true, rows: [] });
    expect(await getClaims()).toBeNull();
    cms.rows = [{ slug: 'students', sortOrder: 7, data: { mode: 'manual', value: '3' } }];
    expect(await getClaims()).toEqual([{ slug: 'students', sortOrder: 7, mode: 'manual', value: '3' }]);
  });
});
