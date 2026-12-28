import { describe, expect, it } from 'vitest';
import { PROGRAMME_TOOLS, SOFTWARE } from '../../apps/web/src/lib/proto/software';
import { toolsFor } from '../../apps/web/src/lib/proto/technology';
import { TOOL_LOGOS } from '../../apps/web/src/lib/proto/tool-logos';
import { BROCHURE_OVERLAYS } from '@hrri/content';

describe('programme tool registry', () => {
  it('every assigned id exists once in the registry', () => {
    for (const [slug, set] of Object.entries(PROGRAMME_TOOLS)) {
      expect(new Set(set.named).size, slug).toBe(set.named.length);
      for (const id of [...set.named, ...set.common]) expect(SOFTWARE[id], `${slug}:${id}`).toBeTruthy();
    }
  });
  it('digital marketing lists all 25 brochure tools', () => {
    expect(PROGRAMME_TOOLS['digital-marketing-with-ai'].named).toHaveLength(25);
    expect(BROCHURE_OVERLAYS.find((o) => o.slug === 'digital-marketing-with-ai')?.fields.tools).toHaveLength(25);
  });
  it('a programme with brochure tools renders them without a CMS override, and the CMS can still replace them', () => {
    expect(toolsFor('dm', 'digital-marketing-with-ai').named).toHaveLength(25);
    const o = { tools: {}, removed: [], areas: [{ area: 'digital-marketing-with-ai', named: ['canva'], common: [] }] };
    expect(toolsFor('dm', 'digital-marketing-with-ai', o).named.map((t) => t.id)).toEqual(['canva']);
  });
  it('every tool has a full name, and every digital marketing tool has its official logo', () => {
    for (const t of Object.values(SOFTWARE)) expect(t.name.trim()).not.toBe('');
    for (const id of PROGRAMME_TOOLS['digital-marketing-with-ai'].named) expect(TOOL_LOGOS[id], id).toBeTruthy();
  });
});
