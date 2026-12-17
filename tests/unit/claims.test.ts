import { describe, expect, it } from 'vitest';
import { applyClaims, highlightStats } from '../../apps/web/src/lib/proto/stats';
import { publishBlockers } from '../../apps/web/src/lib/cms/kinds';
import { SOCIAL_DEFAULTS, safeSocial } from '../../apps/web/src/lib/social';

const base = highlightStats({ programmeCount: 42, categoryCount: 6, now: new Date('2026-12-17') });
const clients = (s: ReturnType<typeof highlightStats>) => s.find((x) => x.id === 'clients')!;

describe('claims register', () => {
  it('keeps computed values without claims', () => {
    expect(clients(base).value).toBe(65);
  });

  it('uses a typed figure only when manual and verified', () => {
    expect(clients(applyClaims(base, [{ slug: 'clients', mode: 'manual', value: '70', verification: 'verified' }])).value).toBe(70);
    expect(clients(applyClaims(base, [{ slug: 'clients', mode: 'manual', value: '70', verification: 'pending' }])).value).toBe(65);
    expect(clients(applyClaims(base, [{ slug: 'clients', mode: 'computed', value: '70', verification: 'verified' }])).value).toBe(65);
    expect(clients(applyClaims(base, [{ slug: 'clients', mode: 'manual', value: 'lots', verification: 'verified' }])).value).toBe(65);
  });

  it('applies wording, order and visibility', () => {
    const out = applyClaims(base, [
      { slug: 'clients', label: 'client organisations', suffix: '+', sortOrder: -1 },
      { slug: 'awards', visible: false },
    ]);
    expect(out[0]).toMatchObject({ id: 'clients', label: 'client organisations', suffix: '+' });
    expect(out.some((s) => s.id === 'awards')).toBe(false);
  });

  it('blocks publishing an unverified manual claim', () => {
    expect(publishBlockers('metric', { mode: 'manual', value: '70', verification: 'pending' }).length).toBeGreaterThan(0);
    expect(publishBlockers('metric', { mode: 'manual', value: '70', verification: 'verified', verifiedAt: '2026-12-17', reviewer: 'Owner' })).toEqual([]);
    expect(publishBlockers('metric', { mode: 'computed' })).toEqual([]);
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
