import { existsSync, readdirSync, readFileSync } from 'node:fs';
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

  it('every editable field is read somewhere on the public site', () => {
    // A field that no renderer reads would be an editable box with no effect.
    const root = 'apps/web/src/';
    const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : /\.tsx?$/.test(e.name) ? [readFileSync(`${d}/${e.name}`, 'utf8')] : []));
    const src = [...walk(`${root}app/(site)`), ...['proto', 'layout', 'home', 'landing', 'cms', 'animation'].flatMap((d) => (existsSync(`${root}components/${d}`) ? walk(`${root}components/${d}`) : [])), ...['contact', 'family-copy', 'site-content', 'technology'].map((f) => readFileSync(`${root}lib/proto/${f}.ts`, 'utf8')), readFileSync(`${root}lib/cms/visual/metadata.ts`, 'utf8')].join('\n');
    const dead: string[] = [];
    for (const t of TEMPLATES.filter((x) => x.binding !== 'entity')) for (const s of t.sections.filter((x) => !x.shared)) for (const f of s.fields) if (!new RegExp(`[.]${f.id}\\b|[{,]\\s*${f.id}\\s*[,}:]|'${f.id}'`).test(src)) dead.push(`${t.id}.${s.id}.${f.id}`);
    expect(dead).toEqual([]);
  });

  it('every section link to another editor points at an existing template', () => {
    for (const t of TEMPLATES) for (const s of t.sections) if (s.editIn) expect(TEMPLATE_BY_ID[s.editIn.slice(2)], `${t.id}.${s.id}`).toBeTruthy();
  });

  it('every section without fields says where its content is managed', () => {
    for (const t of TEMPLATES) for (const s of t.sections.filter((x) => !x.shared && !x.fields.length)) expect(s.codeNote || s.editIn, `${t.id}.${s.id}`).toBeTruthy();
  });
});
