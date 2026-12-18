import { z } from 'zod';
import { sameValue } from '@/lib/same-value';
import { hrefSchema } from '../kinds';
import { CUSTOM_BLOCKS, CUSTOM_BLOCK_TYPES, type CustomBlockType, type FieldSpec, type ResolvedBlock, type SectionSpec, type StoredBlock, type StoredLayout, type TemplateSpec } from './spec';

/**
 * Pure merge and validation for visual CMS layouts (shared by server, editor and tests).
 *
 * Absent vs empty: a field key missing from a stored block means "use the code default";
 * a key present with '' or [] is an intentional empty value and is kept, so old copy can
 * never silently return. A hidden section stays hidden; an archived custom block is kept
 * for restore but never rendered.
 */

const clone = <T,>(v: T): T => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
export const defaultsFor = (fields: FieldSpec[]) => Object.fromEntries(fields.map((f) => [f.id, clone(f.default)]));
export const editableSections = (t: TemplateSpec) => t.sections.filter((s) => !s.shared);

function fieldsOf(t: TemplateSpec, b: { id: string; type?: CustomBlockType }): FieldSpec[] | null {
  if (b.type) return CUSTOM_BLOCKS[b.type]?.fields ?? null;
  return editableSections(t).find((s) => s.id === b.id)?.fields ?? null;
}

/** Stored layout from a document, tolerating absent or malformed data (treated as "no overrides"). */
export function storedLayout(doc: Record<string, unknown> | null | undefined): StoredLayout | null {
  const l = doc?.layout as StoredLayout | undefined;
  return l && l.schema === 1 && Array.isArray(l.blocks) ? l : null;
}

/**
 * Merges stored blocks over the template. Order = stored order; template sections missing from the
 * stored list (added in code later) are inserted after their preceding template section.
 * `legacy` supplies values from older document fields (see server adapters) before code defaults.
 */
export function resolveLayout(t: TemplateSpec, layout: StoredLayout | null, legacy: Record<string, Record<string, unknown>> = {}): ResolvedBlock[] {
  const specs = editableSections(t);
  const stored = new Map((layout?.blocks ?? []).map((b) => [b.id, b]));
  const order: string[] = [];
  for (const b of layout?.blocks ?? []) if (b.type ? CUSTOM_BLOCK_TYPES.includes(b.type) && t.addable.includes(b.type) : specs.some((s) => s.id === b.id)) order.push(b.id);
  specs.forEach((s, i) => {
    if (order.includes(s.id)) return;
    const prev = specs.slice(0, i).reverse().find((p) => order.includes(p.id));
    order.splice(prev ? order.indexOf(prev.id) + 1 : 0, 0, s.id);
  });
  return order.map((id) => {
    const b = stored.get(id);
    const spec = specs.find((s) => s.id === id);
    const fields = spec?.fields ?? CUSTOM_BLOCKS[b!.type!].fields;
    const values: Record<string, unknown> = {};
    for (const f of fields) {
      if (b && Object.prototype.hasOwnProperty.call(b.fields ?? {}, f.id)) values[f.id] = b.fields[f.id];
      else if (legacy[id] && Object.prototype.hasOwnProperty.call(legacy[id], f.id)) values[f.id] = legacy[id][f.id];
      else values[f.id] = clone(f.default);
    }
    const visible = spec && !spec.optional ? true : (b?.visible ?? true);
    return { id, ...(b?.type ? { type: b.type } : {}), visible, ...(b?.archived ? { archived: true } : {}), fields: values };
  });
}

/** Stores only values that differ from the code default (keeps defaults live for unedited fields). */
export function toStored(t: TemplateSpec, blocks: ResolvedBlock[]): StoredLayout {
  return {
    schema: 1,
    blocks: blocks.map((b) => {
      const fields = fieldsOf(t, b) ?? [];
      const out: Record<string, unknown> = {};
      for (const f of fields) if (b.type || !sameValue(b.fields[f.id], f.default)) out[f.id] = b.fields[f.id];
      return { id: b.id, ...(b.type ? { type: b.type } : {}), visible: b.visible, ...(b.archived ? { archived: true } : {}), fields: out };
    }),
  };
}

// ── Validation ─────────────────────────────────────────────────────────────
const SCRIPTY = /<\s*(script|iframe|object|embed|style)|javascript:|data:text\/html|\bon[a-z]+\s*=/i;
const plain = (max: number) => z.string().max(max, `Keep this under ${max} characters so it fits the layout.`).refine((v) => !SCRIPTY.test(v), 'Plain text only: scripts, embeds, styles and event handlers are not allowed.');
// Media-library or site image: an existing photo name, a site path, or an https URL. No other protocols.
const imageSrc = z.string().max(500).refine((v) => v === '' || /^[a-z0-9][a-z0-9-]{0,80}$/.test(v) || /^\/(media|assets|images)\/[A-Za-z0-9/_.-]+$/.test(v) || /^https:\/\/[^\s<>"']+$/.test(v) || (process.env.NODE_ENV !== 'production' && /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/storage\/v1\/object\/public\/[^\s<>"']+$/.test(v)), 'Choose an image from the media library.');
// Same-page anchors (#pl-form) are allowed in addition to site paths and https links.
const linkHref = z.union([z.string().regex(/^#[A-Za-z][A-Za-z0-9_-]{0,60}$/), hrefSchema.refine((v) => !/^\/\//.test(v), 'Use a site path like /training or a full https:// link.')], { error: 'Use a site path like /training, a same-page link like #form, or a full https:// link.' });

// Only spaces would pass as text but leave an empty heading or an unnamed link.
const notBlank = (v: string) => v === '' || v.trim() !== '';
const BLANK = 'Enter some text, or clear this field.';

function schemaFor(f: FieldSpec, entity = false): z.ZodType {
  const req = (s: z.ZodString) => (f.required ? s.trim().min(1, `${f.label} is required.`) : s);
  switch (f.type) {
    case 'text':
    case 'textarea':
      return f.required ? req(plain(f.max ?? 2000)) : plain(f.max ?? 2000).refine(notBlank, BLANK);
    case 'bool':
      return z.boolean();
    case 'number':
      return z.number().min(f.min ?? 0).max(f.max ?? 1000).nullable();
    case 'lines':
      return z.array(plain(f.type === 'lines' && f.id === 'headingLines' ? 80 : 3000)).max(f.max ?? 60, `Up to ${f.max} lines.`).min(f.min ?? (f.required ? 1 : 0), `Add at least ${f.min ?? 1}.`).refine((v) => !f.required || v.some((x) => x.trim()), 'Add at least one line of text.');
    case 'link':
      return z.object({ label: f.required ? plain(80).trim().min(1, 'Add a button label.') : plain(80).refine(notBlank, BLANK), href: f.required ? linkHref.refine((v) => v !== '', 'Add a destination.') : linkHref }).strict();
    case 'image':
      return z.object({ src: imageSrc, alt: plain(300), decorative: z.boolean(), caption: plain(500), focalX: z.number().min(0).max(100), focalY: z.number().min(0).max(100) }).strict().refine((v) => !v.src || entity || v.decorative || v.alt.trim() !== '' || /^[a-z0-9][a-z0-9-]{0,80}$/.test(v.src), 'Describe the image, or mark it as decorative.');
    case 'video':
      return z.object({ youtubeId: z.union([z.literal(''), z.string().regex(/^[A-Za-z0-9_-]{11}$/, 'Enter an 11-character YouTube video ID.')]), title: plain(160), transcriptUrl: z.union([z.literal(''), z.string().regex(/^https:\/\/[^\s<>"']+$/, 'Use a full https:// link.')]) }).strict().refine((v) => !v.youtubeId || v.title.trim() !== '', 'Give the video a title (used as its accessible name).');
    case 'items': {
      const shape = Object.fromEntries((f.itemFields ?? []).map((s) => [s.id, s.optional ? schemaFor(s, entity).optional() : schemaFor(s, entity)]));
      const min = f.min ?? 0;
      return z.array(z.object(shape).strict()).max(f.max ?? 60, `Up to ${f.max} ${f.itemLabel ?? 'item'}s.`).min(min, min === f.max ? `Exactly ${min} ${f.itemLabel ?? 'item'}s are needed for this layout.` : `Keep at least ${min}.`);
    }
  }
}

const BLOCK_ID = /^[a-z][a-z0-9-]{0,40}$/;
export interface LayoutCheck {
  ok: boolean;
  errors: Record<string, string>;
}

/** Tool ids must be unique, and every assignment must point at an existing tool. */
function checkTechnology(blocks: ResolvedBlock[]): Record<string, string> {
  const errors: Record<string, string> = {};
  const list = (id: string, field: string) => {
    const v = blocks.find((b) => b.id === id)?.fields?.[field];
    return Array.isArray(v) ? (v as Record<string, unknown>[]) : [];
  };
  const ids = list('technology', 'tools').map((x) => String(x.id ?? ''));
  ids.forEach((x, i) => ids.indexOf(x) !== i && (errors[`technology.tools.${i}.id`] = `“${x}” is already used by another tool. Give this one its own id.`));
  const areas = list('tech-areas', 'areas');
  areas.forEach((a, i) => {
    if (areas.findIndex((x) => x.area === a.area) !== i) errors[`tech-areas.areas.${i}.area`] = 'This training area or programme is already in the list.';
    for (const k of ['named', 'common']) {
      const missing = (Array.isArray(a[k]) ? (a[k] as string[]) : []).map((x) => x.trim()).filter((x) => x && !ids.includes(x));
      if (missing.length) errors[`tech-areas.areas.${i}.${k}`] = `No tool has the id ${missing.map((x) => `“${x}”`).join(', ')}.`;
    }
  });
  return errors;
}

/** Validates an edited layout against its template: ids, types, structure locks and every field. */
export function validateLayout(t: TemplateSpec, blocks: ResolvedBlock[]): LayoutCheck {
  const errors: Record<string, string> = {};
  if (!Array.isArray(blocks) || blocks.length > 60) return { ok: false, errors: { _: 'This page has too many sections.' } };
  const seen = new Set<string>();
  const specs = editableSections(t);
  blocks.forEach((b, i) => {
    if (!b || typeof b.id !== 'string' || !BLOCK_ID.test(b.id)) return void (errors[`${i}`] = 'Invalid section id.');
    if (seen.has(b.id)) errors[b.id] = 'Two sections share the same id.';
    seen.add(b.id);
    const spec = specs.find((s) => s.id === b.id);
    if (b.type) {
      if (!t.addable.includes(b.type)) errors[b.id] = 'This section type cannot be added to this page.';
      if (spec) errors[b.id] = 'A custom section cannot reuse a built-in section id.';
    } else if (!spec) errors[b.id] = 'Unknown section for this page.';
    if (spec && !spec.optional && b.visible === false) errors[b.id] = `“${spec.label}” is required and cannot be hidden.`;
    const fields = fieldsOf(t, b);
    if (!fields) return;
    if (!b.fields || typeof b.fields !== 'object') return void (errors[b.id] = 'Missing values.');
    for (const k of Object.keys(b.fields)) if (!fields.some((f) => f.id === k)) errors[`${b.id}.${k}`] = 'Unknown field.';
    for (const f of fields) {
      const r = schemaFor(f, t.binding === 'entity').safeParse(b.fields[f.id]);
      if (!r.success) {
        const issue = r.error.issues[0];
        errors[[b.id, f.id, ...issue.path].join('.')] = issue.message;
      }
    }
  });
  if (!t.reorderable && blocks.filter((b) => !b.type).map((b) => b.id).join() !== specs.map((s) => s.id).filter((id) => blocks.some((b) => b.id === id)).join()) errors._ = 'Sections on this page cannot be reordered.';
  if (t.id === 'shared-technology') Object.assign(errors, checkTechnology(blocks));
  // The page heading stays first among visible sections and is never removed.
  const heading = specs.find((s) => s.heading);
  if (heading) {
    const first = blocks.find((b) => b.visible && !b.archived);
    if (first?.id !== heading.id && t.reorderable) errors[heading.id] = `“${heading.label}” holds the page heading and must stay first.`;
    if (!blocks.some((b) => b.id === heading.id)) errors[heading.id] = 'The page heading section cannot be removed.';
  }
  for (const s of specs) if (!blocks.some((b) => b.id === s.id)) errors[s.id] = `“${s.label}” is missing.`;
  return { ok: Object.keys(errors).length === 0, errors };
}

/** Internal links that point nowhere known (for a pre-publish warning; external links are not checked). */
export function brokenInternalLinks(blocks: ResolvedBlock[], knownRoutes: (p: string) => boolean): string[] {
  const out: string[] = [];
  const visit = (v: unknown) => {
    if (Array.isArray(v)) v.forEach(visit);
    else if (v && typeof v === 'object') {
      const o = v as Record<string, unknown>;
      if (typeof o.href === 'string' && o.href.startsWith('/') && !knownRoutes(o.href.split(/[?#]/)[0] || '/')) out.push(o.href);
      Object.values(o).forEach(visit);
    }
  };
  blocks.filter((b) => b.visible && !b.archived).forEach((b) => visit(b.fields));
  return [...new Set(out)];
}

/** Field-level differences between two resolved layouts (for Compare and conflict screens). */
export function diffLayouts(t: TemplateSpec, before: ResolvedBlock[], after: ResolvedBlock[]): { section: string; field: string; before: unknown; after: unknown }[] {
  const out: { section: string; field: string; before: unknown; after: unknown }[] = [];
  const label = (b: ResolvedBlock) => (b.type ? `${CUSTOM_BLOCKS[b.type].label} (${b.id})` : (t.sections.find((s) => s.id === b.id)?.label ?? b.id));
  const ids = [...new Set([...before.map((b) => b.id), ...after.map((b) => b.id)])];
  if (before.map((b) => b.id).join() !== after.map((b) => b.id).join()) out.push({ section: 'Page', field: 'Section order', before: before.map(label).join(' → '), after: after.map(label).join(' → ') });
  for (const id of ids) {
    const a = before.find((b) => b.id === id);
    const b = after.find((x) => x.id === id);
    if (!a || !b) {
      out.push({ section: label((a ?? b)!), field: 'Section', before: a ? 'present' : 'absent', after: b ? 'added' : 'removed' });
      continue;
    }
    if (a.visible !== b.visible || !!a.archived !== !!b.archived) out.push({ section: label(b), field: 'Visibility', before: a.archived ? 'archived' : a.visible ? 'shown' : 'hidden', after: b.archived ? 'archived' : b.visible ? 'shown' : 'hidden' });
    for (const f of fieldsOf(t, b) ?? []) if (!sameValue(a.fields[f.id], b.fields[f.id])) out.push({ section: label(b), field: f.label, before: a.fields[f.id], after: b.fields[f.id] });
  }
  return out;
}

/** Fills render-time tokens such as {foundingYear}. Unknown tokens are left as typed. */
export const fillTokens = (v: string, vars: Record<string, string | number>) => v.replace(/\{([a-zA-Z]+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

/** A unique id for a new custom block. */
export function newBlockId(type: CustomBlockType, existing: string[]): string {
  let n = 1;
  while (existing.includes(`${type}-${n}`)) n++;
  return `${type}-${n}`;
}

export type { SectionSpec, StoredBlock };
