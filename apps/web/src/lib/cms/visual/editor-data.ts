import 'server-only';
import { withFoundingYear } from '@hrri/shared';
import { editableDoc, type EntryRow } from '@/lib/admin/editable';
import type { UserSupabase } from '@/lib/supabase/server';
import { BASE_TOKENS, resolveDoc } from './server';
import type { ResolvedBlock, TemplateSpec } from './spec';
import { OTHER_ROUTES, SEO_DESCRIPTION_MAX, SEO_TITLE_MAX, TEMPLATE_BY_ID, TEMPLATES, entityTemplate } from './templates';
import { fillTokens, toStored } from './resolve';

/**
 * Staff-side loading and mapping for the visual editor. Uses the signed-in user's own client,
 * so every read is limited by RLS exactly like the rest of the admin.
 */

export type PageKey = { t: TemplateSpec; entryId: string | null };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Parses "t:<template>" or "e:<entry uuid>". Entity templates are resolved from the entry's kind. */
export async function parsePageKey(db: UserSupabase, key: string): Promise<PageKey | null> {
  if (key.startsWith('t:')) {
    const t = TEMPLATE_BY_ID[key.slice(2)];
    if (!t || t.binding === 'entity') return null;
    const kind = t.binding === 'shared' ? 'setting' : 'page';
    const q = () => db.from('content_entries').select('id').eq('kind', kind).neq('status', 'archived').limit(1);
    // A published page owns its path; a never-published draft has no path yet and is found by slug.
    const byPath = t.binding === 'layout' ? (await q().eq('path', t.route)).data?.[0] : undefined;
    const bySlug = byPath ? undefined : (await q().eq('slug', t.id)).data?.[0];
    return { t, entryId: (byPath ?? bySlug)?.id ?? null };
  }
  if (key.startsWith('e:') && UUID.test(key.slice(2))) {
    const { data } = await db.from('content_entries').select('id, kind').eq('id', key.slice(2)).maybeSingle();
    const t = data ? entityTemplate(data.kind) : null;
    return t && data ? { t, entryId: data.id } : null;
  }
  return null;
}

// ── Entity mapping (programme/category/article documents) ───────────────────
const emptyImage = (src = '') => ({ src, alt: '', decorative: false, caption: '', focalX: 50, focalY: 50 });

export function entityBlocks(t: TemplateSpec, doc: Record<string, any>): ResolvedBlock[] {
  return t.sections
    .filter((s) => !s.shared)
    .map((s) => ({
      id: s.id,
      visible: s.id === 'video' ? !!doc.video?.youtubeId : true,
      fields: Object.fromEntries(
        s.fields.map((f) => {
          const v = f.id.includes('.') ? f.id.split('.').reduce<any>((o, k) => o?.[k], doc) : doc[f.id];
          if (f.type === 'image') return [f.id, emptyImage(typeof v === 'string' ? v : '')];
          if (f.type === 'video') return [f.id, { youtubeId: v?.youtubeId ?? '', title: v?.title ?? '', transcriptUrl: v?.transcriptUrl ?? '' }];
          if (v === null || v === undefined) return [f.id, JSON.parse(JSON.stringify(f.default))];
          return [f.id, v];
        }),
      ),
    }));
}

export function applyEntityBlocks(t: TemplateSpec, doc: Record<string, any>, blocks: ResolvedBlock[]): Record<string, any> {
  const out = { ...doc };
  for (const b of blocks) {
    const s = t.sections.find((x) => x.id === b.id);
    if (!s || s.control === 'code') continue;
    for (const f of s.fields) {
      const v = b.fields[f.id];
      if (f.type === 'image') out[f.id] = (v as { src: string }).src;
      else if (f.type === 'video') out.video = b.visible && (v as { youtubeId: string }).youtubeId ? v : null;
      else if (f.id === 'duration') out.duration = v === '' ? null : v;
      else if (f.id.includes('.')) {
        // Nested document field such as seo.h1: copy the parent object, never drop its other keys.
        const [parent, key] = f.id.split('.');
        out[parent] = { ...(out[parent] ?? {}), [key]: v };
      }
      else out[f.id] = v;
    }
  }
  return out;
}

// ── Layout documents ───────────────────────────────────────────────────────
export function newLayoutDoc(t: TemplateSpec): Record<string, any> {
  if (t.binding === 'shared') return { slug: t.id, name: t.label, sortOrder: 0, featured: false, values: {} };
  return {
    slug: t.id,
    path: t.route,
    title: t.label,
    sortOrder: 0,
    featured: false,
    featuredProgrammes: [],
    sections: [],
    // The page reads its search values from the "seo" section; applyLayoutBlocks keeps this copy in step.
    seo: { title: t.seo?.title ?? t.label, description: t.seo?.description ?? '', h1: '', primaryKeyword: '', secondaryKeywords: [], canonical: '', ogImage: '', noindex: false },
  };
}

// The document copy must stand on its own, so site-wide tokens are filled; page tokens stay as written.
// It is cut to the document limits: the page itself shows the full value from the "seo" section.
const fill = (v: unknown, max: number) => fillTokens(withFoundingYear(String(v ?? '')), BASE_TOKENS()).slice(0, max);

/** Writes edited blocks into a layout document. The home page also keeps its older sections list in step. */
export function applyLayoutBlocks(t: TemplateSpec, doc: Record<string, any>, blocks: ResolvedBlock[]): Record<string, any> {
  const out: Record<string, any> = { ...doc, layout: toStored(t, blocks) };
  const seo = blocks.find((b) => b.id === 'seo')?.fields;
  if (seo) out.seo = { ...out.seo, title: fill(seo.title, SEO_TITLE_MAX), description: fill(seo.description, SEO_DESCRIPTION_MAX) };
  if (t.id === 'home') {
    const f = (id: string) => blocks.find((b) => b.id === id);
    const hero = f('hero')!;
    const vis = (id: string) => f(id)?.visible !== false;
    out.sections = [
      { type: 'hero', visible: true, headingLines: hero.fields.headingLines, lede: hero.fields.lede, primaryCta: hero.fields.primaryCta, secondaryCta: hero.fields.secondaryCta, animation: 'career-journey' },
      { type: 'facts', visible: true, items: hero.fields.facts },
      { type: 'paths', visible: vis('paths'), heading: f('paths')!.fields.heading },
      { type: 'enquiry', visible: vis('enquiry'), heading: f('enquiry')!.fields.heading, emphasis: f('enquiry')!.fields.emphasis, lede: f('enquiry')!.fields.lede },
    ];
  }
  return out;
}

export interface EditorSnapshot {
  version: number | null;
  status: string | null;
  publishedVersion: number | null;
  updatedAt: string | null;
  draft: ResolvedBlock[];
  published: ResolvedBlock[];
  doc: Record<string, any> | null;
  path: string | null;
  row?: EntryRow;
}

export async function loadSnapshot(db: UserSupabase, k: PageKey): Promise<EditorSnapshot> {
  if (!k.entryId) {
    const blocks = resolveDoc(k.t, null);
    return { version: null, status: null, publishedVersion: null, updatedAt: null, draft: blocks, published: blocks, doc: null, path: k.t.binding === 'layout' ? k.t.route : null };
  }
  const { data: e } = await db.from('content_entries').select('id, kind, path, status, published, published_at, published_version, content_drafts(data, version, updated_at)').eq('id', k.entryId).single();
  const d = (Array.isArray((e as any).content_drafts) ? (e as any).content_drafts[0] : (e as any).content_drafts) as { data: Record<string, any>; version: number; updated_at: string };
  const row = e as unknown as EntryRow;
  // Staff edit (and compare with) what the page shows, including built-in text that the record does not hold yet.
  const own = (doc: Record<string, any>) => (k.t.binding === 'entity' ? editableDoc(row, doc).doc : doc);
  const toBlocks = (doc: Record<string, any> | null) => (k.t.binding === 'entity' ? entityBlocks(k.t, doc ? own(doc) : {}) : resolveDoc(k.t, doc));
  return {
    version: d.version,
    status: e!.status,
    publishedVersion: e!.published_version,
    updatedAt: d.updated_at,
    draft: toBlocks(d.data),
    published: e!.published ? toBlocks(e!.published as Record<string, any>) : resolveDoc(k.t, null),
    doc: own(d.data),
    row,
    path: e!.path ?? (k.t.binding === 'layout' ? k.t.route : null),
  };
}

/** Known public routes, for broken-link warnings and the affected-pages list. */
export const STATIC_ROUTES = [...new Set([...TEMPLATES.filter((t) => t.binding === 'layout').map((t) => t.route), ...OTHER_ROUTES.filter((r) => r.status === 'utility' && !r.route.includes('[')).map((r) => r.route)])];
