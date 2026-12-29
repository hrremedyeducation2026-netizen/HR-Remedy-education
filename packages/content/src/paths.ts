/**
 * The site's keyword URLs, in one place: page addresses, SEO titles, H1s, internal links, the sitemap and the
 * redirects in next.config.ts all read this file. Keep it free of imports: browser components use it too.
 *
 * Owner's rule (2026-12-23): one page = one primary keyword = one clean heading. The H1 and the SEO title are the
 * keyword and nothing else. The URL is the keyword at the site root, without "in" before "Pune" or "India".
 * docs/seo/EXACT-KEYWORD-URL-MAP.md explains the exceptions.
 */
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/**
 * "hr courses in pune" and "hr courses pune" are two keywords with two pages, so only the second can be /hr-courses-pune.
 * The other two course addresses keep "in" too (2026-12-29).
 */
const KEEPS_IN = new Set(['hr-courses-in-pune', 'hr-analytics-course-in-pune', 'qa-qc-course-in-pune']);

/** "HR Training in Pune" gives "/hr-training-pune". */
export const keywordPath = (keyword: string) => {
  const slug = slugify(keyword);
  return `/${KEEPS_IN.has(slug) ? slug : slug.replace(/-in-(pune|india)$/, '-$1')}`;
};

/**
 * Course, area, Pune and classroom pages: catalogue address -> keyword. The page is served at keywordPath(keyword) and the
 * catalogue address redirects there. A course that is not listed (a new one, or one added in the CMS) stays at its
 * catalogue address with its own title and H1.
 */
export const COURSE_KEYWORDS: Record<string, string> = {
  '/training/hr': 'Practical HR Training',
  '/training/hr/generalist': 'HR Generalist Practical Training',
  '/training/hr/pg-diploma-hrm': 'PGDHRM Syllabus',
  '/training/hr/analytics': 'Master Certification in HR Analytics',
  '/training/hr/audit': 'HR Audit Certification',
  '/training/hr/payroll': 'Master Certification in Advanced Payroll Management',
  '/training/hr/compensation-benefits': 'Master Certification in Compensation and Benefits',
  '/training/hr/performance-management': 'Master Certification in Performance Management System',
  '/training/hr/hr-business-partner': 'Master HR Business Partner Certification',
  '/training/hr/advanced-hr-practices': 'Executive Master Certification in Advanced HR Practices',
  '/training/hr/digital-hr': 'Digital HR Training',
  '/training/hr/ai-in-hr': 'AI in HR Training',
  '/training/hr/global-payroll': 'International Payroll Course',

  '/training/digital-marketing': 'Practical Digital Marketing Training',
  '/training/digital-marketing/pune': 'Digital Marketing Course in Pune',
  '/training/digital-marketing/digital-marketing-with-ai': 'Digital Marketing Course with AI',
  '/training/digital-marketing/seo': 'SEO Course in Pune',
  '/training/digital-marketing/social-media-marketing': 'Social Media Marketing Course in Pune',
  '/training/digital-marketing/google-ads': 'Google Ads Course in Pune',
  '/training/digital-marketing/google-analytics': 'Google Analytics Course',
  '/training/digital-marketing/affiliate-marketing': 'Affiliate Marketing Course',
  '/training/digital-marketing/meta-ads': 'Meta Ads Course',
  '/training/digital-marketing/performance-marketing': 'Performance Marketing Course',

  '/training/clinical-research': 'Clinical Research Programmes',
  '/training/clinical-research/pg-diploma-clinical-research': 'PG Diploma in Clinical Research Syllabus',
  '/training/clinical-research/clinical-trials': 'Clinical Trials Practical Training',
  '/training/clinical-research/clinical-data-management': 'Clinical Data Management Practical Training',
  '/training/clinical-research/pharmacovigilance': 'Pharmacovigilance Practical Training',
  '/training/clinical-research/medical-coding': 'Medical Coding Training',
  '/training/clinical-research/regulatory-affairs': 'Regulatory Affairs Practical Training',
  '/training/clinical-research/medical-writing': 'Medical Writing Practical Training',

  '/training/pharmaceutical': 'Pharmaceutical Training',
  '/training/pharmaceutical/pune': 'Pharma Courses in Pune',
  '/training/pharmaceutical/sales-marketing': 'Pharma Sales and Marketing Course',
  '/training/pharmaceutical/brand-management': 'Pharmaceutical Brand Management Course',
  '/training/pharmaceutical/quality-control-assurance': 'QC QA Training for Pharma',
  '/training/pharmaceutical/production-manufacturing': 'Pharmaceutical Production Training',

  '/training/data-science': 'Practical Data Science Training',
  '/training/data-science/pune': 'Data Science Course in Pune',
  '/training/data-science/python': 'Python Course in Pune',
  '/training/data-science/data-analytics': 'Data Analytics Course in Pune',
  '/training/data-science/machine-learning': 'Machine Learning Course in Pune',
  '/training/data-science/artificial-intelligence': 'Artificial Intelligence Course in Pune',
  '/training/data-science/deep-learning': 'Deep Learning Course',
  '/training/data-science/generative-ai': 'Generative AI Course in Pune',

  '/training/entrepreneurship': 'Entrepreneurship Development Training',
  '/training/entrepreneurship/pune': 'Entrepreneurship Course in Pune',
  '/training/entrepreneurship/entrepreneurship-training': 'Entrepreneurship Training Program',
  '/training/entrepreneurship/business-start-up': 'Business Startup Course in Pune',
  '/training/entrepreneurship/profitable-small-business': 'Small Business Training',
  '/training/entrepreneurship/start-up-india-scheme': 'Startup India Scheme Course',

  '/classroom-training': 'Classroom Training in Pune',
};

/**
 * Pages that keep their address but get one clean text for the H1 and the SEO title.
 * start-up-india-learning-programme keeps its address until the owner approves a keyword URL for it.
 */
const HEADINGS: Record<string, string> = {
  '/': 'Professional Training Courses',
  '/about': 'About Us',
  '/gallery': 'Photo Gallery',
  '/online-training': 'Online Practical Training',
  '/training/entrepreneurship/start-up-india-learning-programme': 'Start Up India Learning Programme',
  // Articles.
  '/blog/what-does-an-hr-generalist-do': 'What Does an HR Generalist Do?',
  '/blog/hr-interview-questions-for-freshers': 'HR Interview Questions for Freshers',
  '/blog/payroll-career-path': 'Payroll Career Path',
  '/blog/pharmacovigilance-career-guide': 'Pharmacovigilance Career',
  '/blog/practical-training-vs-theory': 'Practical Training vs Theoretical Education',
  '/blog/seo-interview-questions': 'SEO Interview Questions for Freshers',
  '/blog/digital-marketing-career-scope': 'Digital Marketing Career Scope',
};

/** Keyword landing pages that used to live at /training/<keyword> (and, before that, redirected from /<keyword>). */
const FROM_TRAINING = [
  'HR Training', 'HR Classes', 'HR Training Courses', 'Human Resource Classes', 'Human Resource Courses', 'HR Certification', 'HR Certification Classes', 'Human Resource Certification',
  'HR Course in Pune', 'HR Classes in Pune', 'HR Courses Pune', 'HR Training in Pune', 'HR Training Courses in Pune', 'Human Resource Management Courses in Pune', 'HR Generalist Training in Pune',
  'Post Graduate Diploma in HR', 'PG Diploma in Human Resource', 'PG Diploma in HRM', 'PG Diploma in Human Resource Management', 'Post Graduate Diploma in Human Resource Management',
  'HR Analytics Certification', 'Human Resource Analytics Course', 'HR Audit Training', 'Certified HR Auditor Course', 'Payroll Training in Pune', 'Global Payroll Certification',
  'Compensation and Benefits Course', 'Performance Management System Training', 'HR Business Partner Certification', 'Advanced HR Certification',
  'Clinical Research Training', 'Clinical Research Training in Pune', 'Clinical Research Practical Training', 'Practical Clinical Research Training', 'Clinical Research Courses Pune', 'Clinical Trials Course',
  'Post Graduate Diploma in Clinical Research', 'PG Diploma in Clinical Research in Pune', 'Courses in Clinical Data Management', 'Clinical Data Management Course in Pune', 'Pharmacovigilance Course in Pune',
  'Medical Coding Classes', 'Medical Coding Classes in Pune', 'Medical Coding Practical Training', 'Regulatory Affairs Course', 'Medical Writing Course',
];
/** Keyword landing pages that were already at the root, with "in" before the place name. */
const FROM_ROOT = [
  'Clinical Research Course in Pune', 'Best Clinical Research Institute in India', 'Pharmacovigilance Courses in Pune', 'Medical Coding Course in Pune', 'Medical Coding Institute in Pune',
  'HR Training Institute in Pune', 'HR Audit Course in Pune',
];

export interface MovedPage {
  source: string;
  destination: string;
}
/** Course addresses without the training area (/training/ai-in-hr). A slug that a keyword page or a training area uses is left to it. */
const TAKEN_SLUGS = new Set(['pune', 'artificial-intelligence', ...FROM_TRAINING.map(slugify)]);
const SHORT_COURSES = Object.entries(COURSE_KEYWORDS).flatMap(([path, keyword]) => {
  const slug = /^\/training\/[^/]+\/([^/]+)$/.exec(path)?.[1];
  return slug && !TAKEN_SLUGS.has(slug) ? [{ source: `/training/${slug}`, destination: keywordPath(keyword) }] : [];
});

/** Every old address of a page that moved, straight to its current address (no chains). */
export const MOVED_PAGES: MovedPage[] = [
  ...Object.entries(COURSE_KEYWORDS).map(([source, keyword]) => ({ source, destination: keywordPath(keyword) })),
  ...FROM_TRAINING.map((k) => ({ source: `/training/${slugify(k)}`, destination: keywordPath(k) })),
  ...[...FROM_TRAINING, ...FROM_ROOT].map((k) => ({ source: `/${slugify(k)}`, destination: keywordPath(k) })),
  ...SHORT_COURSES,
  { source: '/training/hr/pune', destination: '/hr-training-pune' },
  { source: '/training/clinical-research/pune', destination: '/clinical-research-training-pune' },
].filter((m) => m.source !== m.destination);

const CURRENT = new Map(MOVED_PAGES.map((m) => [m.source, m.destination]));
/** The current address of a site path. Query strings and anchors are kept; unknown paths are returned unchanged. */
export function publicPath(href: string): string {
  const [, path, rest] = /^([^?#]*)(.*)$/s.exec(href)!;
  return (CURRENT.get(path) ?? path) + rest;
}

const CATALOGUE = new Map(Object.entries(COURSE_KEYWORDS).map(([path, keyword]) => [keywordPath(keyword), path]));
/** The catalogue address ("/training/<area>/<course>") behind a keyword URL, for course and area pages. */
export const cataloguePath = (path: string) => CATALOGUE.get(path);

const TRAINING_PATHS = new Set(MOVED_PAGES.filter((m) => m.source.startsWith('/training/')).map((m) => m.destination));
/** True for the training index and every page of the training section, wherever its address is. */
export const isTrainingPath = (path: string) => path === '/training' || path.startsWith('/training/') || TRAINING_PATHS.has(path);

const HEADING = new Map([...Object.entries({ ...COURSE_KEYWORDS, ...HEADINGS }), ...Object.values(COURSE_KEYWORDS).map((k) => [keywordPath(k), k] as const)]);
/** The approved heading of a listed page (its catalogue address and its public address both work). */
export const approvedHeading = (path: string) => HEADING.get(path);

const BRAND_NAME = 'HR\\s+Remedy(?:\\s+India)?(?:\\s+Education)?';
const DIVIDER = '\\s*[|:\\u2022\\u00b7\\u2010-\\u2015-]\\s*';
const BRAND_AFTER = new RegExp(`${DIVIDER}${BRAND_NAME}\\s*$`, 'i');
const BRAND_BEFORE = new RegExp(`^\\s*${BRAND_NAME}${DIVIDER}`, 'i');
/** Drops the company name at the start or end of a heading, with its divider. Hyphens and other phrases are left alone. */
export function withoutBrand(heading: string): string {
  let s = heading.trim();
  for (let before = ''; s !== before; ) {
    before = s;
    s = s.replace(BRAND_AFTER, '').replace(BRAND_BEFORE, '').trim();
  }
  return s;
}

/**
 * The one heading of a page, used as SEO title and as H1. A listed page has its approved wording, whatever the
 * repository or the CMS holds. Any other page uses its own H1 (or, without one, its title) for both.
 */
export function exactSeo<T extends { title: string; h1: string }>(path: string, seo: T): T {
  const heading = HEADING.get(path) ?? withoutBrand(seo.h1 || seo.title);
  return { ...seo, title: heading, h1: heading };
}

/** Current address of the Pune page of a training area. */
export const punePath = (area: string) => publicPath(`/training/${area}/pune`);
