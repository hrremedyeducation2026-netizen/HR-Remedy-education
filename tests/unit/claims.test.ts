import { describe, expect, it } from 'vitest';
import { applyClaims, highlightStats } from '../../apps/web/src/lib/proto/stats';
import { publishBlockers } from '../../apps/web/src/lib/cms/kinds';
import { HISTORY } from '../../apps/web/src/lib/proto/legacy-content';
import { SOCIAL_DEFAULTS, safeSocial } from '../../apps/web/src/lib/social';

const base = highlightStats({ programmeCount: 42, categoryCount: 6 });
const alumni = (s: ReturnType<typeof highlightStats>) => s.find((x) => x.id === 'alumni')!;

describe('claims register', () => {
  it('keeps computed values without claims', () => {
    expect(alumni(base).value).toBe(106);
  });

  it('uses a typed figure only when manual and verified', () => {
    expect(alumni(applyClaims(base, [{ slug: 'alumni', mode: 'manual', value: '70', verification: 'verified' }])).value).toBe(70);
    expect(alumni(applyClaims(base, [{ slug: 'alumni', mode: 'manual', value: '70', verification: 'pending' }])).value).toBe(106);
    expect(alumni(applyClaims(base, [{ slug: 'alumni', mode: 'manual', value: '70', verification: 'management' }])).value).toBe(106);
    expect(alumni(applyClaims(base, [{ slug: 'alumni', mode: 'computed', value: '70', verification: 'verified' }])).value).toBe(106);
    expect(alumni(applyClaims(base, [{ slug: 'alumni', mode: 'manual', value: 'lots', verification: 'verified' }])).value).toBe(106);
  });

  it('applies wording, order and visibility', () => {
    const out = applyClaims(base, [
      { slug: 'alumni', label: 'employer organisations', suffix: '+', sortOrder: -1 },
      { slug: 'awards', visible: false },
    ]);
    expect(out[0]).toMatchObject({ id: 'alumni', label: 'employer organisations', value: 106, suffix: '' });
    // A unit left over from a typed figure never lands on the counted one ("106 Lakh").
    expect(alumni(applyClaims(base, [{ slug: 'alumni', mode: 'computed', value: '', prefix: 'over ', suffix: ' Lakh' }]))).toMatchObject({ value: 106, prefix: undefined, suffix: '' });
    expect(alumni(applyClaims(base, [{ slug: 'alumni', mode: 'manual', value: '120', suffix: '+', verification: 'verified' }]))).toMatchObject({ value: 120, suffix: '+' });
    expect(out.some((s) => s.id === 'awards')).toBe(false);
  });

  it('has no learner total in the company history: no record supports one', () => {
    expect(JSON.stringify(HISTORY.milestones)).not.toMatch(/\d+\s*K\b|\d,\d{3}|students trained/i);
  });

  it('blocks publishing an unverified manual claim', () => {
    expect(publishBlockers('metric', { mode: 'manual', value: '70', verification: 'pending' }).length).toBeGreaterThan(0);
    expect(publishBlockers('metric', { mode: 'manual', value: '70', verification: 'verified', verifiedAt: '2026-12-17', reviewer: 'Owner' })).toEqual([]);
    expect(publishBlockers('metric', { mode: 'manual', value: '70', verification: 'management', verifiedAt: '2026-12-17', reviewer: 'Owner' }).length).toBeGreaterThan(0);
    expect(publishBlockers('metric', { mode: 'computed' })).toEqual([]);
    // A card can always be hidden, whatever its figure.
    expect(publishBlockers('metric', { mode: 'manual', value: '70', verification: 'management', visible: false })).toEqual([]);
  });
});

describe('social accounts', () => {
  it('keeps all four approved profiles, both Facebook pages separately', () => {
    const out = safeSocial(SOCIAL_DEFAULTS);
    expect(out).toHaveLength(4);
    expect(out.filter((a) => a.platform === 'facebook').map((a) => a.label)).toEqual(['Facebook — HR Remedy India', 'Facebook — HR Remedy Pune']);
    expect(out[2].href).toBe('https://www.facebook.com/HRRemedyPune/?ref=NONE_xav_ig_profile_page_web#');
  });

  it('drops hidden, non-https and off-platform links', () => {
    expect(
      safeSocial([
        { id: 'a', platform: 'facebook', label: 'x', href: 'http://www.facebook.com/x' },
        { id: 'b', platform: 'facebook', label: 'x', href: 'https://evil.example/facebook.com' },
        { id: 'c', platform: 'youtube', label: 'x', href: 'https://www.youtube.com/@x', visible: false },
        { id: 'd', platform: 'myspace', label: 'x', href: 'https://myspace.com/x' },
        { id: 'e', platform: 'instagram', label: 'x', href: 'javascript:alert(1)' },
      ]),
    ).toEqual([]);
  });
});
