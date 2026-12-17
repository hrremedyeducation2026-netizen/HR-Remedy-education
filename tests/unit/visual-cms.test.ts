import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { diffLayouts, fillTokens, newBlockId, resolveLayout, toStored, validateLayout } from '../../apps/web/src/lib/cms/visual/resolve';
import { CUSTOM_BLOCKS, type ResolvedBlock } from '../../apps/web/src/lib/cms/visual/spec';
import { TEMPLATES, TEMPLATE_BY_ID } from '../../apps/web/src/lib/cms/visual/templates';

const editable = (bs: ResolvedBlock[], t = TEMPLATE_BY_ID.home) => bs.filter((b) => !t.sections.find((s) => s.id === b.id)?.shared);
const fresh = (id: string) => editable(resolveLayout(TEMPLATE_BY_ID[id], null), TEMPLATE_BY_ID[id]);

describe('visual CMS manifest', () => {
  it('has unique template and section ids, and every section names a renderer', () => {
    expect(new Set(TEMPLATES.map((t) => t.id)).size).toBe(TEMPLATES.length);
    for (const t of TEMPLATES) {
      const ids = t.sections.map((s) => s.id);
      expect(new Set(ids).size, t.id).toBe(ids.length);
      for (const s of t.sections) expect(s.component, `${t.id}.${s.id}`).toBeTruthy();
    }
  });

  it.each(TEMPLATES.filter((t) => t.binding !== 'entity').map((t) => t.id))('code defaults of %s pass validation', (id) => {
    const r = validateLayout(TEMPLATE_BY_ID[id], fresh(id));
    expect(r.errors).toEqual({});
    expect(r.ok).toBe(true);
  });

  it('stores only overrides, and an unchanged page stores nothing', () => {
    const t = TEMPLATE_BY_ID.home;
    const blocks = fresh('home');
    const stored = toStored(t, blocks);
    expect(stored.schema).toBe(1);
    expect(stored.blocks.every((b) => Object.keys(b.fields ?? {}).length === 0)).toBe(true);
    const changed = blocks.map((b) => (b.id === 'hero' ? { ...b, fields: { ...b.fields, lede: 'New lede' } } : b));
    const s2 = toStored(t, changed);
    expect(s2.blocks.find((b) => b.id === 'hero')?.fields).toEqual({ lede: 'New lede' });
    // Round trip: the stored overrides resolve back to the same page.
    expect(editable(resolveLayout(t, s2))).toEqual(changed);
  });

  it('keeps new template sections when an older stored order lacks them', () => {
    const t = TEMPLATE_BY_ID.home;
    const stored = toStored(t, fresh('home'));
    stored.blocks = stored.blocks.filter((b) => b.id !== 'faq');
    const ids = resolveLayout(t, stored).map((b) => b.id);
    expect(ids).toContain('faq');
  });

  it('rejects unknown sections, scripts, unsafe links, hidden required sections and a moved heading', () => {
    const t = TEMPLATE_BY_ID.home;
    const base = fresh('home');
    expect(validateLayout(t, [...base, { id: 'evil', visible: true, fields: {} }]).ok).toBe(false);
    const script = base.map((b) => (b.id === 'hero' ? { ...b, fields: { ...b.fields, lede: '<script>alert(1)</script>' } } : b));
    expect(validateLayout(t, script).ok).toBe(false);
    const js = base.map((b) => (b.id === 'hero' ? { ...b, fields: { ...b.fields, primaryCta: { label: 'Go', href: 'javascript:alert(1)' } } } : b));
    expect(validateLayout(t, js).ok).toBe(false);
    const hidden = base.map((b) => (b.id === 'hero' ? { ...b, visible: false } : b));
    expect(validateLayout(t, hidden).ok).toBe(false);
    const moved = [base[1], base[0], ...base.slice(2)];
    expect(validateLayout(t, moved).ok).toBe(false);
  });

  it('refuses reordering on fixed-order templates but allows added blocks', () => {
    const t = TEMPLATE_BY_ID.placements;
    const base = fresh('placements');
    if (base.length > 2) expect(validateLayout(t, [base[0], base[2], base[1], ...base.slice(3)]).ok).toBe(false);
    if (t.addable.includes('callout')) {
      const id = newBlockId('callout', base.map((b) => b.id));
      const fields = Object.fromEntries(CUSTOM_BLOCKS.callout.fields.map((f) => [f.id, f.default]));
      const withBlock = [...base, { id, type: 'callout' as const, visible: true, fields: { ...fields, title: 'Note', body: 'Batches start monthly.' } }];
      expect(validateLayout(t, withBlock).errors).toEqual({});
    }
  });

  it('diffs field changes, order and visibility for the compare view', () => {
    const t = TEMPLATE_BY_ID.home;
    const a = fresh('home');
    const b = a.map((x) => (x.id === 'hero' ? { ...x, fields: { ...x.fields, lede: 'Changed' } } : x));
    expect(diffLayouts(t, a, b).map((c) => c.field)).toContain('Introduction');
    expect(diffLayouts(t, a, a)).toEqual([]);
  });

  it('fills only known tokens', () => {
    expect(fillTokens('Since {foundingYear}, {unknown}', { foundingYear: 2004 })).toBe('Since 2004, {unknown}');
  });

  it('every layout template section is referenced by its renderer', () => {
    // A section id that a page renderer never reads would be an editable field with no effect.
    const files: Record<string, string> = {
      home: 'apps/web/src/app/(site)/page.tsx',
      about: 'apps/web/src/app/(site)/about/page.tsx',
    };
    for (const [id, file] of Object.entries(files)) {
      const src = readFileSync(file, 'utf8');
      for (const s of TEMPLATE_BY_ID[id].sections.filter((x) => !x.shared && x.control !== 'code')) expect(src, `${id}.${s.id}`).toMatch(new RegExp(`['"]?${s.id}['"]?\\s*:|copy\\.${s.id}\\b|c\\.${s.id}\\b|'${s.id}'`));
    }
  });
});
