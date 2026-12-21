import { describe, expect, it } from 'vitest';
import titles from '../../apps/web/src/lib/proto/data/video-titles.json';
import { STUDENT_VIDEOS } from '../../apps/web/src/lib/proto/content';

type Entry = { title: string | null; display?: string; status: 'ok' | 'unavailable'; checked: string };
const T = titles as Record<string, Entry>;

describe('success-story video titles', () => {
  it('has a recorded oEmbed result for every video and none for unknown ids', () => {
    expect(Object.keys(T).sort()).toEqual(STUDENT_VIDEOS.map((v) => v.id).sort());
  });
  it('stores a real title only when the video was available; never a generic label', () => {
    for (const e of Object.values(T)) {
      expect(e.status === 'ok').toBe(!!e.title);
      if (e.title) expect(e.title).not.toMatch(/student testimonial|learner$/i);
      expect(e.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
  it('shows no unverified placement or salary claim on the site; the original title is kept', () => {
    const shown = Object.values(T).map((e) => e.display ?? e.title ?? '');
    for (const s of shown) expect(s).not.toMatch(/\d+\s*%|LPA|package of|placement assistance/i);
    expect(T['JGflvEWEcFM'].title).toMatch(/6 LPA/);
    expect(T['eEPwUSYffUM'].title).toMatch(/100% Placement/);
    expect(Object.values(T).filter((e) => e.display)).toHaveLength(2);
  });
  it('keeps the three areas, 13 videos', () => {
    expect(STUDENT_VIDEOS).toHaveLength(13);
    expect(new Set(STUDENT_VIDEOS.map((v) => v.area))).toEqual(new Set(['hr', 'cr', 'dm']));
  });
});
