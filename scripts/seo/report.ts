/**
 * Builds docs/seo-audit/{pages,internal-links,external-links,sitemap-diff}.csv and findings.json
 * from the crawl data written by scripts/seo/audit.ts (docs/seo-audit/data/<source>/, git-ignored).
 *   npx tsx scripts/seo/report.ts [--sources local-build,baseline-build,live]
 * Offline: reads local JSON only. CSV cells are sanitised against formula injection.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DATA = 'docs/seo-audit/data';
const OUT = 'docs/seo-audit';
const i = process.argv.indexOf('--sources');
const SOURCES = (i > -1 ? process.argv[i + 1] : 'local-build,baseline-build,live').split(',').filter((s) => existsSync(join(DATA, s, 'pages.json')));

const cell = (v: unknown) => {
  let s = v === null || v === undefined ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const csv = (file: string, header: string[], rows: unknown[][]) => writeFileSync(join(OUT, file), [header, ...rows].map((r) => r.map(cell).join(',')).join('\n') + '\n');
const read = <T>(s: string, f: string): T => JSON.parse(readFileSync(join(DATA, s, f), 'utf8'));
const pathOf = (u: string) => {
  try {
    const x = new URL(u);
    return x.pathname + x.search;
  } catch {
    return u;
  }
};

type Page = Record<string, any>;
type Link = { source: string; href: string; target: string; text: string; rel: string; new_window: boolean; region: string; check?: { status: number | null; final: string; group: string; note: string } | null };

const pageRows: unknown[][] = [];
const internalRows: unknown[][] = [];
const externalRows: unknown[][] = [];
const sitemapRows: unknown[][] = [];
const findings: { source: string; severity: string; issue: string; affected: string[]; evidence: string }[] = [];
const add = (source: string, severity: string, issue: string, affected: string[], evidence: string) => affected.length && findings.push({ source, severity, issue, affected: affected.slice(0, 60), evidence: `${evidence} (${affected.length} URL${affected.length === 1 ? '' : 's'})` });

for (const s of SOURCES) {
  const pages = read<Page[]>(s, 'pages.json');
  const summary = read<Record<string, any>>(s, 'summary.json');
  const internal = read<Link[]>(s, 'internal-links.json');
  const external = read<Link[]>(s, 'external-links.json');
  const byPath = new Map(pages.map((p) => [pathOf(p.url), p]));
  const inbound: Record<string, number> = summary.inbound ?? {};

  for (const p of pages) {
    pageRows.push([s, pathOf(p.url), p.status, pathOf(p.final_url), p.redirects, p.content_type.split(';')[0], p.x_robots_tag, p.meta_robots, p.title, p.title_len, p.description, p.description_len, p.canonical, p.canonical_matches, p.h1_count, p.h1, p.h2_count, p.lang, p.og_title ? 'yes' : 'no', p.og_image ? 'yes' : 'no', p.og_locale, p.jsonld_types, p.jsonld_errors, p.breadcrumbs, p.images, p.images_no_alt, p.words, p.depth, inbound[p.url] ?? 0, p.internal_links, p.external_links, p.in_sitemap, p.found_via, p.cache_control, p.error]);
  }

  // Unique internal source -> target pairs with occurrence counts and the target's crawl result.
  const pairs = new Map<string, { n: number; l: Link; texts: Set<string> }>();
  for (const l of internal) {
    const k = `${pathOf(l.source)}\u0000${pathOf(l.target.split('#')[0])}`;
    const e = pairs.get(k) ?? { n: 0, l, texts: new Set() };
    e.n++;
    e.texts.add(l.text);
    pairs.set(k, e);
  }
  for (const [k, e] of pairs) {
    const [src, tgt] = k.split('\u0000');
    const t = byPath.get(tgt);
    const weak = [...e.texts].filter((x) => !x || /^(read more|click here|here|more|learn more|→)$/i.test(x.trim()));
    internalRows.push([s, src, tgt, e.n, [...e.texts].slice(0, 3).join(' | '), e.l.region, t?.status ?? 'not crawled', t ? pathOf(t.final_url) !== tgt ? pathOf(t.final_url) : '' : '', weak.length ? 'weak or empty anchor text' : '']);
  }

  // External destinations, deduplicated.
  const ext = new Map<string, { n: number; l: Link; sources: Set<string> }>();
  for (const l of external) {
    if (!/^(https?|mailto|tel):/i.test(l.target)) continue;
    const e = ext.get(l.target) ?? { n: 0, l, sources: new Set() };
    e.n++;
    e.sources.add(pathOf(l.source));
    ext.set(l.target, e);
  }
  for (const [t, e] of ext) {
    const c = e.l.check;
    const rel = e.l.rel.toLowerCase();
    const note = e.l.new_window && !/noopener|noreferrer/.test(rel) ? 'target=_blank without noopener/noreferrer' : '';
    externalRows.push([s, t, e.n, e.sources.size, [...e.sources].slice(0, 3).join(' '), e.l.rel, e.l.new_window, c?.status ?? '', c?.group ?? 'not checked', c?.final && c.final !== t ? c.final : '', [c?.note, note].filter(Boolean).join('; ')]);
  }

  const home0 = pages.find((p) => pathOf(p.url) === '/');
  const gate0 = s !== 'live' && home0 && /noindex/i.test(home0.meta_robots + home0.x_robots_tag);
  const noindexOf = (p: Page) => /noindex/i.test(p.meta_robots + p.x_robots_tag) && !(gate0 && p.meta_robots === home0!.meta_robots && p.x_robots_tag === home0!.x_robots_tag);
  // Sitemap vs crawl.
  const smPaths = new Map<string, string>((summary.sitemapUrls as { loc: string; lastmod: string }[]).map((u) => [pathOf(u.loc), u.loc]));
  const host = new URL(summary.base).host;
  for (const [path, loc] of smPaths) {
    const p = byPath.get(path);
    const issues: string[] = [];
    let locHost = '';
    try {
      locHost = new URL(loc).host;
    } catch {
      issues.push('invalid loc');
    }
    if (s === 'live' && /localhost|127\.0\.0\.1|vercel\.app/.test(locHost)) issues.push(`non-canonical host ${locHost}`);
    if (!p) issues.push('not crawled');
    else {
      if (p.status !== 200) issues.push(`status ${p.status}`);
      if (noindexOf(p)) issues.push('noindex');
      if (p.canonical && pathOf(new URL(p.canonical, summary.base).toString()) !== path) issues.push(`canonical points to ${pathOf(p.canonical)}`);
      if (p.redirects) issues.push('redirects');
    }
    sitemapRows.push([s, path, loc, 'yes', p?.status ?? '', p?.canonical ? pathOf(p.canonical) : '', p ? noindexOf(p) : '', locHost === host || s !== 'live' ? '' : `loc host ${locHost} differs from audited ${host}`, issues.join('; ')]);
  }
  for (const p of pages) {
    const path = pathOf(p.url);
    if (smPaths.has(path) || new URL(p.url).search || p.status !== 200 || noindexOf(p) || (p.canonical && pathOf(p.canonical) !== path)) continue;
    sitemapRows.push([s, path, '', 'no', p.status, p.canonical ? pathOf(p.canonical) : '', false, '', 'indexable 200 page missing from sitemap']);
  }

  // ── Findings (evidence-based; counts are from this source's crawl only) ──
  const ok = pages.filter((p) => p.status === 200 && /text\/html/.test(p.content_type));
  // Local builds run without ALLOW_INDEXING, so every page carries the environment's noindex. On non-live
  // sources a page whose robots values equal the home page's is treated as environment-gated, not page-level noindex.
  const home = pages.find((p) => pathOf(p.url) === '/');
  const envGate = s !== 'live' && home && /noindex/i.test(home.meta_robots + home.x_robots_tag);
  const pageNoindex = (p: Page) => /noindex/i.test(p.meta_robots + p.x_robots_tag) && !(envGate && p.meta_robots === home!.meta_robots && p.x_robots_tag === home!.x_robots_tag);
  if (envGate) add(s, 'info', 'Environment gate: every page is noindex and robots.txt disallows crawling (ALLOW_INDEXING not set)', ['/'], `meta robots "${home!.meta_robots}", X-Robots-Tag "${home!.x_robots_tag}"`);
  // Parameter variants (?area=…) whose canonical is the clean path are consolidated by the canonical, so they
  // are excluded from duplicate, thin-content and sitemap-coverage checks.
  const variant = (p: Page) => new URL(p.url).search !== '' && !!p.canonical && pathOf(new URL(p.canonical, p.url).toString()) === new URL(p.url).pathname;
  const indexable = ok.filter((p) => !pageNoindex(p) && !variant(p));
  add(s, 'high', 'Indexable page without a canonical link', indexable.filter((p) => !p.canonical).map((p) => pathOf(p.url)), 'No <link rel="canonical"> in server HTML');
  add(s, 'high', 'Canonical differs from the crawled URL', indexable.filter((p) => p.canonical && p.canonical_matches === false).map((p) => `${pathOf(p.url)} -> ${pathOf(p.canonical)}`), 'Canonical path differs from the final URL');
  add(s, 'high', 'Page without exactly one H1', ok.filter((p) => p.h1_count !== 1).map((p) => `${pathOf(p.url)} (${p.h1_count})`), 'H1 count in server HTML');
  add(s, 'medium', 'Missing or empty meta description', indexable.filter((p) => !p.description).map((p) => pathOf(p.url)), 'No meta description');
  add(s, 'low', 'Title longer than ~60 characters (guidance only)', indexable.filter((p) => p.title_len > 65).map((p) => `${pathOf(p.url)} (${p.title_len})`), 'Title length; Google may rewrite long titles');
  add(s, 'low', 'Meta description outside ~70-160 characters (guidance only)', indexable.filter((p) => p.description && (p.description_len < 70 || p.description_len > 165)).map((p) => `${pathOf(p.url)} (${p.description_len})`), 'Description length');
  const titles = new Map<string, string[]>();
  for (const p of indexable) titles.set(p.title, [...(titles.get(p.title) ?? []), pathOf(p.url)]);
  add(s, 'medium', 'Duplicate titles across indexable pages', [...titles].filter(([, v]) => v.length > 1).map(([k, v]) => `"${k}": ${v.join(', ')}`), 'Same <title> on several pages');
  const descs = new Map<string, string[]>();
  for (const p of indexable.filter((x) => x.description)) descs.set(p.description, [...(descs.get(p.description) ?? []), pathOf(p.url)]);
  add(s, 'low', 'Duplicate meta descriptions', [...descs].filter(([, v]) => v.length > 1).map(([, v]) => v.join(', ')), 'Same description on several pages');
  add(s, 'medium', 'Images without an alt attribute', ok.filter((p) => p.images_no_alt > 0).map((p) => `${pathOf(p.url)} (${p.images_no_alt})`), 'img elements missing alt in server HTML');
  add(s, 'medium', 'Structured data that does not parse', ok.filter((p) => p.jsonld_errors > 0).map((p) => pathOf(p.url)), 'JSON-LD JSON.parse failure');
  add(s, 'low', 'Thin content candidate (<150 words in main, indexable)', indexable.filter((p) => p.words < 150).map((p) => `${pathOf(p.url)} (${p.words})`), 'Word count of <main> text; review manually');
  add(s, 'medium', 'Indexable page not reachable by links from home (orphan candidate)', indexable.filter((p) => p.depth === -1).map((p) => pathOf(p.url)), 'No crawl path from / through <a href> links');
  add(s, 'low', 'Deep page (more than 3 clicks from home)', indexable.filter((p) => p.depth > 3).map((p) => `${pathOf(p.url)} (${p.depth})`), 'Click depth from /');
  add(s, 'high', 'Internal link to an error page', [...pairs.keys()].map((k) => k.split('\u0000')).filter(([, t]) => (byPath.get(t)?.status ?? 200) >= 400).map(([a, t]) => `${a} -> ${t} (${byPath.get(t)!.status})`), 'Linked target returned 4xx/5xx');
  add(s, 'medium', 'Internal link through a redirect', [...pairs.keys()].map((k) => k.split('\u0000')).filter(([, t]) => byPath.get(t)?.redirects).map(([a, t]) => `${a} -> ${t}`), 'Linked target redirects');
  add(s, 'high', 'Sitemap entry that is not a 200, indexable, self-canonical page', sitemapRows.filter((r) => r[0] === s && r[3] === 'yes' && r[8]).map((r) => `${r[1]}: ${r[8]}`), 'Sitemap URL check');
  add(s, 'medium', 'Indexable page missing from the sitemap', sitemapRows.filter((r) => r[0] === s && r[3] === 'no').map((r) => String(r[1])), 'Crawled 200 self-canonical page not in sitemap');
  add(s, 'medium', 'External link opens a new window without noopener', externalRows.filter((r) => r[0] === s && String(r[10]).includes('noopener')).map((r) => String(r[1])), 'rel attribute');
  add(s, 'high', 'Broken external link (4xx, verified)', externalRows.filter((r) => r[0] === s && r[8] === 'broken').map((r) => `${r[1]} (${r[7]})`), 'HEAD/GET result');
  add(s, 'info', 'External links needing manual review (403/429/timeout/5xx)', externalRows.filter((r) => r[0] === s && r[8] === 'manual-review').map((r) => `${r[1]} (${r[7] || r[10]})`), 'Not counted as broken');
  const nf = pages.find((p) => pathOf(p.url) === '/this-page-does-not-exist-audit-404');
  if (nf && nf.status !== 404) add(s, 'high', 'Unknown URL does not return 404', ['/this-page-does-not-exist-audit-404'], `Status ${nf.status}`);
  const v = summary.verificationFile;
  if (v && (v.status !== 200 || v.hops.length > 1)) add(s, 'medium', 'Search Console verification file not served as a direct 200', ['/googlede3553f73dfe7877.html'], `Status ${v.status}, ${v.hops.length - 1} redirect(s)`);
  if (summary.robots?.disallowedSitemapUrls?.length && !envGate) add(s, 'high', 'Sitemap URLs blocked by robots.txt', summary.robots.disallowedSitemapUrls.map(pathOf), 'robots.txt rule matches');
  if (!summary.robots?.sitemaps?.length) add(s, 'medium', 'robots.txt declares no sitemap', ['/robots.txt'], 'No Sitemap: line');
  if (s === 'live') {
    const base = new URL(summary.base).host;
    const off = ok.filter((p) => p.canonical && /^https?:/.test(p.canonical) && new URL(p.canonical).host !== base);
    add(s, 'critical', 'Canonical URLs point to a different host than production', off.map((p) => `${pathOf(p.url)} -> ${p.canonical}`), `Canonical host differs from ${base}`);
    add(s, 'critical', 'Open Graph images use a non-production host', ok.filter((p) => /localhost|127\.0\.0\.1/.test(p.og_image)).map((p) => `${pathOf(p.url)} -> ${p.og_image}`), 'og:image host');
    const smHosts = [...smPaths.values()].filter((l) => !l.includes(base));
    add(s, 'critical', 'Sitemap <loc> URLs use a non-production host', smHosts, 'sitemap.xml loc host');
    const rs = (summary.robots?.sitemaps ?? []).filter((x: string) => !x.includes(base));
    add(s, 'critical', 'robots.txt Sitemap/Host lines point to a non-production host', rs, `robots.txt: ${(summary.robots?.groups ?? []).flatMap((g: any) => g.rules).filter((r: string) => r.startsWith('host')).join(' ')} Sitemap: ${rs.join(' ')}`);
  }
  const xr = ok.filter((p) => /noindex/i.test(p.x_robots_tag));
  if (xr.length && s === 'live') add(s, 'critical', 'Production pages send X-Robots-Tag noindex', xr.map((p) => pathOf(p.url)), 'Response header');
}

csv('pages.csv', ['source', 'path', 'status', 'final_path', 'redirects', 'content_type', 'x_robots_tag', 'meta_robots', 'title', 'title_len', 'description', 'description_len', 'canonical', 'canonical_matches', 'h1_count', 'h1', 'h2_count', 'lang', 'og_title', 'og_image', 'og_locale', 'jsonld_types', 'jsonld_errors', 'breadcrumbs', 'images', 'images_no_alt', 'main_words', 'click_depth', 'inbound_pages', 'internal_links', 'external_links', 'in_sitemap', 'found_via', 'cache_control', 'error'], pageRows);
csv('internal-links.csv', ['source', 'from', 'to', 'occurrences', 'anchor_texts', 'region', 'target_status', 'target_redirects_to', 'note'], internalRows);
csv('external-links.csv', ['source', 'destination', 'occurrences', 'linking_pages', 'example_pages', 'rel', 'new_window', 'status', 'result_group', 'redirects_to', 'note'], externalRows);
csv('sitemap-diff.csv', ['source', 'path', 'sitemap_loc', 'in_sitemap', 'crawl_status', 'canonical', 'noindex', 'host_note', 'issues'], sitemapRows);
writeFileSync(join(OUT, 'findings.json'), JSON.stringify(findings, null, 2));
console.log(`sources ${SOURCES.join(', ')}: ${pageRows.length} page rows, ${internalRows.length} link pairs, ${externalRows.length} external, ${sitemapRows.length} sitemap rows, ${findings.length} findings`);
for (const f of findings) console.log(`[${f.source}] ${f.severity}: ${f.issue} — ${f.evidence}`);
