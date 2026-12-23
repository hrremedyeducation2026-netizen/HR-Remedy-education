import 'server-only';
import {
  ARTICLES,
  CATEGORIES,
  getArticle,
  getLandingPage,
  HOME_FAQS,
  LANDING_PAGES,
  MOVED_LANDINGS,
  ORGANIZATIONS,
  PROGRAMMES,
  STUDENT_TOOLS,
  SUCCESS_STORIES,
  TESTIMONIALS,
  type Organization,
  type SuccessStory,
  type Testimonial,
} from '@hrri/content';
import { resolveProgrammeRefs, type Article, type Faq, type LandingPage, type Programme, type TrainingCategory } from '@hrri/shared';
import { IS_DEMO_MODE } from '@/config/app';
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

/**
 * SEO titles and H1s the CMS still stores from before the exact-keyword rule (2026-12-23), and what replaces them.
 * Only these exact old values are replaced: any other title saved in the admin is shown as it is.
 * shortcut: a code-side correction, remove once the CMS rows themselves have been updated.
 */
const OLD_SEO: Record<string, string> = {
  'HR Practical Training & Certification': 'Practical HR Training',
  'Practical HR training in Pune and online': 'Practical HR Training',
  'Clinical Research Training & Certification': 'Clinical Research Programmes',
  'Practical clinical research training': 'Clinical Research Programmes',
  'HR Generalist Training in Pune – Practical & Online': 'HR Generalist Practical Training',
  'PG Diploma in Human Resource Management | Practical HR': 'PG Diploma in Human Resource Management Syllabus',
  'HR Analytics Training & Certification in Pune | Power BI': 'Master Certification in HR Analytics',
  'HR Audit Training & Certification': 'Master Certification in HR Audit',
  'Payroll Training in Pune – Advanced Payroll Certification': 'Master Certification in Advanced Payroll Management',
  'Compensation and Benefits Certification | Total Rewards': 'Master Certification in Compensation and Benefits',
  'Performance Management System (PMS) Certification': 'Master Certification in Performance Management System',
  'HR Business Partner (HRBP) Certification in Pune': 'Master HR Business Partner Certification',
  'Digital HR Training – HRMS and HR Technology Skills': 'Digital HR Training',
  'AI in HR Training & Certification': 'AI in HR Certification',
  'Global Payroll Certification – International Payroll': 'Global Payroll Certification Syllabus',
  'PG Diploma in Clinical Research in Pune | Practical': 'PG Diploma in Clinical Research Syllabus',
  'Clinical Trials Course – Clinical Research Coordinator': 'Clinical Trials Training',
  'Clinical Data Management Course in Pune | CDM Training': 'Clinical Data Management Training',
  'Pharmacovigilance Course in Pune | Drug Safety Training': 'Pharmacovigilance Training',
  'Medical Coding Course in Pune – Practical Training': 'Medical Coding Training',
  'Regulatory Affairs Course – Pharma Regulatory Training': 'Regulatory Affairs Training',
  'Medical Writing Course – Clinical & Scientific Writing': 'Medical Writing Training',
  // Keyword landing pages: the title is the keyword.
  'PG Diploma in Clinical Research: Syllabus & Eligibility': 'PG Diploma in Clinical Research',
  'Diploma in Clinical Research: PG Diploma vs Short Courses': 'Diploma in Clinical Research',
  'Clinical Research Courses: Compare All 7 Programmes': 'Clinical Research Courses',
  'Clinical Research Course in Pune: Classroom & Online': 'Clinical Research Course in Pune',
  'Clinical Research Institute in Pune: What to Check': 'Clinical Research Institute',
  'Best Clinical Research Institute in India: How to Judge': 'Best Clinical Research Institute in India',
  'Clinical Research Certification: What You Receive': 'Clinical Research Certification',
  'Clinical Data Management Course: Modules & Eligibility': 'Clinical Data Management Course',
  'Clinical Data Management: What It Is and How It Works': 'Clinical Data Management',
  'Clinical Data Management Courses: Ways to Learn CDM': 'Clinical Data Management Courses',
  'Pharmacovigilance Courses: Drug Safety Training': 'Pharmacovigilance Courses',
  'Pharmacovigilance Certificate Course: What You Get': 'Pharmacovigilance Certificate Course',
  'Pharmacovigilance Course with Placement Assistance': 'Pharmacovigilance Course with Placement',
  'Pharmacovigilance Training Online: Live Sessions': 'Pharmacovigilance Training Online',
  'Pharmacovigilance Courses in Pune: Baner Classroom': 'Pharmacovigilance Courses in Pune',
  'Medical Coding Course: MedDRA, WHODD & Practice': 'Medical Coding Course',
  'Medical Coding Course in Pune: Classes in Baner': 'Medical Coding Course in Pune',
  'Medical Coding Classes Online: Live Trainer Sessions': 'Medical Coding Classes Online',
  'Medical Coding Institute in Pune: What to Look For': 'Medical Coding Institute in Pune',
  'HR Courses: Foundation, Diploma & Specialist Options': 'HR Courses',
  'HR Courses in Pune: Classroom Batches in Baner': 'HR Courses in Pune',
  'HR Training Institute in Pune: How to Choose One': 'HR Training Institute in Pune',
  'HR Training Online Classes: Live Sessions & Practice': 'HR Training Online Classes',
  'HR Certification Courses: Master Certifications Compared': 'HR Certification Courses',
  'PG Diploma in HR: Modules, Eligibility & Duration': 'PG Diploma in HR',
  'HR Analytics Course: HR Metrics, Excel & Power BI': 'HR Analytics Course',
  'HR Analytics Certification Course Online: Live Classes': 'HR Analytics Certification Course Online',
  'HR Audit Course: Audit Steps, Tools & Reports': 'HR Audit Course',
  'HR Audit Course in Pune: Classroom Training in Baner': 'HR Audit Course in Pune',
  'HR Practical Training in Pune & Online': 'HR Practical Training',
  'Clinical Research Course & Practical Training': 'Clinical Research Course',
};
const exactText = (v: string) => OLD_SEO[v?.replace(/\s*\|\s*HR Remedy(?: India)?\s*$/i, '')] ?? v;
const exactSeo = <T extends { seo: { title: string; h1: string } }>(x: T): T => (x.seo ? { ...x, seo: { ...x.seo, title: exactText(x.seo.title), h1: exactText(x.seo.h1) } } : x);

export async function getCatalogue(): Promise<{ categories: TrainingCategory[]; programmes: ProgrammeView[] }> {
  if (await fromCms()) {
    const c = await cmsOrThrow(cmsCatalogue());
    return { categories: c.categories.map(exactSeo), programmes: withThumbnails(c.programmes).map(exactSeo) };
  }
  const r = await api<{ categories: TrainingCategory[]; programmes: ProgrammeView[] }>('/catalogue', ['catalogue']);
  if (r?.categories?.length) return r;
  return { categories: published(CATEGORIES).sort((a, b) => a.order - b.order), programmes: published(PROGRAMMES) };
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
    const c = await getCatalogue();
    const category = c.categories.find((x) => x.slug === slug);
    return category ? { category, programmes: c.programmes.filter((p) => p.categorySlug === slug) } : null;
  }
  const r = await api<{ category: TrainingCategory; programmes: ProgrammeView[] }>(`/categories/${encodeURIComponent(slug)}`, ['catalogue']);
  if (r) return r;
  if (r === null) return null;
  const category = CATEGORIES.find((c) => c.slug === slug && c.status === 'published');
  if (!category) return null;
  return { category, programmes: published(PROGRAMMES).filter((p) => p.categorySlug === slug) };
}

export async function getProgrammePage(category: string, slug: string): Promise<{ programme: ProgrammeView; related: ProgrammeView[]; batches: BatchView[]; redirect?: string } | null> {
  if (await fromCms()) {
    const c = await getCatalogue();
    const programme = c.programmes.find((p) => p.categorySlug === category && p.slug === slug);
    return programme ? { programme, related: resolveProgrammeRefs(programme.relatedSlugs ?? [], category, c.programmes), batches: [] } : null;
  }
  const r = await api<{ programme: ProgrammeView; related: ProgrammeView[]; batches: BatchView[]; redirect?: string }>(`/programmes/${encodeURIComponent(category)}/${encodeURIComponent(slug)}`, ['catalogue', 'batches']);
  if (r) return r;
  if (r === null) return null;
  const programme = PROGRAMMES.find((p) => p.categorySlug === category && p.slug === slug && p.status === 'published');
  if (!programme) return null;
  const related = resolveProgrammeRefs(programme.relatedSlugs, category, published(PROGRAMMES));
  return { programme, related, batches: [] };
}

export async function getBatches(): Promise<BatchView[]> {
  const r = await api<{ batches: BatchView[] }>('/batches', ['batches']);
  return r?.batches ?? [];
}

export async function getUpcomingBatches(): Promise<BatchView[]> {
  return getBatches();
}

const movedTo = (path: string) => MOVED_LANDINGS.find((m) => m.source === path)?.destination;
/** CMS landing pages. Rows of pages that moved stay in the database but are no longer addresses; links to them follow the move. */
const cmsLandings = async () =>
  (await cmsOrThrow(cmsLandingPages())).filter((p) => !movedTo(p.path)).map((p) => ({ ...exactSeo(p), related: p.related?.map((r) => movedTo(r) ?? r) }));

export async function getLanding(path: string): Promise<LandingPage | null> {
  if (await fromCms()) return (await cmsLandings()).find((p) => p.path === path) ?? null;
  const r = await api<{ page: LandingPage }>(`/seo-page?path=${encodeURIComponent(path)}`, ['seo-pages']);
  if (r) return r.page;
  if (r === null) return null;
  const p = getLandingPage(path);
  return p && p.status === 'published' ? p : null;
}

export async function getLandingPages(): Promise<LandingPage[]> {
  if (await fromCms()) return cmsLandings();
  return published(LANDING_PAGES);
}

export async function getArticles(): Promise<Article[]> {
  if (await fromCms()) return (await cmsOrThrow(cmsArticles())).sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)));
  const r = await api<{ items: Article[] }>('/articles?limit=100', ['articles']);
  if (r?.items?.length) return r.items;
  return published(ARTICLES).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export async function getBlogArticles(): Promise<Article[]> {
  return getArticles();
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  if (await fromCms()) return (await getArticles()).find((a) => a.slug === slug) ?? null;
  const r = await api<{ article: Article }>(`/articles/${encodeURIComponent(slug)}`, ['articles']);
  if (r) return r.article;
  if (r === null) return null;
  const a = getArticle(slug);
  return a && a.status === 'published' ? a : null;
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
    programmes: published(PROGRAMMES).filter((p) => !p.seo.noindex).map((p) => ({ slug: p.slug, categorySlug: p.categorySlug, updatedAt: p.updatedAt })),
    pages: [],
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
