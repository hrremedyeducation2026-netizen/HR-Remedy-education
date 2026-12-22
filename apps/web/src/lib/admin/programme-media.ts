import 'server-only';
import { PROGRAMMES } from '@hrri/content';
import { PHOTOS } from '@/lib/proto/site';

type Doc = Record<string, any>;
export interface ImageDoc {
  src: string;
  alt: string;
  decorative: boolean;
  caption: string;
  focalX: number;
  focalY: number;
}
const image = (v: Partial<ImageDoc> & { src: string }): ImageDoc => ({ alt: '', decorative: false, caption: '', focalX: 50, focalY: 50, ...v });
/** A gallery entry stored as a site photo name becomes a full image with that photo's own description. */
const fromName = (n: string): ImageDoc => image({ src: n, alt: PHOTOS[n]?.alt ?? '', caption: PHOTOS[n]?.caption ?? '' });

/** The repository (built-in) thumbnail and gallery of a programme, used when the CMS has none of its own. */
export function builtIn(categorySlug: string, slug: string) {
  const p = PROGRAMMES.find((x) => x.categorySlug === categorySlug && x.slug === slug);
  return { thumbnail: p?.thumbnail ? image({ src: p.thumbnail.src, alt: p.thumbnail.alt }) : null, gallery: (p?.gallery ?? []).map((g) => (typeof g === 'string' ? fromName(g) : image(g))) };
}

/** Programme document with the thumbnail and gallery the website actually shows, and which of them were filled in. */
export function builtInProgrammeMedia(categorySlug: string, data: Doc): { data: Doc; filled: ('thumbnail' | 'gallery')[] } {
  const b = builtIn(categorySlug, String(data.slug ?? ''));
  const out: Doc = { ...data };
  const filled: ('thumbnail' | 'gallery')[] = [];
  if (!data.thumbnail && b.thumbnail) {
    out.thumbnail = b.thumbnail;
    filled.push('thumbnail');
  }
  if (Array.isArray(data.gallery)) out.gallery = data.gallery.map((g: unknown) => (typeof g === 'string' ? fromName(g) : g));
  else if (b.gallery.length) {
    out.gallery = b.gallery;
    filled.push('gallery');
  }
  return { data: out, filled };
}

/** What a programme shows right now: its own media, else the built-in media. */
export function effectiveMedia(categorySlug: string, data: Doc): { thumbnail: ImageDoc | null; gallery: ImageDoc[]; own: { thumbnail: boolean; gallery: boolean } } {
  const m = builtInProgrammeMedia(categorySlug, data).data;
  return { thumbnail: (m.thumbnail as ImageDoc | null) ?? null, gallery: (m.gallery as ImageDoc[] | undefined) ?? [], own: { thumbnail: Boolean(data.thumbnail), gallery: Array.isArray(data.gallery) } };
}

/** Programmes (not archived) with category and the media the website shows, for the media managers. */
export async function listProgrammeMedia(db: import('@/lib/admin/auth').Staff['db']) {
  const [{ data: cats }, { data: rows }] = await Promise.all([
    db.from('content_entries').select('id, slug, content_drafts(data)').eq('kind', 'category').neq('status', 'archived'),
    db.from('content_entries').select('id, slug, status, parent_id, published_version, content_drafts!inner(data, version)').eq('kind', 'programme').neq('status', 'archived').order('parent_id').order('sort_order').limit(500),
  ]);
  const one = <T,>(v: T | T[] | null | undefined) => (Array.isArray(v) ? v[0] : v) ?? undefined;
  const cat = new Map((cats ?? []).map((c: any) => [c.id, { slug: c.slug as string, name: (one(c.content_drafts) as any)?.data?.name ?? c.slug }]));
  return (rows ?? []).map((r: any) => {
    const d = one(r.content_drafts) as { data: Doc; version: number };
    const c = cat.get(r.parent_id) ?? { slug: '', name: '—' };
    return { id: r.id as string, slug: r.slug as string, status: r.status as string, changed: r.status === 'published' && d.version !== r.published_version, version: d.version, title: String(d.data.title ?? r.slug), category: c.name as string, ...effectiveMedia(c.slug, d.data) };
  });
}
export const imageUrl = (src: string, size: 640 | 1200 = 640) => (src.includes('/') ? src : `/assets/images/${src}-${size}.webp`);
