import 'server-only';
import { LANDING_PAGES, SUPPORT_CONTENT, editableSupport, hasApprovedHeading } from '@hrri/content';
import { publicPath } from '@hrri/content/paths';
import type { LandingPage } from '@hrri/shared';
import { publicPathFor, type ContentKind } from '@/lib/cms/kinds';
import { sameDocument } from '@/lib/cms/read';
import { BUILT_IN_PAGES, RETIRED_ROWS, unedited } from '@/lib/data';
import { pageLinks } from '@/lib/page-links';
import type { Staff } from './auth';

type Doc = Record<string, any>;
export interface EntryRow {
  kind: ContentKind;
  path: string | null;
  status: string;
  published: unknown;
  published_at: string | null;
}

/** A built-in page as CMS fields. The support text goes into the record, so staff can change and remove it. */
function pageFields(p: LandingPage): Doc {
  const { status: _status, updatedAt: _updatedAt, ...fields } = editableSupport(p, p.path);
  return fields;
}

/** A new record for a page that so far has only its built-in text. */
export function newFromBuiltIn(path: string): Doc | null {
  const page = BUILT_IN_PAGES.find((p) => p.path === path);
  return page ? { slug: path.slice(1), sortOrder: LANDING_PAGES.indexOf(page) * 10, featured: false, ...pageFields(page) } : null;
}

export const builtInPage = (kind: string, path: string | null | undefined) => (kind === 'landing_page' && path && !RETIRED_ROWS.has(path) ? BUILT_IN_PAGES.find((p) => p.path === publicPath(path)) : undefined);

/**
 * The text staff edit: what the website shows now, also where the record does not hold it yet.
 * `filled` says what was added: the whole page (the record is an unedited import, and the website shows newer built-in
 * text) or the support text. Saving stores it in the record.
 */
export function editableDoc(row: EntryRow, data: Doc): { doc: Doc; filled: 'page' | 'support' | null } {
  if (!['landing_page', 'programme', 'category'].includes(row.kind)) return { doc: data, filled: null };
  const path = publicPath((row.kind === 'landing_page' ? data.path : row.path) ?? '');
  if (row.kind === 'landing_page' && row.status === 'published' && row.published_at && sameDocument(data, row.published)) {
    const page = unedited(path, row.published_at.slice(0, 10));
    if (page) return { doc: { ...data, ...pageFields(page), path: data.path }, filled: 'page' };
  }
  if (!SUPPORT_CONTENT[path] || data.supportInCms) return { doc: data, filled: null };
  const own = { ...data, faqs: data.faqs ?? [], ...(data.related ? { related: data.related.map(publicPath) } : {}) };
  return { doc: editableSupport(own, path), filled: 'support' };
}

/** Reasons not to publish that need the site's other pages: a page keeps its approved address, and links lead somewhere. */
export async function pageBlockers(row: EntryRow, data: Doc): Promise<string[]> {
  const out: string[] = [];
  if (editableDoc(row, data).filled === 'page') out.push('The website already shows newer text than this record. Open the page, change what you need and save it first.');
  if (row.path && hasApprovedHeading(row.path)) {
    const area = row.kind === 'programme' ? row.path.split('/')[2] : null;
    if (publicPathFor(row.kind, data, area) !== publicPath(row.path)) out.push(`This page has an approved address (${publicPath(row.path)}). Keep its ${row.kind === 'landing_page' ? 'page address' : 'slug'}, or create a new page for another address.`);
  }
  const related: string[] = Array.isArray(data.related) ? data.related.map(publicPath) : [];
  const live = new Set((await pageLinks(related)).map((l) => l.path));
  const dead = related.filter((r) => !live.has(r));
  if (dead.length) out.push(`Remove or correct the links to pages that are not on the website: ${dead.join(', ')}.`);
  return out;
}

export interface BuiltInRow {
  path: string;
  title: string;
  updatedAt: string;
  entry: { id: string; status: string } | null;
}
/** Pages that the website shows from their built-in text now, with the draft or archived record of each one, if it has any. */
export async function listBuiltInPages(db: Staff['db']): Promise<BuiltInRow[] | null> {
  const { data, error } = await db.from('content_entries').select('id, path, status, content_drafts(data)').eq('kind', 'landing_page').limit(1000);
  if (error) return null;
  const rows = (data ?? []).map((r: any) => {
    const draft = (Array.isArray(r.content_drafts) ? r.content_drafts[0] : r.content_drafts)?.data;
    return { id: r.id as string, status: r.status as string, path: String(r.path ?? draft?.path ?? '') };
  });
  const of = (path: string) => rows.filter((r) => !RETIRED_ROWS.has(r.path) && publicPath(r.path) === path);
  return BUILT_IN_PAGES.filter((p) => !of(p.path).some((r) => r.status === 'published')).map((p) => {
    const entry = of(p.path).sort((a, b) => Number(a.status === 'archived') - Number(b.status === 'archived'))[0];
    return { path: p.path, title: p.seo.h1, updatedAt: p.updatedAt, entry: entry ? { id: entry.id, status: entry.status } : null };
  });
}
