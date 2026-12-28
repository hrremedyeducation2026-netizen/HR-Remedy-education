// The technology library: built-in tools and marks with CMS changes applied.
import { FAMILY_IDS } from './family-copy';
import { FAMILY_TOOLS, PROGRAMME_TOOLS, SOFTWARE, type SoftwareTool } from './software';
import { logoByName, TOOL_LOGOS } from './tool-logos';
import { sameValue as same } from '../same-value';
import type { FamilyId } from './types';

interface Img {
  src: string;
  alt: string;
}

// ── Technology library ─────────────────────────────────────────────────────
export interface TechToolCopy {
  id: string;
  name: string;
  logo: Img & Record<string, unknown>;
  purpose: string;
  application: string;
  activity: string;
  skills: string[];
  visible: boolean;
}
export interface TechAreaCopy {
  area: string;
  named: string[];
  common: string[];
}
const noLogo = () => ({ src: '', alt: '', decorative: false, caption: '', focalX: 50, focalY: 50 });
export const TECH_TOOLS: (TechToolCopy & Record<string, unknown>)[] = Object.values(SOFTWARE).map((t) => ({
  id: t.id,
  name: t.name,
  logo: noLogo(),
  purpose: t.purpose,
  application: t.application,
  activity: t.activity,
  skills: t.skills,
  visible: true,
}));
export const TECH_AREAS: (TechAreaCopy & Record<string, unknown>)[] = FAMILY_IDS.map((f) => ({ area: f, named: FAMILY_TOOLS[f].named, common: FAMILY_TOOLS[f].common }));

/** Only what differs from the built-in library travels to the browser. */
export interface TechOverride {
  /** Changed or new tools. */
  tools: Record<string, TechToolCopy>;
  /** Built-in tools that were hidden or deleted. */
  removed: string[];
  areas?: TechAreaCopy[];
}
export function techOverride(tools: TechToolCopy[], areas: TechAreaCopy[]): TechOverride | undefined {
  const byId = new Map(TECH_TOOLS.map((t) => [t.id, t]));
  const shown = tools.filter((t) => t.visible !== false);
  const changed = shown.filter((t) => !same(t, byId.get(t.id)));
  const removed = TECH_TOOLS.filter((t) => !shown.some((s) => s.id === t.id)).map((t) => t.id);
  const areasChanged = !same(areas, TECH_AREAS);
  if (!changed.length && !removed.length && !areasChanged) return undefined;
  return { tools: Object.fromEntries(changed.map((t) => [t.id, t])), removed, ...(areasChanged ? { areas } : {}) };
}

export interface ToolView extends SoftwareTool {
  /** Address of the logo; empty for a tool without one (SQL), which then shows its name only. */
  logo: string;
}
const logoOf = (id: string, name: string) => TOOL_LOGOS[id] ?? logoByName(name);
/** The tools of one programme (its own assignment first) or training area, ready to render. Unknown ids are skipped. */
export function toolsFor(fam: FamilyId, slug?: string, o?: TechOverride): { named: ToolView[]; common: ToolView[] } {
  const set = (slug && (o?.areas?.find((a) => a.area === slug) ?? PROGRAMME_TOOLS[slug])) || (o?.areas ? (o.areas.find((a) => a.area === fam) ?? { named: [], common: [] }) : FAMILY_TOOLS[fam]);
  const view = (id: string): ToolView[] => {
    const c = o?.tools[id];
    const base = SOFTWARE[id] as SoftwareTool | undefined;
    if (o?.removed.includes(id) || (!c && !base)) return [];
    const t = c ?? base!;
    return [{ id, name: t.name, purpose: t.purpose, application: t.application, activity: t.activity, skills: t.skills, logo: c?.logo.src || logoOf(id, t.name)?.src || '' }];
  };
  const seen = new Set<string>();
  const once = (ids: string[]) => ids.map((x) => x.trim()).filter((x) => x && !seen.has(x) && seen.add(x)).flatMap(view);
  return { named: once(set.named), common: once(set.common) };
}

/** Every tool of a programme or training area in one list, each product once: “MS Excel” added in the CMS is still Microsoft Excel. */
export function gridTools(fam: FamilyId, slug?: string, o?: TechOverride): ToolView[] {
  const { named, common } = toolsFor(fam, slug, o);
  const product = (t: ToolView) => logoOf(t.id, t.name)?.id ?? t.id;
  return [...named, ...common].filter((t, i, all) => all.findIndex((x) => product(x) === product(t)) === i);
}
