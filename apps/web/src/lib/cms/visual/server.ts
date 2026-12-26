import { approvedHeading, publicPath, withoutBrand } from '@hrri/content/paths';
import 'server-only';
import { BRAND, heritageLabel } from '@hrri/shared';
import { cmsPage, listEntries } from '@/lib/cms/read';
import { fromCms } from '@/lib/data';
import { fillTokens, resolveLayout, storedLayout } from './resolve';
import type { ResolvedBlock, TemplateSpec } from './spec';
import { TEMPLATE_BY_ID } from './templates';

/**
 * Public read path for visual CMS layouts.
 * Before the CMS cutover (and outside draft preview) every page renders its code defaults,
 * which are the current approved copy. After cutover, or in a verified staff draft preview,
 * the stored layout of the page (published, or the draft in preview) is merged over them.
 */

export const BASE_TOKENS = () => ({ foundingYear: BRAND.foundingYear, heritage: heritageLabel(), siteName: BRAND.siteName });

/** Named adapters: older document fields that feed a section before code defaults. */
const LEGACY: Record<string, (doc: Record<string, any>) => Record<string, Record<string, unknown>>> = {
  home(doc) {
    const s = (type: string) => (Array.isArray(doc.sections) ? doc.sections.find((x: any) => x?.type === type) : undefined);
    const out: Record<string, Record<string, unknown>> = {};
    const hero = s('hero');
    const facts = s('facts');
    if (hero || facts) out.hero = { ...(hero ? { headingLines: hero.headingLines, lede: hero.lede, primaryCta: hero.primaryCta, secondaryCta: hero.secondaryCta } : {}), ...(facts ? { facts: facts.items } : {}) };
    const paths = s('paths');
    if (paths) out.paths = { heading: paths.heading };
    const enq = s('enquiry');
    if (enq) out.enquiry = { heading: enq.heading, emphasis: enq.emphasis, lede: enq.lede };
    if (doc.seo && !storedLayout(doc)?.blocks.some((b) => b.id === 'seo')) out.seo = { title: doc.seo.title || undefined, description: doc.seo.description || undefined };
    for (const k of Object.keys(out)) for (const f of Object.keys(out[k])) if (out[k][f] === undefined) delete out[k][f];
    return out;
  },
};
/** Legacy "visible" flags of the home page's older sections list. */
const legacyHidden = (doc: Record<string, any>) => (Array.isArray(doc.sections) ? doc.sections.filter((x: any) => x?.visible === false).map((x: any) => String(x.type)) : []);

export function resolveDoc(t: TemplateSpec, doc: Record<string, any> | null): ResolvedBlock[] {
  const blocks = resolveLayout(t, storedLayout(doc), doc && LEGACY[t.id] ? LEGACY[t.id](doc) : {});
  // A page saved before the visual CMS existed may have hidden older sections; respect that.
  if (doc && !storedLayout(doc)) for (const id of legacyHidden(doc)) blocks.forEach((b) => b.id === id && (b.visible = false));
  return blocks;
}

export interface PageCopy {
  blocks: ResolvedBlock[];
  /** Visible, non-archived blocks in rendering order. */
  visible: ResolvedBlock[];
  /** Section field values with tokens filled: copy[section][field]. Serialisable for client components. */
  copy: Record<string, Record<string, any>>;
  shown: (id: string) => boolean;
}

export function fillDeep(v: unknown, vars: Record<string, string | number>): any {
  // Links saved before a page moved go straight to its current address.
  if (typeof v === 'string') return publicPath(fillTokens(v, vars));
  if (Array.isArray(v)) return v.map((x) => fillDeep(x, vars));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fillDeep(x, vars)]));
  return v;
}

export function toCopy(blocks: ResolvedBlock[], vars: Record<string, string | number> = {}): PageCopy {
  const all = { ...BASE_TOKENS(), ...vars };
  const visible = blocks.filter((b) => b.visible && !b.archived);
  const copy = Object.fromEntries(blocks.map((b) => [b.id, fillDeep(b.fields, all)]));
  return { blocks, visible, copy, shown: (id) => visible.some((b) => b.id === id) };
}

/** Layout of a page template. `doc` may be passed when the caller already loaded the page document. */
export async function getPageCopy(templateId: string, vars: Record<string, string | number> = {}, doc?: Record<string, any> | null): Promise<PageCopy> {
  const t = TEMPLATE_BY_ID[templateId];
  if (!t) throw new Error(`Unknown template ${templateId}`);
  if (doc === undefined) doc = (await fromCms()) ? await cmsPage(t.route) : null;
  return withOneHeading(t, toCopy(resolveDoc(t, doc), vars));
}

/** The page heading (H1) is also the SEO title: the approved wording of paths.ts, or else the heading staff entered. */
export function withOneHeading(t: TemplateSpec, page: PageCopy): PageCopy {
  const section = t.sections.find((s) => s.heading);
  if (t.binding !== 'layout' || !section || !page.copy.seo) return page;
  const heading = approvedHeading(t.route) ?? withoutBrand(String(page.copy[section.id].title || page.copy.seo.title));
  page.copy[section.id].title = heading;
  page.copy.seo.title = heading;
  return page;
}

/** Copy of a shared template (a `setting` entry per template). */
export async function getSharedCopy(templateId: string): Promise<PageCopy> {
  const t = TEMPLATE_BY_ID[templateId];
  let doc: Record<string, any> | null = null;
  if (await fromCms()) {
    const rows = await listEntries('setting');
    doc = rows?.find((r) => r.slug === templateId)?.data ?? null;
  }
  return toCopy(resolveDoc(t, doc));
}
