import 'server-only';
import {
  ARTICLES,
  CATEGORIES,
  getArticle,
  getLandingPage,
  HOME_FAQS,
  KEYWORD_PAGES,
  LANDING_PAGES,
  cataloguePath,
  exactSeo,
  publicPath,
  PILLAR_PAGES,
  ORGANIZATIONS,
  PROGRAMMES,
  STUDENT_TOOLS,
  SUCCESS_STORIES,
  TESTIMONIALS,
  withLiveHrProgrammes,
  withSupport,
  type Organization,
  type SuccessStory,
  type Testimonial,
} from '@hrri/content';
import { resolveProgrammeRefs, type Article, type Faq, type LandingPage, type Programme, type TrainingCategory } from '@hrri/shared';
import { IS_DEMO_MODE } from '@/config/app';
import { articleSchedule, landingSchedule, programmeSchedule } from '@/lib/batch-schedule';
import { HOME_PAGE_DEFAULT } from '@/lib/cms/kinds';
import { cmsArticles, cmsCatalogue, cmsDocs, cmsLandingPages, cmsPage, cmsSetting, isDraftPreview } from '@/lib/cms/read';
import { cmsReadSource } from '@/lib/server/config';
import { API_URL } from './site';

/**
 * Server-side data access.
 * - In Frontend Demonstration Mode (IS_DEMO_MODE === true): returns deterministic local
 *   @hrri/content data immediately with zero network timeouts or MongoDB/Express dependency.
 * - In Live Backend Mode: reads from the Express/MongoDB API with ISR caching and falls back
 *   to verified repository content if unreachable.
 */
export type ProgrammeView = Programme & { feePaise?: number | null };
export interface BatchView {
  _id: string;
  code: string;
  title?: string;
  mode: 'classroom' | 'online' | 'hybrid';
  startDate: string;
  endDate?: string;
  scheduleText?: string;
  capacity: number;
  seatsTaken: number;
  feePaise: number | null;
  enrolmentOpen: boolean;
  programId?: { slug: string; categorySlug: string; title: string; shortTitle?: string } | string;
}

const REVALIDATE = 300;

/** Returns the data, `null` for a definite 404, or `undefined` when the API is unavailable (use fallback). */
async function api<T>(path: string, tags: string[] = []): Promise<T | null | undefined> {
  // The legacy Express API is only consulted when it is the configured provider.
  if (IS_DEMO_MODE || process.env.DATABASE_PROVIDER !== 'mongodb') return undefined;
  try {
    const res = await fetch(`${API_URL}/api/public${path}`, { next: { revalidate: REVALIDATE, tags }, signal: AbortSignal.timeout(4000) });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(String(res.status));
    return (await res.json()) as T;
  } catch {
    return undefined as unknown as T | null; // undefined → caller uses fallback
  }
}

/**
 * The editors' working notes on a programme stay on the server, because page data reaches every visitor's browser. That
 * includes a note on where a duration comes from, such as "(as published)".
 */
const withoutNotes = <T extends ProgrammeView>(p: T): T =>
  programmeSchedule({ ...p, sourceNotes: '', missingInfo: [], duration: p.duration?.replace(/\s*\((?:as|sum of) published[^)]*\)\s*$/i, '') });
export const SITE_PROGRAMMES = PROGRAMMES.map(withoutNotes);

const published = <T extends { status: string }>(xs: T[]) => xs.filter((x) => x.status === 'published');

/**
 * After cutover (CMS_READ_SOURCE=supabase) the CMS is the only source: an unavailable CMS is an
 * error, never a reason to resurrect unpublished repository content. Before cutover, repository
 * content is the source and the CMS is not read.
 */
export const fromCms = async () => cmsReadSource() === 'supabase' || (await isDraftPreview());
async function cmsOrThrow<T>(p: Promise<T | null>): Promise<T> {
  const v = await p;
  if (v === null) throw new Error('CMS content is temporarily unavailable');
  return v;
}

/**
 * Course thumbnails are repository artwork, not CMS fields: add the verified (ready) thumbnail to CMS programmes too.
 * A programme the CMS already gives a thumbnail keeps it; one whose thumbnail was removed in the CMS gets none.
 */
const THUMBNAILS = new Map(PROGRAMMES.filter((p) => p.thumbnail).map((p) => [`${p.categorySlug}/${p.slug}`, p.thumbnail!]));
// A thumbnail removed in the CMS is stored as null: the card then shows its photo, not the built-in artwork.
const withThumbnails = <T extends { categorySlug: string; slug: string; thumbnail?: { src: string; alt: string } | null }>(ps: T[]): T[] =>
  ps.map((p) => (p.thumbnail === null ? { ...p, thumbnail: undefined } : p.thumbnail || !THUMBNAILS.has(`${p.categorySlug}/${p.slug}`) ? p : { ...p, thumbnail: THUMBNAILS.get(`${p.categorySlug}/${p.slug}`) }));

/** Course and area pages: the SEO title and the H1 are the exact keyword (paths.ts), whatever the CMS row holds. */
const exactCategory = (c: TrainingCategory): TrainingCategory => ({ ...c, seo: exactSeo(`/training/${c.slug}`, { ...c.seo, h1: c.seo.h1 || c.name }) });
const exactProgramme = <T extends ProgrammeView>(p: T): T => ({ ...withoutNotes(p), seo: exactSeo(`/training/${p.categorySlug}/${p.slug}`, { ...p.seo, h1: p.seo.h1 || p.title }) });

/** Articles: the heading is also the title in lists, cards and search. */
const exactArticle = (a: Article): Article => {
  const seo = exactSeo(`/blog/${a.slug}`, { ...a.seo, title: a.seo?.title || a.title, description: a.seo?.description || a.excerpt, h1: a.seo?.h1 || a.title });
  return articleSchedule({ ...a, title: seo.h1, seo });
};

type Catalogue = { categories: TrainingCategory[]; programmes: ProgrammeView[] };
async function cmsFullCatalogue(): Promise<Catalogue> {
  const c = await cmsOrThrow(cmsCatalogue());
  return { categories: c.categories.map(exactCategory), programmes: withThumbnails(c.programmes).map(exactProgramme) };
}
/** An area with no programmes is not listed anywhere: menus would show an empty, often duplicate, entry. */
const withProgrammes = (c: Catalogue): Catalogue => ({ ...c, categories: c.categories.filter((x) => c.programmes.some((p) => p.categorySlug === x.slug)) });

/** The legacy API lists areas and programmes in short form; the pages also need fields such as the FAQs and tools. */
const complete = (c: Catalogue): Catalogue => ({
  categories: c.categories.map((x) => ({ ...CATEGORIES.find((r) => r.slug === x.slug), ...x })),
  programmes: c.programmes.map((x) => withoutNotes({ ...PROGRAMMES.find((r) => r.categorySlug === x.categorySlug && r.slug === x.slug), ...x })),
});

export async function getCatalogue(): Promise<Catalogue> {
  if (await fromCms()) return withProgrammes(await cmsFullCatalogue());
  const r = await api<{ categories: TrainingCategory[]; programmes: ProgrammeView[] }>('/catalogue', ['catalogue']);
  if (r?.categories?.length) return complete(r);
  return { categories: published(CATEGORIES).sort((a, b) => a.order - b.order), programmes: published(SITE_PROGRAMMES) };
}

export async function getTrainingCategories(): Promise<TrainingCategory[]> {
  const { categories } = await getCatalogue();
  return categories;
}

export async function getTrainingProgrammes(): Promise<ProgrammeView[]> {
  const { programmes } = await getCatalogue();
  return programmes;
}

export async function getTrainingProgrammeBySlug(category: string, slug: string) {
  return getProgrammePage(category, slug);
}

export async function getCategoryPage(slug: string): Promise<{ category: TrainingCategory; programmes: ProgrammeView[] } | null> {
  if (await fromCms()) {
    const c = await cmsFullCatalogue();
    const category = c.categories.find((x) => x.slug === slug);
    const programmes = c.programmes.filter((p) => p.categorySlug === slug);
    // Staff can still preview an area before its first programme is published.
    return category && (programmes.length || (await isDraftPreview())) ? { category, programmes } : null;
  }
  const r = await api<{ category: TrainingCategory; programmes: ProgrammeView[] }>(`/categories/${encodeURIComponent(slug)}`, ['catalogue']);
  if (r) return { category: r.category, programmes: complete({ categories: [], programmes: r.programmes }).programmes };
  if (r === null) return null;
  const category = CATEGORIES.find((c) => c.slug === slug && c.status === 'published');
  if (!category) return null;
  return { category, programmes: published(SITE_PROGRAMMES).filter((p) => p.categorySlug === slug) };
}

export async function getProgrammePage(category: string, slug: string): Promise<{ programme: ProgrammeView; related: ProgrammeView[]; batches: BatchView[]; redirect?: string } | null> {
  if (await fromCms()) {
    const c = await getCatalogue();
    const programme = c.programmes.find((p) => p.categorySlug === category && p.slug === slug);
    return programme ? { programme, related: resolveProgrammeRefs(programme.relatedSlugs ?? [], category, c.programmes), batches: [] } : null;
  }
  const r = await api<{ programme: ProgrammeView; related: ProgrammeView[]; batches: BatchView[]; redirect?: string }>(`/programmes/${encodeURIComponent(category)}/${encodeURIComponent(slug)}`, ['catalogue', 'batches']);
  if (r) return { ...r, programme: withoutNotes(r.programme), related: r.related.map(withoutNotes) };
  if (r === null) return null;
  const programme = SITE_PROGRAMMES.find((p) => p.categorySlug === category && p.slug === slug && p.status === 'published');
  if (!programme) return null;
  const related = resolveProgrammeRefs(programme.relatedSlugs, category, published(SITE_PROGRAMMES));
  return { programme, related, batches: [] };
}

export async function getBatches(): Promise<BatchView[]> {
  const r = await api<{ batches: BatchView[] }>('/batches', ['batches']);
  return r?.batches ?? [];
}

export async function getUpcomingBatches(): Promise<BatchView[]> {
  return getBatches();
}

const KEYWORD_LANDINGS = new Map([...PILLAR_PAGES, ...KEYWORD_PAGES].map((p) => [p.path, p]));
/** The keyword rows were imported into the CMS up to this day and not edited since; a later date is a staff edit. */
const KEYWORD_IMPORT_DAY = '2026-12-22';

/** CMS rows of the two Pune pages that got a new repository page on 2026-12-23: the old rows are no longer shown. */
export const RETIRED_ROWS = new Set(['/training/hr/pune', '/training/clinical-research/pune']);

/** The repository page that a landing page row stands for, while the row still is the unedited import. */
export const unedited = (path: string, publishedDay: string, draft = false) => (!draft && publishedDay <= KEYWORD_IMPORT_DAY ? KEYWORD_LANDINGS.get(path) : undefined);

/**
 * Pages with built-in text: the website shows it until staff publish a CMS record for the page, and again when that record is
 * unpublished, so a deploy or an unpublished record never makes the address a 404.
 * The other Pune and classroom pages were always CMS pages: one that staff unpublished stays unpublished.
 */
const HAS_BUILT_IN = new Set([...KEYWORD_LANDINGS.keys(), ...[...RETIRED_ROWS].map(publicPath)]);
export const BUILT_IN_PAGES = published(LANDING_PAGES).filter((p) => HAS_BUILT_IN.has(p.path) && !cataloguePath(p.path));

/**
 * CMS landing pages. A row keeps the address it was saved with; the page is served at its current address (publicPath).
 * The SEO title and the H1 are the exact keyword and always come from the repository, whatever the CMS holds.
 * The rest of a keyword page is the repository copy until staff publish an edit (or preview a draft); then the CMS copy is shown.
 */
const cmsLandings = async (): Promise<LandingPage[]> => {
  const [rows, { programmes }] = await Promise.all([cmsOrThrow(cmsLandingPages()), getCatalogue()]);
  const pages = rows
    .filter((p) => !RETIRED_ROWS.has(p.path))
    .map(({ draft, ...p }) => {
      const path = publicPath(p.path);
      const same = unedited(path, p.updatedAt, draft);
      if (same) return same;
      const repo = KEYWORD_LANDINGS.get(path);
      return landingSchedule(withSupport({ ...p, path, seo: repo ? { ...p.seo, title: repo.seo.title, h1: repo.seo.h1 } : exactSeo(path, p.seo), related: p.related?.map(publicPath) }, path));
    });
  const have = new Set(pages.map((p) => p.path));
  // The number of HR programmes in the text is counted from the programmes that are published now.
  return withLiveHrProgrammes([...pages, ...BUILT_IN_PAGES.filter((p) => !have.has(p.path))], programmes);
};

export async function getLanding(path: string): Promise<LandingPage | null> {
  if (await fromCms()) return (await cmsLandings()).find((p) => p.path === path) ?? null;
  const r = await api<{ page: LandingPage }>(`/seo-page?path=${encodeURIComponent(path)}`, ['seo-pages']);
  if (r) return landingSchedule(r.page);
  if (r === null) return null;
  const p = getLandingPage(path);
  return p && p.status === 'published' ? p : null;
}

export async function getLandingPages(): Promise<LandingPage[]> {
  if (await fromCms()) return cmsLandings();
  return published(LANDING_PAGES);
}

export async function getArticles(): Promise<Article[]> {
  if (await fromCms()) return (await cmsOrThrow(cmsArticles())).map((a) => exactArticle(a)).sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)));
  const r = await api<{ items: Article[] }>('/articles?limit=100', ['articles']);
  if (r?.items?.length) return r.items.map(articleSchedule);
  return published(ARTICLES).map(exactArticle).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export async function getBlogArticles(): Promise<Article[]> {
  return getArticles();
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  if (await fromCms()) return (await getArticles()).find((a) => a.slug === slug) ?? null;
  const r = await api<{ article: Article }>(`/articles/${encodeURIComponent(slug)}`, ['articles']);
  if (r) return articleSchedule(r.article);
  if (r === null) return null;
  const a = getArticle(slug);
  return a && a.status === 'published' ? exactArticle(a) : null;
}

export interface OrgView {
  slug: string;
  name: string;
  logoUrl: string;
  logoWidth?: number;
  logoHeight?: number;
  relationships: string[];
}
const fromContent = (o: Organization): OrgView => ({ slug: o.slug, name: o.name, logoUrl: o.logo, logoWidth: o.width, logoHeight: o.height, relationships: [o.relationship] });

/** Homepage strip: curated and capped (never all 5,000 logos). */
export async function getCuratedLogos(): Promise<OrgView[]> {
  const r = await api<{ items: OrgView[] }>('/organizations/curated', ['organizations']);
  if (r?.items?.length) return r.items;
  return ORGANIZATIONS.slice(0, 24).map(fromContent);
}

/** Curated homepage logo groups: associated client organisations vs learner employers. */
export async function getHomepageLogoGroups(): Promise<{ clients: OrgView[]; alumniEmployers: OrgView[] }> {
  const clients = ORGANIZATIONS.filter((o) => o.relationship === 'historical_client').slice(0, 20).map(fromContent);
  const alumniEmployers = ORGANIZATIONS.filter((o) => o.relationship === 'learner_employer').slice(0, 20).map(fromContent);
  return { clients, alumniEmployers };
}

export async function getOrganisationLogos(params: { relationship?: string; page?: number; q?: string; limit?: number } = {}) {
  return getOrganizations(params);
}

export async function getOrganizations(params: { relationship?: string; page?: number; q?: string; limit?: number }) {
  const qs = new URLSearchParams();
  if (params.relationship) qs.set('relationship', params.relationship);
  if (params.page) qs.set('page', String(params.page));
  if (params.q) qs.set('q', params.q);
  qs.set('limit', String(params.limit ?? 48));
  const r = await api<{ items: OrgView[]; total: number; page: number; pages: number }>(`/organizations?${qs}`, ['organizations']);
  if (r?.items) return r;
  let all = ORGANIZATIONS.map(fromContent);
  if (params.relationship) all = all.filter((o) => o.relationships.includes(params.relationship!));
  if (params.q) all = all.filter((o) => o.name.toLowerCase().includes(params.q!.toLowerCase()));
  const limit = params.limit ?? 48;
  const page = params.page ?? 1;
  return { items: all.slice((page - 1) * limit, page * limit), total: all.length, page, pages: Math.max(1, Math.ceil(all.length / limit)) };
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const r = await api<{ items: Testimonial[] }>('/testimonials?kind=text', ['testimonials']);
  return r?.items?.length ? r.items : TESTIMONIALS;
}

export async function getStudentStories(): Promise<SuccessStory[]> {
  return SUCCESS_STORIES;
}

export async function getHomeFaqs(): Promise<Faq[]> {
  if (await fromCms()) return (await cmsOrThrow(cmsDocs('faq'))).filter((f) => f.group === 'home').map((f) => ({ q: f.question, a: f.answer }));
  const r = await api<{ items: { q: string; a: string }[] }>('/faqs?scope=home', ['faqs']);
  return r?.items?.length ? r.items : HOME_FAQS;
}

export async function getFAQs(): Promise<Faq[]> {
  return getHomeFaqs();
}

export function getTrainingTools() {
  return STUDENT_TOOLS;
}

export async function getSitemapData() {
  if (await fromCms()) {
    const [c, pages, articles] = await Promise.all([getCatalogue(), getLandingPages(), getArticles()]);
    return {
      categories: c.categories.filter((x) => !x.seo?.noindex).map((x) => ({ slug: x.slug, updatedAt: (x as any).updatedAt as string })),
      programmes: c.programmes.filter((p) => !p.seo?.noindex).map((p) => ({ slug: p.slug, categorySlug: p.categorySlug, updatedAt: p.updatedAt })),
      pages: pages.filter((p) => !p.seo?.noindex).map((p) => ({ path: p.path, updatedAt: p.updatedAt })),
      articles: articles.filter((a) => !a.seo?.noindex).map((a) => ({ slug: a.slug, updatedAt: a.updatedAt })),
    };
  }
  const r = await api<{ categories: { slug: string; updatedAt: string }[]; programmes: { slug: string; categorySlug: string; updatedAt: string }[]; pages: { path: string; updatedAt: string }[]; articles: { slug: string; updatedAt: string }[] }>('/sitemap-data', ['catalogue', 'articles', 'seo-pages']);
  if (r?.programmes?.length) return r;
  return {
    categories: published(CATEGORIES).filter((c) => !c.seo.noindex).map((c) => ({ slug: c.slug, updatedAt: '2026-12-14' })),
    programmes: published(SITE_PROGRAMMES).filter((p) => !p.seo.noindex).map((p) => ({ slug: p.slug, categorySlug: p.categorySlug, updatedAt: p.updatedAt })),
    pages: published(LANDING_PAGES).filter((p) => !p.seo.noindex).map((p) => ({ path: p.path, updatedAt: p.updatedAt })),
    articles: published(ARTICLES).map((a) => ({ slug: a.slug, updatedAt: a.updatedAt })),
  };
}

export type HomePageDoc = typeof HOME_PAGE_DEFAULT;

/**
 * Homepage copy. Before the CMS cutover this is the repository default (identical to the current site);
 * after it, the published CMS document. A missing published homepage after cutover is an error, never
 * a silent fallback.
 */
export async function getHomePage(): Promise<HomePageDoc> {
  if (!(await fromCms())) return HOME_PAGE_DEFAULT;
  const doc = await cmsPage('/');
  if (!doc) {
    if (await isDraftPreview()) return HOME_PAGE_DEFAULT;
    throw new Error('CMS homepage is not published');
  }
  return doc as HomePageDoc;
}

/** Student-video settings: the combined playlist link stays hidden until a verified URL is published. */
export async function getVideoSettings(): Promise<{ playlistUrl?: string }> {
  // Before cutover: undefined keeps the existing env-configured, validated link (lib/site.ts).
  if (!(await fromCms())) return {};
  const v = await cmsSetting('videos');
  const url = typeof v?.playlistUrl === 'string' ? v.playlistUrl : '';
  return { playlistUrl: /^https:\/\/www\.youtube\.com\/playlist\?list=[A-Za-z0-9_-]+$/.test(url) ? url : '' };
}
