import { describe, expect, it } from 'vitest';
import { resolveLayout, validateLayout } from '../../apps/web/src/lib/cms/visual/resolve';
import type { ResolvedBlock } from '../../apps/web/src/lib/cms/visual/spec';
import { TEMPLATE_BY_ID } from '../../apps/web/src/lib/cms/visual/templates';
import { contactDetails, CONTACT_COPY } from '../../apps/web/src/lib/proto/contact';
import { awardsFromDocs, quotesFromDocs, videosFromDocs } from '../../apps/web/src/lib/proto/site-content';
import { TECH_AREAS, TECH_TOOLS, techOverride, toolsFor } from '../../apps/web/src/lib/proto/technology';
import { sameValue } from '../../apps/web/src/lib/same-value';

describe('sameValue', () => {
  it('ignores key order (jsonb does not keep it) but not array order', () => {
    expect(sameValue({ a: 1, b: { c: 2, d: 3 } }, { b: { d: 3, c: 2 }, a: 1 })).toBe(true);
    expect(sameValue(['a', 'b'], ['b', 'a'])).toBe(false);
    expect(sameValue({ a: 1 }, { a: 1, b: 2 })).toBe(false);
  });
});

describe('technology library', () => {
  const tool = (o: Partial<(typeof TECH_TOOLS)[number]>) => ({ ...TECH_TOOLS[0], ...o });

  it('sends nothing to the browser while the library is unchanged', () => {
    expect(techOverride(TECH_TOOLS, TECH_AREAS)).toBeUndefined();
  });

  it('adds, hides, deletes and reorders tools, and prefers a programme assignment', () => {
    const [a, b] = TECH_AREAS.find((x) => x.area === 'hr')!.named;
    const logo = { src: 'https://example.com/new.svg', alt: 'New tool', decorative: false, caption: '', focalX: 50, focalY: 50 };
    const tools = [...TECH_TOOLS.filter((t) => t.id !== a).map((t) => (t.id === b ? { ...t, visible: false } : t)), tool({ id: 'new-tool', name: 'New tool', logo })];
    const areas = [...TECH_AREAS.map((x) => (x.area === 'hr' ? { ...x, named: ['new-tool', ...x.named], common: [] } : x)), { area: 'some-programme', named: ['new-tool'], common: [] }];
    const o = techOverride(tools, areas)!;
    expect(o.removed.sort()).toEqual([a, b].sort());
    const hr = toolsFor('hr', undefined, o).named;
    expect(hr[0]).toMatchObject({ id: 'new-tool', image: { src: logo.src } });
    expect(hr.map((t) => t.id)).not.toContain(a);
    expect(hr.map((t) => t.id)).not.toContain(b);
    expect(toolsFor('hr', 'some-programme', o).named.map((t) => t.id)).toEqual(['new-tool']);
  });

  it('refuses duplicate codes and assignments to a tool that does not exist', () => {
    const t = TEMPLATE_BY_ID['shared-technology'];
    const base = resolveLayout(t, null);
    const set = (id: string, field: string, v: unknown): ResolvedBlock[] => base.map((b) => (b.id === id ? { ...b, fields: { ...b.fields, [field]: v } } : b));
    expect(validateLayout(t, base).errors).toEqual({});
    expect(validateLayout(t, set('technology', 'tools', [...TECH_TOOLS, TECH_TOOLS[0]])).ok).toBe(false);
    expect(validateLayout(t, set('tech-areas', 'areas', [{ area: 'hr', named: ['no-such-tool'], common: [] }])).errors).toHaveProperty('tech-areas.areas.0.named');
  });
});

describe('contact details', () => {
  it('builds safe links from the edited values', () => {
    const c = contactDetails({ ...CONTACT_COPY, phone: '+91 98765 43210', email: 'x@example.com' });
    expect(c.phoneHref).toBe('tel:+919876543210');
    expect(c.mailHref).toBe('mailto:x@example.com');
    expect(c.whatsappHref).toMatch(/^https:\/\/wa\.me\/919876543210\?text=/);
  });
});

describe('record mappers', () => {
  it('never throw on empty input', () => {
    for (const f of [awardsFromDocs, videosFromDocs, quotesFromDocs]) expect(f([])).toEqual([]);
  });
});

describe('student video numbers', () => {
  it('gives a new video the next free number, even when it is listed first', () => {
    const v = (slug: string, youtubeId: string) => ({ slug, area: 'hr', youtubeId });
    const out = videosFromDocs([v('a-new-video', 'a'), v('video-hr-1', 'b'), v('video-hr-2', 'c')] as never);
    expect(out.map((x) => x.n)).toEqual([3, 1, 2]);
  });
});
