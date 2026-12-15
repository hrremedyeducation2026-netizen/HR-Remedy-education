import { LEAD_STATUSES, MEDIA_APPROVAL, ORG_RELATIONSHIPS, SEARCH_INTENTS, SEO_PAGE_TYPES, VERIFICATION_LEVELS } from '@hrri/shared';

 

/**
 * Admin resource definitions. One generic list/editor renders every CMS collection from these.
 * Structured arrays (modules, sections, FAQs) are edited as JSON with server-side validation —
 * the API's Zod schema is the single source of truth and returns field-level errors.
 */
export type FieldType = 'text' | 'textarea' | 'number' | 'bool' | 'select' | 'multiselect' | 'lines' | 'json' | 'date' | 'datetime' | 'ref' | 'refs';

export interface Field {
  name: string; // dot path, e.g. seo.title
  label: string;
  type: FieldType;
  hint?: string;
  options?: readonly string[];
  ref?: { resource: string; label: string; value?: string };
  required?: boolean;
  wide?: boolean;
}

export interface ResourceDef {
  key: string; // API path segment under /admin
  label: string;
  singular: string;
  perm: string; // read permission
  publishable?: boolean;
  revisions?: boolean;
  columns: { key: string; label: string; get: (d: any) => unknown }[];
  fields: Field[];
  fromDoc?: (d: any) => any;
  publicPath?: (d: any) => string | null;
  group: 'Training' | 'Content' | 'SEO' | 'Brand' | 'Commerce';
}

const SEO: Field[] = [
  { name: 'seo.title', label: 'SEO title', type: 'text', hint: '50–60 characters. Required to publish.' },
  { name: 'seo.description', label: 'Meta description', type: 'textarea', hint: '140–160 characters. Required to publish.' },
  { name: 'seo.h1', label: 'H1 heading', type: 'text' },
  { name: 'seo.primaryKeyword', label: 'Primary keyword', type: 'text', hint: 'One primary keyword owner per page — conflicts show in Keyword map.' },
  { name: 'seo.secondaryKeywords', label: 'Secondary keywords', type: 'lines' },
  { name: 'seo.canonical', label: 'Canonical URL override', type: 'text' },
  { name: 'seo.noindex', label: 'Noindex', type: 'bool' },
  { name: 'seo.includeInSitemap', label: 'Include in sitemap', type: 'bool' },
];

const STATUS: Field = { name: 'status', label: 'Status', type: 'select', options: ['draft', 'in_review', 'scheduled', 'published', 'archived'] };
const REV: Field = { name: 'revisionNote', label: 'Revision note', type: 'text', hint: 'Why this change? Stored in version history.' };
const paiseToRupees = (d: any) => ({ ...d, feeRupees: d.feePaise == null ? null : d.feePaise / 100 });

export const RESOURCES: ResourceDef[] = [
  {
    key: 'categories',
    label: 'Training categories',
    singular: 'category',
    perm: 'categories:read',
    group: 'Training',
    publishable: true,
    revisions: true,
    columns: [
      { key: 'name', label: 'Name', get: (d) => d.name },
      { key: 'slug', label: 'Slug', get: (d) => d.slug },
      { key: 'order', label: 'Order', get: (d) => d.order },
    ],
    publicPath: (d) => `/training/${d.slug}`,
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'slug', label: 'Slug', type: 'text', required: true },
      { name: 'code', label: 'Code', type: 'text' },
      { name: 'shortName', label: 'Short name', type: 'text' },
      { name: 'intro', label: 'Intro', type: 'textarea', wide: true },
      { name: 'description', label: 'Description', type: 'textarea', wide: true },
      { name: 'eligibility', label: 'Eligibility', type: 'textarea' },
      { name: 'methods', label: 'Training methods', type: 'lines' },
      { name: 'careers', label: 'Careers [{role, work}]', type: 'json', wide: true },
      { name: 'faqs', label: 'FAQs [{q, a}]', type: 'json', wide: true },
      { name: 'image', label: 'Image', type: 'text' },
      { name: 'order', label: 'Order', type: 'number' },
      { name: 'officialUrl', label: 'Official source URL', type: 'text' },
      ...SEO,
      STATUS,
      REV,
    ],
  },
  {
    key: 'programmes',
    label: 'Programmes',
    singular: 'programme',
    perm: 'programmes:read',
    group: 'Training',
    publishable: true,
    revisions: true,
    fromDoc: paiseToRupees,
    columns: [
      { key: 'title', label: 'Title', get: (d) => d.title },
      { key: 'cat', label: 'Category', get: (d) => d.categorySlug },
      { key: 'ver', label: 'Verification', get: (d) => d.verification },
      { key: 'fee', label: 'Fee', get: (d) => (d.feePaise == null ? 'Enquiry' : `₹${(d.feePaise / 100).toLocaleString('en-IN')}`) },
    ],
    publicPath: (d) => `/training/${d.categorySlug}/${d.slug}`,
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'shortTitle', label: 'Short title', type: 'text' },
      { name: 'slug', label: 'Slug', type: 'text', required: true, hint: 'Changing a slug keeps the old URL as a 301 redirect.' },
      { name: 'code', label: 'Code', type: 'text', required: true },
      { name: 'categorySlug', label: 'Category', type: 'ref', ref: { resource: 'categories', label: 'name', value: 'slug' }, required: true },
      { name: 'verification', label: 'Verification', type: 'select', options: VERIFICATION_LEVELS, hint: '“proposed” programmes cannot be published.' },
      { name: 'summary', label: 'Summary', type: 'textarea', wide: true },
      { name: 'intro', label: 'Intro paragraphs', type: 'lines', wide: true },
      { name: 'learn', label: 'What you will learn', type: 'lines' },
      { name: 'suits', label: 'Who it suits', type: 'lines' },
      { name: 'practise', label: 'What you will practise', type: 'lines' },
      { name: 'modules', label: 'Modules [{title, items[]}]', type: 'json', wide: true },
      { name: 'tools', label: 'Tools', type: 'lines' },
      { name: 'projects', label: 'Projects', type: 'lines' },
      { name: 'careers', label: 'Careers [{role, work}]', type: 'json', wide: true },
      { name: 'eligibility', label: 'Eligibility', type: 'textarea' },
      { name: 'duration', label: 'Duration', type: 'text', hint: 'Leave blank if not confirmed.' },
      { name: 'modes', label: 'Modes', type: 'multiselect', options: ['classroom', 'online', 'hybrid'] },
      { name: 'certificate', label: 'Certificate', type: 'text' },
      { name: 'feeRupees', label: 'Fee (₹, excl. GST)', type: 'number', hint: 'Leave blank to show “fee on request”. Only enter fees confirmed by management.' },
      { name: 'feeNote', label: 'Fee note', type: 'text' },
      { name: 'faqs', label: 'FAQs [{q, a}]', type: 'json', wide: true },
      { name: 'keywords', label: 'Keywords', type: 'lines' },
      { name: 'relatedSlugs', label: 'Related programme slugs', type: 'lines' },
      { name: 'image', label: 'Image', type: 'text' },
      { name: 'featured', label: 'Featured', type: 'bool' },
      { name: 'officialUrl', label: 'Official source URL', type: 'text' },
      { name: 'sourceNotes', label: 'Source notes', type: 'textarea' },
      { name: 'missingInfo', label: 'Missing information', type: 'lines' },
      ...SEO,
      STATUS,
      REV,
    ],
  },
  {
    key: 'batches',
    label: 'Batches',
    singular: 'batch',
    perm: 'batches:read',
    group: 'Training',
    publishable: true,
    fromDoc: (d) => ({ ...paiseToRupees(d), programId: d.programId?._id ?? d.programId }),
    columns: [
      { key: 'code', label: 'Code', get: (d) => d.code },
      { key: 'start', label: 'Starts', get: (d) => (d.startDate ? new Date(d.startDate).toLocaleDateString('en-IN') : '') },
      { key: 'mode', label: 'Mode', get: (d) => d.mode },
      { key: 'seats', label: 'Seats', get: (d) => `${d.seatsTaken ?? 0}/${d.capacity}` },
    ],
    fields: [
      { name: 'programId', label: 'Programme', type: 'ref', ref: { resource: 'programmes', label: 'title' }, required: true },
      { name: 'code', label: 'Batch code', type: 'text', required: true },
      { name: 'title', label: 'Title', type: 'text' },
      { name: 'mode', label: 'Mode', type: 'select', options: ['classroom', 'online', 'hybrid'] },
      { name: 'startDate', label: 'Start date', type: 'date', required: true },
      { name: 'endDate', label: 'End date', type: 'date' },
      { name: 'scheduleText', label: 'Schedule', type: 'text', hint: 'e.g. Sat–Sun, 10 am–1 pm' },
      { name: 'venueId', label: 'Venue', type: 'ref', ref: { resource: 'venues', label: 'name' } },
      { name: 'trainerIds', label: 'Trainer user IDs', type: 'lines', hint: 'User IDs of trainers who can manage this batch.' },
      { name: 'capacity', label: 'Capacity', type: 'number' },
      { name: 'feeRupees', label: 'Batch fee (₹) — overrides programme fee', type: 'number', hint: 'Online payment is only offered when a fee is set here or on the programme.' },
      { name: 'meetingUrl', label: 'Live class link', type: 'text' },
      { name: 'enrolmentOpen', label: 'Enrolment open', type: 'bool' },
      STATUS,
    ],
  },
  {
    key: 'articles',
    label: 'Blog articles',
    singular: 'article',
    perm: 'articles:read',
    group: 'Content',
    publishable: true,
    revisions: true,
    columns: [
      { key: 'title', label: 'Title', get: (d) => d.title },
      { key: 'cat', label: 'Category', get: (d) => d.category },
      { key: 'pub', label: 'Published', get: (d) => (d.publishedAt ? new Date(d.publishedAt).toLocaleDateString('en-IN') : '') },
    ],
    publicPath: (d) => `/blog/${d.slug}`,
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'slug', label: 'Slug', type: 'text', required: true },
      { name: 'category', label: 'Category slug', type: 'text' },
      { name: 'author', label: 'Author', type: 'text' },
      { name: 'excerpt', label: 'Excerpt', type: 'textarea', wide: true },
      { name: 'body', label: 'Body [{heading, paragraphs[], bullets[]}]', type: 'json', wide: true },
      { name: 'faqs', label: 'FAQs [{q, a}]', type: 'json', wide: true },
      { name: 'relatedProgrammes', label: 'Related programmes (category/slug)', type: 'lines' },
      { name: 'coverImage', label: 'Cover image', type: 'text' },
      { name: 'publishAt', label: 'Schedule publish at', type: 'datetime' },
      ...SEO,
      STATUS,
      REV,
    ],
  },
  {
    key: 'seo-pages',
    label: 'SEO landing pages',
    singular: 'SEO page',
    perm: 'seoPages:read',
    group: 'SEO',
    publishable: true,
    revisions: true,
    columns: [
      { key: 'path', label: 'Path', get: (d) => d.path },
      { key: 'type', label: 'Type', get: (d) => d.type },
      { key: 'kw', label: 'Primary keyword', get: (d) => d.seo?.primaryKeyword },
    ],
    publicPath: (d) => d.path,
    fields: [
      { name: 'path', label: 'Path', type: 'text', required: true, hint: 'Location pages are only publishable for verified locations (Pune).' },
      { name: 'type', label: 'Page type', type: 'select', options: SEO_PAGE_TYPES },
      { name: 'intent', label: 'Search intent', type: 'select', options: SEARCH_INTENTS },
      { name: 'location', label: 'Location', type: 'text' },
      { name: 'audience', label: 'Audience', type: 'text' },
      { name: 'categorySlug', label: 'Category slug', type: 'text' },
      { name: 'programmeSlugs', label: 'Programme slugs', type: 'lines' },
      { name: 'hero', label: 'Hero {eyebrow, lead}', type: 'json' },
      { name: 'sections', label: 'Sections [{heading, body[], bullets[]}]', type: 'json', wide: true, hint: 'At least 250 words of unique content to publish.' },
      { name: 'faqs', label: 'FAQs [{q, a}]', type: 'json', wide: true },
      { name: 'relatedArticles', label: 'Related article slugs', type: 'lines' },
      { name: 'publishAt', label: 'Schedule publish at', type: 'datetime' },
      ...SEO,
      STATUS,
      REV,
    ],
  },
  {
    key: 'keywords',
    label: 'Keywords',
    singular: 'keyword',
    perm: 'keywords:read',
    group: 'SEO',
    columns: [
      { key: 'kw', label: 'Keyword', get: (d) => d.keyword },
      { key: 'role', label: 'Role', get: (d) => d.role },
      { key: 'target', label: 'Target page', get: (d) => d.targetPath },
      { key: 'vol', label: 'Volume', get: (d) => d.volume ?? 'Not researched' },
      { key: 'rank', label: 'Rank', get: (d) => d.currentRank ?? '—' },
    ],
    fields: [
      { name: 'keyword', label: 'Keyword', type: 'text', required: true },
      { name: 'role', label: 'Role', type: 'select', options: ['primary', 'secondary'] },
      { name: 'targetPath', label: 'Target page path', type: 'text' },
      { name: 'intent', label: 'Intent', type: 'select', options: SEARCH_INTENTS },
      { name: 'category', label: 'Category', type: 'text' },
      { name: 'programme', label: 'Programme', type: 'text' },
      { name: 'location', label: 'Location', type: 'text' },
      { name: 'priority', label: 'Priority', type: 'select', options: ['high', 'medium', 'low'] },
      { name: 'volume', label: 'Monthly volume', type: 'number', hint: 'Only from a real research tool. Leave blank if unknown.' },
      { name: 'difficulty', label: 'Difficulty (0–100)', type: 'number' },
      { name: 'cpc', label: 'CPC (₹)', type: 'number' },
      { name: 'source', label: 'Data source', type: 'text', hint: 'Required context for any volume/difficulty/CPC entered.' },
      { name: 'researchDate', label: 'Research date', type: 'date' },
      { name: 'currentRank', label: 'Current rank', type: 'number' },
      { name: 'notes', label: 'Notes', type: 'textarea' },
    ],
  },
  {
    key: 'redirects',
    label: 'Redirects',
    singular: 'redirect',
    perm: 'redirects:read',
    group: 'SEO',
    columns: [
      { key: 'from', label: 'From', get: (d) => d.from },
      { key: 'to', label: 'To', get: (d) => d.to ?? '(gone)' },
      { key: 'code', label: 'Code', get: (d) => d.code },
    ],
    fields: [
      { name: 'from', label: 'From path', type: 'text', required: true },
      { name: 'to', label: 'To (path or URL; blank for 410)', type: 'text' },
      { name: 'code', label: 'Status code', type: 'select', options: ['301', '302', '308', '410'] },
      { name: 'note', label: 'Note', type: 'text' },
    ],
  },
  {
    key: 'faqs',
    label: 'FAQs',
    singular: 'FAQ',
    perm: 'faqs:read',
    group: 'Content',
    publishable: true,
    columns: [
      { key: 'q', label: 'Question', get: (d) => d.q },
      { key: 'scope', label: 'Scope', get: (d) => d.scope },
    ],
    fields: [
      { name: 'q', label: 'Question', type: 'text', required: true, wide: true },
      { name: 'a', label: 'Answer', type: 'textarea', required: true, wide: true },
      { name: 'scope', label: 'Scope', type: 'text', hint: 'general, home, or a category/programme slug' },
      { name: 'refSlug', label: 'Reference slug', type: 'text' },
      { name: 'order', label: 'Order', type: 'number' },
      STATUS,
    ],
  },
  {
    key: 'testimonials',
    label: 'Testimonials',
    singular: 'testimonial',
    perm: 'testimonials:read',
    group: 'Brand',
    publishable: true,
    columns: [
      { key: 'name', label: 'Name', get: (d) => d.name },
      { key: 'consent', label: 'Consent', get: (d) => d.consent },
      { key: 'kind', label: 'Kind', get: (d) => d.kind },
    ],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'slug', label: 'Slug', type: 'text', required: true },
      { name: 'quote', label: 'Quote (exact words)', type: 'textarea', required: true, wide: true },
      { name: 'programme', label: 'Programme', type: 'text' },
      { name: 'photo', label: 'Photo', type: 'text' },
      { name: 'videoUrl', label: 'Video URL', type: 'text' },
      { name: 'source', label: 'Source', type: 'text' },
      { name: 'consent', label: 'Consent', type: 'select', options: ['pending', 'confirmed', 'published_on_official_site'], hint: 'Testimonials with pending consent cannot be published.' },
      { name: 'kind', label: 'Kind', type: 'select', options: ['text', 'video', 'success_story'] },
      { name: 'order', label: 'Order', type: 'number' },
      STATUS,
    ],
  },
  {
    key: 'awards',
    label: 'Awards & certifications',
    singular: 'award',
    perm: 'awards:read',
    group: 'Brand',
    publishable: true,
    columns: [
      { key: 't', label: 'Title', get: (d) => d.title },
      { key: 'v', label: 'Verified', get: (d) => (d.verified ? 'Yes' : 'No') },
    ],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'kind', label: 'Kind', type: 'select', options: ['award', 'certification', 'recognition'] },
      { name: 'year', label: 'Year', type: 'number' },
      { name: 'issuer', label: 'Issuer', type: 'text' },
      { name: 'image', label: 'Image', type: 'text' },
      { name: 'evidenceUrl', label: 'Evidence URL', type: 'text' },
      { name: 'verified', label: 'Verified with evidence', type: 'bool', hint: 'Only verified items can be published.' },
      STATUS,
    ],
  },
  {
    key: 'organizations',
    label: 'Organisations',
    singular: 'organisation',
    perm: 'organizations:read',
    group: 'Brand',
    columns: [
      { key: 'n', label: 'Name', get: (d) => d.name },
      { key: 'r', label: 'Relationships', get: (d) => (d.relationships ?? []).join(', ') },
      { key: 'a', label: 'Approval', get: (d) => d.approval },
      { key: 'h', label: 'Homepage', get: (d) => (d.homepageCurated ? 'Yes' : '') },
    ],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'slug', label: 'Slug', type: 'text', required: true },
      { name: 'relationships', label: 'Relationships', type: 'multiselect', options: ORG_RELATIONSHIPS },
      { name: 'verifiedHiringPartner', label: 'Verified hiring partner', type: 'bool', hint: 'Requires written evidence below.' },
      { name: 'evidence', label: 'Evidence', type: 'textarea' },
      { name: 'source', label: 'Source', type: 'text' },
      { name: 'logoUrl', label: 'Logo URL', type: 'text' },
      { name: 'logoAssetId', label: 'Logo asset ID', type: 'text' },
      { name: 'approval', label: 'Approval', type: 'select', options: MEDIA_APPROVAL },
      { name: 'homepageCurated', label: 'Show on homepage', type: 'bool' },
      { name: 'displayPriority', label: 'Display priority', type: 'number' },
    ],
  },
  {
    key: 'pages',
    label: 'Static pages',
    singular: 'page',
    perm: 'pages:read',
    group: 'Content',
    publishable: true,
    revisions: true,
    columns: [
      { key: 't', label: 'Title', get: (d) => d.title },
      { key: 's', label: 'Slug', get: (d) => d.slug },
      { key: 'r', label: 'Reviewed', get: (d) => (d.reviewed ? 'Yes' : 'No') },
    ],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'slug', label: 'Slug', type: 'text', required: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'sections', label: 'Sections [{heading, paragraphs[]}]', type: 'json', wide: true },
      { name: 'reviewed', label: 'Legal/management reviewed', type: 'bool' },
      STATUS,
      REV,
    ],
  },
  {
    key: 'announcements',
    label: 'Announcements',
    singular: 'announcement',
    perm: 'announcements:read',
    group: 'Content',
    publishable: true,
    columns: [{ key: 't', label: 'Text', get: (d) => d.text }],
    fields: [
      { name: 'text', label: 'Text', type: 'text', required: true, wide: true },
      { name: 'href', label: 'Link', type: 'text' },
      { name: 'startsAt', label: 'Starts', type: 'datetime' },
      { name: 'endsAt', label: 'Ends', type: 'datetime' },
      STATUS,
    ],
  },
  {
    key: 'trainers',
    label: 'Trainer profiles',
    singular: 'trainer',
    perm: 'trainers:read',
    group: 'Training',
    publishable: true,
    columns: [
      { key: 'n', label: 'Name', get: (d) => d.name },
      { key: 'h', label: 'Headline', get: (d) => d.headline },
    ],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'userId', label: 'Linked user ID', type: 'text' },
      { name: 'headline', label: 'Headline', type: 'text' },
      { name: 'bio', label: 'Bio', type: 'textarea', wide: true },
      { name: 'expertise', label: 'Expertise', type: 'lines' },
      { name: 'photo', label: 'Photo', type: 'text' },
      { name: 'publicProfile', label: 'Public profile (consent given)', type: 'bool' },
      STATUS,
    ],
  },
  {
    key: 'venues',
    label: 'Venues',
    singular: 'venue',
    perm: 'venues:read',
    group: 'Training',
    columns: [
      { key: 'n', label: 'Name', get: (d) => d.name },
      { key: 'c', label: 'City', get: (d) => d.city },
    ],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'address', label: 'Address', type: 'textarea' },
      { name: 'city', label: 'City', type: 'text', required: true },
      { name: 'mapUrl', label: 'Map URL', type: 'text' },
      { name: 'active', label: 'Active', type: 'bool' },
    ],
  },
  {
    key: 'coupons',
    label: 'Coupons',
    singular: 'coupon',
    perm: 'coupons:read',
    group: 'Commerce',
    columns: [
      { key: 'c', label: 'Code', get: (d) => d.code },
      { key: 'k', label: 'Discount', get: (d) => (d.kind === 'percent' ? `${d.value}%` : `₹${d.value}`) },
      { key: 'u', label: 'Used', get: (d) => `${d.uses ?? 0}${d.maxUses ? `/${d.maxUses}` : ''}` },
      { key: 'a', label: 'Active', get: (d) => (d.active ? 'Yes' : 'No') },
    ],
    fields: [
      { name: 'code', label: 'Code', type: 'text', required: true },
      { name: 'kind', label: 'Kind', type: 'select', options: ['percent', 'flat'] },
      { name: 'value', label: 'Value (% or ₹)', type: 'number', required: true },
      { name: 'programSlugs', label: 'Limit to programmes (category/slug)', type: 'lines' },
      { name: 'validFrom', label: 'Valid from', type: 'date' },
      { name: 'validTo', label: 'Valid to', type: 'date' },
      { name: 'maxUses', label: 'Max uses', type: 'number' },
      { name: 'active', label: 'Active', type: 'bool' },
    ],
  },
];

export const resourceByKey = (k: string) => RESOURCES.find((r) => r.key === k);
export const LEAD_STATUS_LIST = LEAD_STATUSES;
