/**
 * Builds the keyword trackers from the catalogue. Offline; no keyword tool is called, so search volume,
 * difficulty and ranking are always written as "Not verified".
 *   npx tsx scripts/seo/build-keyword-master.ts [--candidates <csv>]
 * Writes docs/seo/HR-Remedy-Keyword-Master.csv. --candidates merges an owner-supplied candidate list
 * (columns "Training area","Candidate search query","Route from prior project logs (verify)").
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { CATEGORIES, LANDING_PAGES, PROGRAMMES, publicPath } from '@hrri/content';

const NV = 'Not verified';
const TODAY = new Date().toISOString().slice(0, 10);
const cols = ['Category', 'Programme', 'Primary Keyword', 'Secondary Keywords', 'Search Intent', 'Target URL', 'Existing or Proposed Page', 'Page Title', 'Meta Description', 'H1', 'Internal Linking Sources', 'Publication Status', 'Indexing Status', 'Search Volume', 'Keyword Difficulty', 'Current Ranking', 'Last Checked', 'Remarks'];
type Row = Record<(typeof cols)[number], string>;
const q = (v: unknown) => {
  const s = String(v ?? '');
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const rows: Row[] = [];
const seen = new Map<string, Row>();
const add = (r: Partial<Row>) => {
  const key = (r['Primary Keyword'] ?? '').toLowerCase().trim();
  if (!key || seen.has(key)) return seen.get(key);
  const row = Object.fromEntries(cols.map((c) => [c, r[c] ?? ''])) as Row;
  row['Search Volume'] = row['Keyword Difficulty'] = row['Current Ranking'] = NV;
  row['Last Checked'] = TODAY;
  rows.push(row);
  seen.set(key, row);
  return row;
};
const catName = (slug: string) => CATEGORIES.find((c) => c.slug === slug)?.name ?? slug;
const live = (p: { status: string }) => p.status === 'published';

for (const c of CATEGORIES) {
  const on = PROGRAMMES.some((p) => p.categorySlug === c.slug && live(p));
  add({ Category: c.name, Programme: '(category hub)', 'Primary Keyword': c.seo?.primaryKeyword, 'Secondary Keywords': (c.seo?.secondaryKeywords ?? []).join('; '), 'Search Intent': 'commercial', 'Target URL': `/training/${c.slug}`, 'Existing or Proposed Page': on ? 'Existing' : 'Proposed (area not launched)', 'Page Title': c.seo?.title, 'Meta Description': c.seo?.description, H1: c.name, 'Internal Linking Sources': on ? 'Header mega menu; footer; homepage explorer' : '', 'Publication Status': on ? 'Published' : 'Draft', 'Indexing Status': on ? 'Indexable; in sitemap' : 'Not indexable (draft)', Remarks: on ? '' : 'Awaiting factual verification of curriculum, duration and eligibility' });
}
for (const l of LANDING_PAGES) {
  add({ Category: catName(l.categorySlug ?? ''), Programme: l.type === 'location' ? '(location page)' : '(landing page)', 'Primary Keyword': l.seo.primaryKeyword, 'Secondary Keywords': l.seo.secondaryKeywords.join('; '), 'Search Intent': l.intent, 'Target URL': l.path, 'Existing or Proposed Page': l.status === 'published' ? 'Existing' : 'Proposed (draft created)', 'Page Title': l.seo.title, 'Meta Description': l.seo.description, H1: l.seo.h1, 'Internal Linking Sources': l.status === 'published' ? 'Category hub; programme pages in the area' : 'None until published', 'Publication Status': l.status === 'published' ? 'Published' : 'Draft', 'Indexing Status': l.status === 'published' ? 'Indexable; in sitemap' : 'Not served (draft)', Remarks: l.status === 'published' ? '' : 'Review facts before publishing' });
}
for (const p of PROGRAMMES) {
  const url = `/training/${p.categorySlug}/${p.slug}`;
  const on = live(p);
  add({ Category: catName(p.categorySlug), Programme: p.title, 'Primary Keyword': p.seo?.primaryKeyword, 'Secondary Keywords': (p.seo?.secondaryKeywords ?? []).join('; '), 'Search Intent': /pune/.test(p.seo?.primaryKeyword ?? '') ? 'local' : 'commercial', 'Target URL': url, 'Existing or Proposed Page': on ? 'Existing' : 'Proposed (draft)', 'Page Title': p.seo?.title, 'Meta Description': p.seo?.description, H1: p.seo?.h1 ?? p.title, 'Internal Linking Sources': on ? 'Category hub; related programmes; footer area link' : '', 'Publication Status': on ? 'Published' : 'Draft', 'Indexing Status': on ? 'Indexable; in sitemap' : 'Not indexable (draft)' });
  if (!on) continue;
  // Variants with the same intent are mapped to the programme page, never given their own page.
  const short = p.title.replace(/^(Executive Master Certification in|Master Certification in|Master|PG Diploma in)\s+/i, '').replace(/ (Practical Training|Certification Training|Certification)$/i, '').toLowerCase();
  for (const [kw, remark] of [
    [`${short} practical training`, 'Same intent as the programme page: mapped, no separate page'],
    [`online ${short} training`, 'Online mode is covered on the programme page and /online-training'],
    [`${short} syllabus`, 'Curriculum section of the programme page answers this'],
    [`${short} training eligibility`, 'Eligibility section of the programme page answers this'],
    [`${short} career opportunities`, 'Careers section of the programme page answers this'],
  ] as const)
    add({ Category: catName(p.categorySlug), Programme: p.title, 'Primary Keyword': kw, 'Search Intent': kw.includes('syllabus') || kw.includes('career') || kw.includes('eligibility') ? 'informational' : 'commercial', 'Target URL': url, 'Existing or Proposed Page': 'Existing (mapped)', 'Internal Linking Sources': 'n/a (served by target page)', 'Publication Status': 'Published (target page)', 'Indexing Status': 'Target page indexable', Remarks: remark });
}

const arg = process.argv.indexOf('--candidates');
const cand = arg > -1 ? process.argv[arg + 1] : 'C:/Users/nagar/Downloads/HR-Remedy-Release/HR-Remedy-Keywords.csv';
// Candidates supplied without a route, mapped by hand to the published programme that covers them.
const MANUAL: Record<string, string> = {
  'google ads campaign practical training': '/training/digital-marketing/google-ads',
  'ga4 reporting training': '/training/digital-marketing/google-analytics',
  'clinical trial documentation training': '/training/clinical-research/clinical-trials',
  'clinical data management training': '/training/clinical-research/clinical-data-management',
  'pharmacovigilance case processing training': '/training/clinical-research/pharmacovigilance',
  'pharma quality assurance practical training': '/training/pharmaceutical/quality-control-assurance',
  'pharma quality control training': '/training/pharmaceutical/quality-control-assurance',
  'pharmaceutical regulatory affairs training': '/training/clinical-research/regulatory-affairs',
  'python data analysis practical training': '/training/data-science/python',
  'machine learning project training': '/training/data-science/machine-learning',
  'data visualisation training': '/training/data-science/data-analytics',
  'entrepreneurship training for beginners': '/training/entrepreneurship/entrepreneurship-training',
};
let merged = 0;
if (cand && existsSync(cand)) {
  const lines = readFileSync(cand, 'utf8').replace(/^\ufeff/, '').split(/\r?\n/).filter(Boolean).slice(1);
  for (const line of lines) {
    const [area, query, given] = line.split(',');
    const route = given || MANUAL[query.toLowerCase().trim()] || '';
    const existing = seen.get(query.toLowerCase().trim());
    if (existing) {
      existing.Remarks = [existing.Remarks, 'Also in the owner-supplied candidate list'].filter(Boolean).join('; ');
    } else {
      const target = PROGRAMMES.some((p) => `/training/${p.categorySlug}/${p.slug}` === route && live(p)) || CATEGORIES.some((c) => `/training/${c.slug}` === route) ? route : '';
      add({ Category: area, Programme: '', 'Primary Keyword': query, 'Search Intent': 'commercial', 'Target URL': target, 'Existing or Proposed Page': target ? 'Existing (mapped)' : 'Not mapped', 'Internal Linking Sources': target ? 'n/a (served by target page)' : '', 'Publication Status': target ? 'Published (target page)' : 'Not created', 'Indexing Status': target ? 'Target page indexable' : 'n/a', Remarks: target ? `Owner-supplied candidate; ${given ? 'route verified against the catalogue' : 'mapped by hand to the programme that covers it'}` : 'Owner-supplied candidate; no published programme covers this intent yet (workshop, portfolio or skills topic). Not created' });
    }
    merged++;
  }
}
mkdirSync('docs/seo', { recursive: true });
writeFileSync('docs/seo/HR-Remedy-Keyword-Master.csv', '\ufeff' + [cols.join(','), ...rows.map((r) => cols.map((c) => q(c === 'Target URL' ? publicPath(r[c]) : r[c])).join(','))].join('\r\n') + '\r\n');
const count = (f: (r: Row) => boolean) => rows.filter(f).length;
console.log(JSON.stringify({ rows: rows.length, candidatesMerged: merged, existing: count((r) => r['Existing or Proposed Page'] === 'Existing'), mapped: count((r) => r['Existing or Proposed Page'] === 'Existing (mapped)'), drafts: count((r) => r['Existing or Proposed Page'].startsWith('Proposed')), unmapped: count((r) => r['Existing or Proposed Page'] === 'Not mapped') }));
