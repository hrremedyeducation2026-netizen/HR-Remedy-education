// The technology library: built-in tools and marks with CMS changes applied.
import { FAMILY_IDS } from './family-copy';
import { FAMILY_TOOLS, PROGRAMME_TOOLS, SEMANTIC_ICON, SOFTWARE, type Logo, type SemanticIcon, type SoftwareTool } from './software';
import { sameValue as same } from '../same-value';
import type { FamilyId } from './types';

interface Img {
  src: string;
  alt: string;
}

// ── Technology library ─────────────────────────────────────────────────────
export const SEMANTIC_ICON_NAMES: SemanticIcon[] = ['sheet', 'chart', 'meeting', 'erp', 'timeline', 'cloud', 'code', 'people', 'payroll', 'search', 'ledger', 'stats', 'form', 'trial', 'database'];

export interface TechToolCopy {
  id: string;
  name: string;
  logo: Img & Record<string, unknown>;
  icon: string;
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
  icon: SEMANTIC_ICON[t.id] ?? 'database',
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

export interface ToolView extends Omit<SoftwareTool, 'logo'> {
  mark: Logo | null;
  image: Img | null;
  icon: SemanticIcon;
}
const asIcon = (v: string): SemanticIcon => (SEMANTIC_ICON_NAMES.includes(v as SemanticIcon) ? (v as SemanticIcon) : 'database');
/** The tools of one programme (its own assignment first) or training area, ready to render. Unknown ids are skipped. */
export function toolsFor(fam: FamilyId, slug?: string, o?: TechOverride): { named: ToolView[]; common: ToolView[] } {
  const set = (slug && (o?.areas?.find((a) => a.area === slug) ?? PROGRAMME_TOOLS[slug])) || (o?.areas ? (o.areas.find((a) => a.area === fam) ?? { named: [], common: [] }) : FAMILY_TOOLS[fam]);
  const view = (id: string): ToolView[] => {
    const c = o?.tools[id];
    const base = SOFTWARE[id] as SoftwareTool | undefined;
    if (o?.removed.includes(id) || (!c && !base)) return [];
    if (!c) return [{ ...base!, mark: base!.logo, image: null, icon: asIcon(SEMANTIC_ICON[id] ?? 'database') }];
    return [{ id, name: c.name, purpose: c.purpose, application: c.application, activity: c.activity, skills: c.skills, mark: base?.logo ?? null, image: c.logo.src ? { src: c.logo.src, alt: c.logo.alt } : null, icon: asIcon(c.icon) }];
  };
  const seen = new Set<string>();
  const once = (ids: string[]) => ids.map((x) => x.trim()).filter((x) => x && !seen.has(x) && seen.add(x)).flatMap(view);
  return { named: once(set.named), common: once(set.common) };
}
