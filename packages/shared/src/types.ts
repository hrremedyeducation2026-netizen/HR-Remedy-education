import type { LeadStatus, PublicationStatus, VerificationLevel, SearchIntent, SeoPageType, OrgRelationship } from './enums';
import type { Role } from './roles';

/** A gallery photo chosen in the CMS (media-library URL or site photo name), with its own description and crop. */
export interface GalleryImage {
  src: string;
  alt: string;
  decorative?: boolean;
  caption?: string;
  focalX?: number;
  focalY?: number;
}

export interface Faq {
  q: string;
  a: string;
}
export interface ModuleGroup {
  title: string;
  items: string[];
}
export interface ModuleOutline {
  title: string;
  items: string[];
  hours?: number;
  /** Brochure objective for the module, kept in the brochure's own words. */
  objective?: string;
  /** Titled sub-sections (sub-modules, sessions or phases) in brochure order. */
  groups?: ModuleGroup[];
  keyTopics?: string[];
  tools?: string[];
}
export interface Career {
  role: string;
  work: string;
}

/** Text after a page's own content: extra sections and links to related pages. */
export interface ExtraContent {
  sections?: { heading: string; body: string[]; bullets?: string[] }[];
  related?: string[];
  /** Outside pages that the facts on this page were checked against. */
  sources?: { label: string; url: string }[];
  /** The CMS record holds the page's support text itself, so nothing is added to it when the page is shown. */
  supportInCms?: boolean;
}

export interface TrainingCategory extends ExtraContent {
  slug: string;
  code: string;
  name: string;
  shortName: string;
  intro: string;
  description: string;
  eligibility: string;
  methods: string[];
  careers: Career[];
  image: string;
  accent: string;
  status: PublicationStatus;
  order: number;
  officialUrl?: string;
  seo: SeoFields;
  faqs: Faq[];
}

export interface SeoFields {
  title: string;
  description: string;
  h1: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  ogImage?: string;
  noindex?: boolean;
}

export interface Programme extends ExtraContent {
  slug: string;
  code: string;
  categorySlug: string;
  title: string;
  shortTitle: string;
  summary: string;
  intro: string[];
  learn: string[];
  suits: string[];
  practise: string[];
  modules: ModuleOutline[];
  highlights?: string[];
  careerNote?: string;
  assessment?: string;
  brochureSource?: string;
  tools: string[];
  projects: string[];
  careers: Career[];
  eligibility: string;
  duration: string | null;
  modes: string[];
  delivery: string;
  certificate: string;
  fee: null | { amountInr: number; note?: string };
  faqs: Faq[];
  keywords: string[];
  image: string;
  /** Unique 2D course thumbnail for cards. Set only once the artwork file exists (see data/course-thumbnails.json). */
  thumbnail?: { src: string; alt: string; focalX?: number; focalY?: number };
  /** Original photo names (public/assets/images) shown in the course detail gallery; separate from the thumbnail. */
  gallery?: (string | GalleryImage)[];
  verification: VerificationLevel;
  status: PublicationStatus;
  featured: boolean;
  officialUrl: string | null;
  sourceNotes: string;
  missingInfo: string[];
  relatedSlugs: string[];
  updatedAt: string;
  seo: SeoFields;
}

export interface LandingPage extends ExtraContent {
  path: string;
  type: SeoPageType;
  intent: SearchIntent;
  location?: string | null;
  programmeSlugs: string[];
  categorySlug?: string;
  status: PublicationStatus;
  seo: SeoFields;
  hero: { eyebrow: string; lead: string };
  sections: { heading: string; body: string[]; bullets?: string[] }[];
  faqs: Faq[];
  /** Paths of closely related pages, shown as an internal-link block (label = that page's H1). */
  related?: string[];
  updatedAt: string;
}

export interface Article {
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  author: string;
  publishedAt: string;
  updatedAt: string;
  status: PublicationStatus;
  readingMinutes?: number;
  relatedProgrammes: string[];
  body: { heading: string; paragraphs: string[]; bullets?: string[] }[];
  faqs?: Faq[];
  seo: SeoFields;
}

export interface SessionUser {
  id: string;
  fullName: string;
  email: string;
  roles: Role[];
  emailVerified: boolean;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface LogoItem {
  id: string;
  name: string;
  src: string;
  width: number;
  height: number;
  relationship: OrgRelationship;
}

export type { LeadStatus };
