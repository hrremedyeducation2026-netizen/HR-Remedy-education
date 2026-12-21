import { SOCIAL_SAME_AS } from '@/lib/social';
import type { Metadata } from 'next';
import { BRAND, canonicalUrl, truncate, type Faq } from '@hrri/shared';
import { INDEXABLE, SITE_URL } from './site';

export interface PageSeo {
  title: string;
  description: string;
  path: string;
  image?: string;
  noindex?: boolean;
  /** Append the brand to the title. Only for brand/identity pages (contact); keyword pages stay brand-free. */
  brand?: boolean;
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
}

const BRAND_SUFFIX = /\s*[|–-]\s*HR Remedy(?: India)?(?: Education)?\s*$/i;

/** One place that builds titles, descriptions, canonicals, robots and social tags. */
export function buildMetadata(p: PageSeo): Metadata {
  const cleanTitle = p.title.replace(BRAND_SUFFIX, '');
  const ogTitle = p.brand ? `${cleanTitle} | ${BRAND.siteName}` : cleanTitle;
  const url = canonicalUrl(SITE_URL, p.path);
  const image = p.image ?? '/media/photos/classroom-batch-1200.webp';
  const index = INDEXABLE && !p.noindex;
  return {
    // Page titles are keyword-led and complete: no site-wide brand suffix. A trailing brand in a CMS or code title is dropped.
    title: { absolute: ogTitle },
    description: truncate(p.description, 165),
    alternates: { canonical: url },
    robots: index ? { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } : { index: false, follow: !p.noindex },
    openGraph: {
      type: p.type ?? 'website',
      url,
      siteName: BRAND.siteName,
      title: ogTitle,
      description: truncate(p.description, 200),
      locale: 'en_IN',
      images: [{ url: image, width: 1200, height: 900, alt: ogTitle }],
      ...(p.publishedTime ? { publishedTime: p.publishedTime, modifiedTime: p.modifiedTime } : {}),
    },
    twitter: { card: 'summary_large_image', title: ogTitle, description: truncate(p.description, 200), images: [image] },
  };
}

const abs = (path: string) => (path.startsWith('http') ? path : `${SITE_URL}${path}`);

export const orgId = `${SITE_URL}/#organization`;

interface ContactSeo {
  phoneE164: string;
  email: string;
  street: string;
  city: string;
  postalCode: string;
}
const postal = (c?: ContactSeo) => ({ '@type': 'PostalAddress', streetAddress: c?.street ?? BRAND.address.street, addressLocality: c?.city ?? BRAND.address.locality, addressRegion: BRAND.address.region, postalCode: c?.postalCode ?? BRAND.address.postalCode, addressCountry: BRAND.address.country });

/** `contact` carries the CMS contact details (getContact); without it the company record is used. */
export function organizationJsonLd(contact?: ContactSeo) {
  return {
    '@context': 'https://schema.org',
    '@type': ['EducationalOrganization', 'Organization'],
    '@id': orgId,
    name: BRAND.siteName,
    alternateName: BRAND.company,
    url: SITE_URL,
    logo: abs(BRAND.logo.src),
    foundingDate: String(BRAND.foundingYear),
    email: contact?.email ?? BRAND.email,
    telephone: contact?.phoneE164 ?? BRAND.phoneE164,
    sameAs: [BRAND.officialWebsite, ...SOCIAL_SAME_AS],
    address: postal(contact),
  };
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: BRAND.siteName,
    publisher: { '@id': orgId },
    potentialAction: { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/search?q={search_term_string}` }, 'query-input': 'required name=search_term_string' },
  };
}

/** Pune training centre (the only verified location). */
export function localBusinessJsonLd(contact?: ContactSeo) {
  return {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    '@id': `${SITE_URL}/#pune-centre`,
    name: `${BRAND.siteName} — Pune`,
    parentOrganization: { '@id': orgId },
    url: `${SITE_URL}/classroom-training`,
    telephone: contact?.phoneE164 ?? BRAND.phoneE164,
    email: contact?.email ?? BRAND.email,
    address: postal(contact),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

/** FAQPage only when the questions are visible on the page (Google requirement). */
export function faqJsonLd(faqs: Faq[]) {
  if (!faqs.length) return null;
  return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
}

export function itemListJsonLd(items: { name: string; path: string }[]) {
  return { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(it.path), name: it.name })) };
}

/**
 * Course schema. Offers/price appear only when a fee is approved and published; no ratings or reviews are
 * emitted (none are verified). Course instances reflect only real published batches.
 */
export function courseJsonLd(p: {
  title: string;
  summary: string;
  path: string;
  code: string;
  modes: string[];
  duration: string | null;
  image?: string;
  feePaise?: number | null;
  batches?: { startDate: string; mode: string }[];
  keywords?: string[];
}) {
  const modeMap: Record<string, string> = { classroom: 'Onsite', online: 'Online', hybrid: 'Blended' };
  const instances = (p.batches ?? []).length
    ? p.batches!.map((b) => ({ '@type': 'CourseInstance', courseMode: modeMap[b.mode] ?? b.mode, startDate: b.startDate.slice(0, 10), ...(b.mode !== 'online' ? { location: { '@id': `${SITE_URL}/#pune-centre` } } : {}) }))
    : p.modes.map((m) => ({ '@type': 'CourseInstance', courseMode: modeMap[m] ?? m, ...(p.duration ? { courseWorkload: p.duration } : {}) }));
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    '@id': `${abs(p.path)}#course`,
    name: p.title,
    description: truncate(p.summary, 300),
    url: abs(p.path),
    courseCode: p.code,
    provider: { '@id': orgId, '@type': 'EducationalOrganization', name: BRAND.siteName, sameAs: SITE_URL },
    inLanguage: 'en-IN',
    ...(p.image ? { image: abs(p.image) } : {}),
    ...(p.keywords?.length ? { keywords: p.keywords.slice(0, 10).join(', ') } : {}),
    hasCourseInstance: instances,
    ...(p.feePaise ? { offers: { '@type': 'Offer', category: 'Paid', price: (p.feePaise / 100).toFixed(2), priceCurrency: 'INR', url: abs(p.path) } } : {}),
  };
}

export function articleJsonLd(a: { title: string; excerpt: string; path: string; publishedAt: string; updatedAt: string; author: string; image?: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: a.title,
    description: a.excerpt,
    mainEntityOfPage: abs(a.path),
    datePublished: a.publishedAt,
    dateModified: a.updatedAt,
    author: { '@type': 'Organization', name: a.author || BRAND.siteName, url: SITE_URL },
    publisher: { '@id': orgId },
    image: abs(a.image ?? '/media/photos/classroom-batch-1200.webp'),
  };
}
