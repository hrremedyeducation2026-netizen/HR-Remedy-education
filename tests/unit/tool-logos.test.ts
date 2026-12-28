import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { FAMILY_IDS } from '../../apps/web/src/lib/proto/family-copy';
import { FAMILY_TOOLS, PROGRAMME_TOOLS, SOFTWARE } from '../../apps/web/src/lib/proto/software';
import { gridTools, techOverride, TECH_AREAS, TECH_TOOLS } from '../../apps/web/src/lib/proto/technology';
import SOURCES from '../../apps/web/src/lib/proto/tool-logo-sources.json';
import { logoByName, TOOL_LOGOS } from '../../apps/web/src/lib/proto/tool-logos';

const PUBLIC = path.resolve(__dirname, '../../apps/web/public');
const DIR = path.join(PUBLIC, 'images/tools');
/** SQL is a language, not a product: nobody publishes a logo for it. It has the only general icon the owner approved. */
const GENERAL_ICONS = ['sql'];

describe('tool logo register', () => {
  it('has a mark for every tool in the library, under the same name, and a general icon for SQL only', () => {
    expect(Object.keys(SOFTWARE).filter((id) => !TOOL_LOGOS[id])).toEqual([]);
    expect(Object.keys(TOOL_LOGOS)).toHaveLength(102);
    for (const t of Object.values(SOFTWARE)) expect(TOOL_LOGOS[t.id].name).toBe(t.name);
    expect(Object.values(TOOL_LOGOS).filter((t) => t.icon).map((t) => t.id)).toEqual(GENERAL_ICONS);
    expect(TOOL_LOGOS.sql.alt).not.toMatch(/logo/i);
  });

  it('points at files that exist, has no unused files, and records where each came from', () => {
    const used = new Set(Object.values(TOOL_LOGOS).map((t) => t.src));
    for (const src of used) expect(existsSync(path.join(PUBLIC, src)), src).toBe(true);
    expect(readdirSync(DIR).map((f) => `/images/tools/${f}`).sort()).toEqual([...used].sort());
    expect(Object.keys(SOURCES).sort()).toEqual(Object.keys(TOOL_LOGOS).sort());
    for (const [id, s] of Object.entries(SOURCES)) {
      expect(`/images/tools/${s.file}`, id).toBe(TOOL_LOGOS[id].src);
      expect(s.source, id).toMatch(GENERAL_ICONS.includes(id) ? /^Drawn for this website$/ : /^https:\/\//);
      expect(s.licence, id).not.toBe('');
    }
  });

  it('SVG files hold no scripts, handlers or outside references', () => {
    for (const f of readdirSync(DIR).filter((x) => x.endsWith('.svg'))) {
      const svg = readFileSync(path.join(DIR, f), 'utf8').replace(/\sxmlns(:\w+)?="[^"]*"/g, '');
      expect(svg, f).not.toMatch(/<script|<foreignObject|<iframe|\son\w+\s*=|javascript:|<!ENTITY|@import|https?:\/\//i);
      expect(svg, f).toMatch(/<svg[^>]* viewBox="/);
    }
  });

  it('gives one logo for every way a tool is written, and nothing for things that are not products', () => {
    for (const n of ['Excel', 'MS Excel', 'Microsoft Excel', 'Advanced Excel']) expect(logoByName(n)?.id, n).toBe('excel');
    for (const n of ['Power BI', 'PowerBI', 'Microsoft Power BI']) expect(logoByName(n)?.id, n).toBe('powerbi');
    expect(logoByName('Zoho')?.id).toBe('zohoapp');
    expect(logoByName('Java')?.id).toBe('java');
    expect(logoByName('JavaScript')?.id).toBe('javascript');
    for (const n of ['Design tools', 'Audit checklists', 'SQL joins', '']) expect(logoByName(n), n).toBeUndefined();
    const names = Object.values(TOOL_LOGOS).flatMap((t) => [t.name, ...t.aliases]).map((n) => n.toLowerCase().replace(/[^a-z0-9]/g, ''));
    expect(new Set(names).size).toBe(names.length);
  });
});

describe('the tools grid', () => {
  it('shows every tool of all 15 training areas and every programme once, in the same order as before', () => {
    // Fixed numbers on purpose: a tool may only disappear by changing this line too.
    const count = { hr: 10, dm: 12, fin: 7, scm: 6, mkt: 7, ops: 7, hcm: 4, ib: 4, cr: 6, pharma: 4, it: 14, ai: 12, cloud: 10, ds: 10, ent: 7 };
    expect(Object.fromEntries(FAMILY_IDS.map((f) => [f, gridTools(f).length]))).toEqual(count);
    for (const f of FAMILY_IDS) expect(gridTools(f).map((t) => t.id)).toEqual([...FAMILY_TOOLS[f].named, ...FAMILY_TOOLS[f].common]);
    for (const [slug, s] of Object.entries(PROGRAMME_TOOLS)) expect(gridTools('hr', slug).map((t) => t.id)).toEqual([...s.named, ...s.common]);
  });

  it('shows a product once even when the CMS adds it again under another name, with the built-in logo', () => {
    const again = { ...TECH_TOOLS[0], id: 'ms-excel-2', name: 'MS Excel' };
    const other = { ...TECH_TOOLS[0], id: 'pbi', name: 'PowerBI' };
    const areas = TECH_AREAS.map((a) => (a.area === 'ib' ? { ...a, common: [...a.common, 'ms-excel-2', 'pbi'] } : a));
    const ib = gridTools('ib', undefined, techOverride([...TECH_TOOLS, again, other], areas));
    expect(ib.map((t) => t.id)).toEqual(['excel', 'tally', 'sap', 'gsheets', 'pbi']);
    expect(ib.at(-1)!.logo).toBe(TOOL_LOGOS.powerbi.src);
  });
});
