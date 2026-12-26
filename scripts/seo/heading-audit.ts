/**
 * Heading audit: every known address of the website, checked against docs/seo/approved-headings.csv.
 * Read-only: GET requests, no cookies, no form is submitted.
 *
 *   npm run seo:headings -- --env local --base http://localhost:3200
 *   npm run seo:headings -- --env production --base https://www.hrremedy-india.com
 *
 * Options: --phase before|after (name of the raw file, default after), --no-browser (skip the hydrated DOM),
 *          --report-only (never exit 1), --concurrency <n>, --tabs <n>.
 *
 * The addresses are the union of: route files, the content registry, published CMS rows, robots.txt and its sitemaps,
 * redirect rules, the build's prerender manifest, older URL lists in docs/ and SEO/, and every same-site link found on
 * the way (server HTML and hydrated DOM). The wording to expect is read from the approved list only.
 * HTML is parsed by the browser itself (DOMParser in Chrome), so there is no regular expression over markup.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { chromium, type Page } from '@playwright/test';
import { ARTICLES, CATEGORIES, COURSE_KEYWORDS, LANDING_PAGES, MOVED_PAGES, POLICIES, PROGRAMMES, STUDENT_TOOLS, publicPath } from '@hrri/content';
import { headProblems, parseCsv, reviewNotes, type Head, type PageClass } from './heading-rules';

const arg = (k: string, d = '') => (process.argv.includes(`--${k}`) ? (process.argv[process.argv.indexOf(`--${k}`) + 1] ?? d) : d);
const flag = (k: string) => process.argv.includes(`--${k}`);
const ENV = arg('env', 'local');
const PHASE = arg('phase', 'after');
const BASE = new URL(arg('base', 'http://localhost:3200')).origin;
const LIVE = 'https://www.hrremedy-india.com';
const isLocal = /localhost|127\.0\.0\.1/.test(BASE);
const CONCURRENCY = Number(arg('concurrency', isLocal ? '10' : '6'));
const TABS = Number(arg('tabs', isLocal ? '8' : '5'));
const OUT = 'docs/seo-audit/data';
const HEADERS = { 'user-agent': 'HRRI-site-audit/2.0 (read-only; owner-run)', accept: 'text/html,application/xhtml+xml' };
const MAX_PAGES = 3000;

// ── Inventory ────────────────────────────────────────────────────────────────
interface Entry { path: string; sources: Set<string>; template: string; contentId: string; hint?: PageClass }
const entries = new Map<string, Entry>();
const notes: string[] = [];
const sourceCounts: Record<string, number> = {};
const ASSET = /\.(?:png|jpe?g|webp|avif|svg|gif|ico|css|js|json|txt|xml|pdf|woff2?|mp4|webmanifest|html)$/i;

/** One key per address: no fragment, no tracking parameters, no trailing slash. Other query strings are kept as states. */
function keyOf(href: string, from = BASE): string | null {
  let u: URL;
  try {
    u = new URL(href, from);
  } catch {
    return null;
  }
  if (![BASE, LIVE].includes(u.origin)) return null;
  for (const k of [...u.searchParams.keys()]) if (/^(utm_|gclid|fbclid|gad_|msclkid|_rsc)/.test(k)) u.searchParams.delete(k);
  return (u.pathname.replace(/\/+$/, '') || '/') + (u.searchParams.size ? `?${u.searchParams}` : '');
}
function add(href: string, source: string, more: Partial<Pick<Entry, 'template' | 'contentId' | 'hint'>> = {}, from?: string) {
  const path = keyOf(href, from);
  if (!path || ASSET.test(path.split('?')[0]) || /^\/(api|_next|media|images|assets)\//.test(path)) return;
  const e = entries.get(path) ?? { path, sources: new Set<string>(), template: '', contentId: '' };
  if (!e.sources.has(source)) sourceCounts[source] = (sourceCounts[source] ?? 0) + 1;
  e.sources.add(source);
  e.template ||= more.template ?? '';
  e.contentId ||= more.contentId ?? '';
  e.hint ??= more.hint;
  entries.set(path, e);
}

const APP = 'apps/web/src/app';
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? files(join(dir, d.name)) : [join(dir, d.name)]));
const patterns = files(APP)
  .filter((f) => /[\\/]page\.tsx$/.test(f) || /^page\.tsx$/.test(relative(APP, f)))
  .map((f) => '/' + relative(APP, f).split(/[\\/]/).slice(0, -1).filter((s) => !/^\(.*\)$/.test(s)).join('/'))
  .sort();
const asRegex = (p: string) => new RegExp(`^${p.replace(/\/\[[^\]]+\]/g, '/[^/]+')}$`);
/** Static routes win over dynamic ones, as in the router. */
const templateOf = (path: string) => {
  const p = path.split('?')[0];
  return patterns.find((x) => x === p) ?? patterns.find((x) => x.includes('[') && asRegex(x).test(p)) ?? '';
};

function registrySources() {
  for (const p of patterns) if (!p.includes('[')) add(p, 'route-file', { hint: /^\/(admin|dashboard|counsellor|trainer)(\/|$)/.test(p) ? 'private' : undefined });
  const item = (path: string, id: string, status: string) => {
    add(publicPath(path), 'content-registry', { contentId: id, hint: status === 'published' ? undefined : 'draft' });
    if (publicPath(path) !== path) add(path, 'content-registry', { contentId: id, hint: 'alias' });
  };
  for (const c of CATEGORIES) item(`/training/${c.slug}`, `category:${c.slug}`, c.status);
  for (const p of PROGRAMMES) item(`/training/${p.categorySlug}/${p.slug}`, `programme:${p.categorySlug}/${p.slug}`, p.status);
  for (const p of LANDING_PAGES) item(p.path, `landing:${p.path}`, p.status);
  for (const a of ARTICLES) item(`/blog/${a.slug}`, `article:${a.slug}`, a.status);
  for (const p of POLICIES) item(`/${p.slug}`, `policy:${p.slug}`, 'published');
  for (const t of STUDENT_TOOLS) item(['compare', 'saved'].includes(t.slug) ? `/${t.slug}` : `/free-student-tools/${t.slug}`, `tool:${t.slug}`, 'published');
  for (const m of MOVED_PAGES) add(m.source, 'redirect-map', { hint: 'alias' });
  for (const k of Object.keys(COURSE_KEYWORDS)) add(publicPath(k), 'keyword-map');
  // Redirect rules and prerendered pages of the local build.
  const rules = 'apps/web/.next/routes-manifest.json';
  if (isLocal && existsSync(rules)) {
    for (const r of JSON.parse(readFileSync(rules, 'utf8')).redirects as { source: string; internal?: boolean }[]) if (!r.internal) add(r.source.replace(/:path\*/, 'any/old/page').replace(/:cat/, 'hr'), 'build-redirects', { hint: 'alias' });
    for (const p of Object.keys(JSON.parse(readFileSync('apps/web/.next/prerender-manifest.json', 'utf8')).routes)) if (!p.startsWith('/_')) add(p, 'build-prerender');
  } else if (isLocal) notes.push('No local build manifest found.');
  // Older lists of addresses kept in the repository.
  for (const f of ['SEO/HR-Remedy-India/master-url-inventory.csv', 'SEO/HR-Remedy-India/metadata-register.csv', 'docs/seo/EXACT-KEYWORD-URL-MAP.csv', 'docs/seo/HR-Remedy-Keyword-Master.csv', 'docs/seo/HR-KEYWORD-TRACKER.csv', 'docs/seo/approved-headings.csv']) {
    if (!existsSync(f)) continue;
    for (const row of parseCsv(readFileSync(f, 'utf8')))
      for (const [column, v] of Object.entries(row)) if (!/proposed/i.test(column) && (/^\/[a-z0-9/-]*$/.test(v) || v.startsWith(LIVE))) add(v, f.includes('approved') ? 'approved-list' : 'older-url-list');
  }
}

/** Published CMS rows through the public (publishable) key: the same rows the website itself may read. */
async function cmsSource() {
  if (existsSync('.env')) process.loadEnvFile('.env');
  const [url, key] = [process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY];
  if (!url || !key) return void notes.push('CMS not read: no public Supabase settings in this environment.');
  const read = async (query: string) => {
    const rows: any[] = [];
    for (let from = 0; ; from += 500) {
      const r = await fetch(`${url}/rest/v1/${query}`, { headers: { apikey: key, Authorization: `Bearer ${key}`, Range: `${from}-${from + 499}` }, signal: AbortSignal.timeout(20_000) });
      if (!r.ok) return void notes.push(`CMS query ${query.split('?')[0]} answered ${r.status}.`) ?? rows;
      const page = (await r.json()) as any[];
      rows.push(...page);
      if (page.length < 500) return rows;
    }
  };
  const rows = await read('content_entries?select=id,kind,slug,parent_id,published&status=eq.published&order=id');
  const slugs = new Map(rows.filter((r) => r.kind === 'category').map((r) => [r.id, r.slug]));
  for (const r of rows) {
    const path = r.kind === 'category' ? `/training/${r.slug}` : r.kind === 'programme' ? `/training/${slugs.get(r.parent_id)}/${r.slug}` : r.kind === 'article' ? `/blog/${r.slug}` : ['landing_page', 'page'].includes(r.kind) ? r.published?.path : null;
    if (path) add(publicPath(path), 'cms', { contentId: `cms:${r.kind}:${r.id}` });
    if (path && publicPath(path) !== path) add(path, 'cms', { contentId: `cms:${r.kind}:${r.id}`, hint: 'alias' });
  }
  notes.push(`CMS: ${rows.length} published rows read, ${rows.filter((r) => ['category', 'programme', 'article', 'landing_page', 'page'].includes(r.kind)).length} of them are pages.`);
  for (const r of await read('redirects?select=source_path,destination,status_code&active=eq.true&order=source_path')) add(r.source_path, 'cms-redirects', { hint: 'alias' });
}

async function sitemapSource(): Promise<Set<string>> {
  const found = new Set<string>();
  const robots = await (await fetch(`${BASE}/robots.txt`, { headers: HEADERS })).text();
  const queue = [...robots.matchAll(/^sitemap:\s*(\S+)/gim)].map((m) => m[1]);
  if (!queue.length) queue.push('/sitemap.xml'), notes.push('robots.txt declares no sitemap; /sitemap.xml was read directly.');
  for (const s of queue) {
    const u = new URL(s, BASE);
    const xml = await (await fetch(BASE + u.pathname, { headers: HEADERS })).text();
    for (const [, loc] of xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)) {
      if (/<sitemapindex/i.test(xml)) queue.push(loc);
      else {
        add(loc, 'sitemap');
        found.add(keyOf(loc) ?? loc);
        if (new URL(loc).origin !== LIVE) notes.push(`Sitemap address on another host: ${loc}`);
      }
    }
  }
  return found;
}

/** Routes without an instance that this audit can reach, and why. */
const NO_INSTANCE: Record<string, string> = {
  '/admin/enquiries/[id]': 'private: one enquiry; needs a staff login',
  '/admin/entries/[id]': 'private: one CMS entry; needs a staff login',
  '/admin/entries/[id]/delete': 'private: one CMS entry; needs a staff login',
  '/counsellor/leads/[id]': 'private: one enquiry; needs a counsellor login',
  '/dashboard/invoices/[id]': 'private: one invoice; needs a student login',
  '/dashboard/learning/[id]': 'private: one enrolment; needs a student login',
  '/trainer/batches/[id]': 'private: one batch; needs a trainer login',
  '/practical-training/[slug]': 'old address: next.config.ts redirects it before this route runs',
};

// ── Reading pages ────────────────────────────────────────────────────────────
interface Row {
  path: string; environment: string; sources: string[]; template: string; contentId: string; class: PageClass;
  status: number; hops: string[]; finalPath: string; error: string;
  expected: string; server: Head | null; browser: Head | null; xRobots: string;
  inSitemap: boolean; linkedFrom: number; result: 'pass' | 'fail' | 'blocked' | 'excluded'; problems: string[]; review: string[];
}
type Fetched = { status: number; hops: string[]; finalPath: string; body: string; xRobots: string; error: string };

async function read(path: string): Promise<Fetched> {
  const hops: string[] = [];
  let url = BASE + path;
  for (let i = 0; i < 8; i++) {
    let res: Response | null = null;
    let error = '';
    for (let tries = 0; tries < 3 && !res; tries++) {
      try {
        res = await fetch(url, { redirect: 'manual', headers: HEADERS, signal: AbortSignal.timeout(30_000) });
        if (res.status >= 500 && tries < 2) (error = `status ${res.status}`), (res = null);
      } catch (e) {
        error = (e as Error).message;
      }
      if (!res) await new Promise((r) => setTimeout(r, 700 * (tries + 1)));
    }
    if (!res) return { status: 0, hops, finalPath: keyOf(url) ?? url, body: '', xRobots: '', error };
    const to = res.headers.get('location');
    if (res.status >= 300 && res.status < 400 && to) {
      url = new URL(to, url).toString();
      hops.push(`${res.status} ${keyOf(url) ?? url}`);
      if (!keyOf(url)) return { status: res.status, hops, finalPath: url, body: '', xRobots: '', error: '' };
      url = BASE + keyOf(url)!;
      continue;
    }
    return { status: res.status, hops, finalPath: keyOf(url)!, body: await res.text(), xRobots: res.headers.get('x-robots-tag') ?? '', error: '' };
  }
  return { status: 0, hops, finalPath: '', body: '', xRobots: '', error: 'redirect loop' };
}

/** Runs in the browser, on a parsed server document (html given) or on the live page. */
function inspect(html: string | null): Head & { links: string[] } {
  const d = html === null ? document : new DOMParser().parseFromString(html, 'text/html');
  const text = (e: Element) => (e.textContent ?? '').replace(/[\s\u00a0]+/g, ' ').trim();
  const metas = (key: string) => [...d.querySelectorAll(`meta[property="${key}"],meta[name="${key}"]`)].map((m) => m.getAttribute('content') ?? '');
  const titles = [...d.querySelectorAll('title')].filter((t) => !t.closest('svg') && t.namespaceURI !== 'http://www.w3.org/2000/svg');
  const seen = (e: Element) => !e.closest('[hidden],[aria-hidden="true"],template') && (html !== null || (e as HTMLElement).checkVisibility({ visibilityProperty: true }));
  const h1 = [...d.querySelectorAll('h1')];
  const names: string[] = [];
  const walk = (n: any) => {
    if (Array.isArray(n)) return n.forEach(walk);
    if (!n || typeof n !== 'object') return;
    const types = ([] as string[]).concat(n['@type'] ?? []);
    if (types.some((t) => /WebPage$|^(AboutPage|ContactPage|CollectionPage|FAQPage)$/.test(t)) && n.name) names.push(n.name);
    if (types.some((t) => /Article$|^BlogPosting$/.test(t))) names.push(n.headline ?? '');
    if (n['@graph']) walk(n['@graph']);
  };
  for (const s of d.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      walk(JSON.parse(s.textContent ?? ''));
    } catch {
      names.push('(invalid JSON-LD)');
    }
  }
  return {
    titles: html === null ? (titles.length ? [document.title, ...titles.slice(1).map(text)] : []) : titles.map(text),
    h1s: h1.filter((h) => h.closest('main') && seen(h)).map(text),
    h1Total: h1.length,
    titleInHead: titles.length > 0 && titles.every((t) => t.closest('head') !== null),
    ogTitles: metas('og:title'),
    twitterTitles: metas('twitter:title'),
    canonicals: [...d.querySelectorAll('link[rel="canonical"]')].map((l) => l.getAttribute('href') ?? ''),
    robots: metas('robots').join(' | '),
    schemaNames: names,
    links: [...d.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')!),
  };
}

async function pool<T>(items: T[], n: number, work: (item: T, worker: number) => Promise<void>) {
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async (_, w) => { while (i < items.length) await work(items[i++], w); }));
}

// ── Checks ───────────────────────────────────────────────────────────────────
const APPROVED = 'docs/seo/approved-headings.csv';
const approved = new Map((existsSync(APPROVED) ? parseCsv(readFileSync(APPROVED, 'utf8')) : []).map((r) => [r.path, r]));

function evaluate(r: Row, f: Fetched) {
  const p = r.problems;
  const row = approved.get(r.path);
  if (f.error) return void ((r.result = 'blocked'), p.push(`not read: ${f.error}`));
  // The last hop of an old address may be a course that is not published here: that hop goes when it is.
  const unpublished = f.hops.length === 2 && approved.get(f.hops[0].split(' ')[1])?.unpublished_redirect === f.finalPath;
  if (unpublished) r.review.push('second hop: the course is not published in this environment');
  else if (f.hops.length > 1) p.push(`redirect chain of ${f.hops.length} hops`);
  if (f.hops.some((h) => /^30[27]/.test(h)) && r.class === 'alias' && !row?.temporary) r.review.push('temporary redirect');

  if (r.class === 'alias') {
    if (!f.hops.length) p.push(`old address answers ${f.status} instead of redirecting`);
    else if (f.status !== 200) p.push(`redirect ends on ${f.status}`);
  } else if (r.class === 'draft') {
    if (f.status === 200 && !f.hops.length) p.push('unpublished content is public');
  } else if (r.class === 'error') {
    if (f.status !== 404) p.push(`unknown address answers ${f.status}, not 404`);
    if (r.server && !/noindex/.test(r.server.robots)) p.push('error page can be indexed');
    // An error page is streamed: its heading is only certain once the browser has it.
    if (r.browser && (r.browser.titles.join() !== 'Page not found' || r.browser.h1s.join() !== 'Page not found')) p.push(`error page says "${r.browser.titles.join()}" / "${r.browser.h1s.join()}"`);
  } else if (r.class === 'private') {
    const hidden = /noindex/.test(`${f.xRobots} ${r.server?.robots}`);
    if (f.status === 200 && !hidden) p.push('private page can be indexed');
    if (r.browser && r.browser.titles.filter(Boolean).length !== 1) p.push(`${r.browser.titles.length} document titles`);
  } else {
    if (f.status !== 200 || f.hops.length) p.push(`expected a page, got ${f.hops[0] ?? f.status}`);
    else if (!r.expected) p.push('no approved heading for this address');
    else {
      if (r.server) p.push(...headProblems('server', r.server, r.expected));
      if (r.server && !r.server.titleInHead) p.push('server: title is not in <head>');
      if (r.browser) p.push(...headProblems('browser', r.browser, r.expected));
      r.review.push(...reviewNotes(r.expected));
      for (const [where, h] of [['server', r.server], ['browser', r.browser]] as const) {
        if (!h) continue;
        const own = LIVE + (r.path.split('?')[0] === '/' ? '' : r.path.split('?')[0]);
        if (h.canonicals.length !== 1) p.push(`${where}: ${h.canonicals.length} canonical links`);
        else if (h.canonicals[0].replace(/\/$/, '') !== own) p.push(`${where}: canonical is ${h.canonicals[0]}`);
        const noindex = /noindex/.test(`${h.robots} ${f.xRobots}`);
        if (r.class === 'indexable' && noindex) p.push(`${where}: page is noindex`);
        if (r.class === 'noindex' && !noindex) p.push(`${where}: page should be noindex`);
      }
      if (r.class === 'indexable' && !r.inSitemap) p.push('not in the sitemap');
      if (r.class === 'indexable' && !r.linkedFrom) p.push('orphan: no page links to it');
    }
  }
  if (r.class !== 'indexable' && r.inSitemap) p.push(`${r.class} address is in the sitemap`);
  r.result = p.length ? 'fail' : 'pass';
}

// ── Run ──────────────────────────────────────────────────────────────────────
async function main() {
  const started = Date.now();
  registrySources();
  await cmsSource();
  const inSitemap = await sitemapSource();
  for (const p of ['/this-page-does-not-exist', '/training/no-such-area', '/training/hr/no-such-course', '/blog/no-such-article']) add(p, 'negative-test', { hint: 'error' });

  const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? (process.env.CI ? undefined : 'chrome') });
  const parser = await browser.newPage();
  // tsx (esbuild) wraps named functions in __name(); the browser does not have it.
  const prepare = (p: Page) => p.addInitScript('globalThis.__name = (f) => f');
  await parser.evaluate('globalThis.__name = (f) => f');

  const fetched = new Map<string, Fetched>();
  const heads = new Map<string, { server?: Head; browser?: Head }>();
  const linkedFrom = new Map<string, Set<string>>();
  const collect = (path: string, links: string[], source: string) => {
    for (const href of links) {
      if (/^(mailto|tel|javascript|#)/i.test(href)) continue;
      const to = keyOf(href, BASE + path);
      if (!to || entries.size >= MAX_PAGES) continue;
      add(href, source, {}, BASE + path);
      if (to !== path) (linkedFrom.get(to) ?? linkedFrom.set(to, new Set()).get(to)!).add(path);
    }
  };

  const context = flag('no-browser') ? null : await browser.newContext({ reducedMotion: 'reduce', userAgent: undefined });
  await context?.addInitScript('globalThis.__name = (f) => f');
  await context?.route('**/*', (route) => (['image', 'media', 'font'].includes(route.request().resourceType()) || new URL(route.request().url()).origin !== BASE ? route.abort() : route.continue()));
  const tabs = context ? await Promise.all(Array.from({ length: TABS }, () => context.newPage())) : [];

  // Repeat until no page links to an address that has not been read.
  for (let round = 1; ; round++) {
    const todo = [...entries.keys()].filter((p) => !fetched.has(p));
    if (!todo.length) break;
    await pool(todo, CONCURRENCY, async (path) => {
      const f = await read(path);
      fetched.set(path, f);
      if (!f.body) return;
      const { links, ...head } = await parser.evaluate(inspect, f.body);
      heads.set(path, { server: head });
      if (f.status === 200) collect(f.finalPath, links, 'link-server');
      f.body = '';
    });
    // Query states share one rule per page (same title, H1 and canonical): every one is read from the server, two per page in the browser.
    const states = new Map<string, number>();
    const open = todo.filter((p) => {
      const f = fetched.get(p)!;
      if (f.hops.length || !(f.status === 200 || (f.status === 404 && entries.get(p)!.hint === 'error'))) return false;
      const [bare, query] = p.split('?');
      const n = (states.get(bare) ?? 0) + 1;
      if (query) states.set(bare, n);
      return !query || n <= 2;
    });
    if (context) {
      await pool(open, TABS, async (path, w) => {
        for (let tries = 0; tries < 3; tries++) {
          try {
            const tab = tabs[w];
            await tab.goto(BASE + path, { waitUntil: 'domcontentloaded', timeout: 45_000 });
            // React has taken over once a DOM node carries its internal key.
            await tab.waitForFunction(() => [...document.querySelectorAll('main, body > *')].some((e) => Object.keys(e).some((k) => k.startsWith('__react'))), undefined, { timeout: 10_000 }).catch(() => undefined);
            const { links, ...head } = await tab.evaluate(inspect, null);
            heads.get(path)!.browser = head;
            collect(path, links, 'link-browser');
            return;
          } catch (e) {
            if (tries === 2) notes.push(`Browser could not read ${path}: ${(e as Error).message.split('\n')[0]}`);
          }
        }
      });
    }
    console.log(`round ${round}: ${todo.length} addresses, ${open.length} pages, ${Math.round((Date.now() - started) / 1000)}s`);
  }
  await browser.close();

  const rows: Row[] = [...entries.values()].map((e) => {
    const f = fetched.get(e.path)!;
    const bare = e.path.split('?')[0];
    const ok = approved.get(bare);
    let cls: PageClass = e.hint ?? 'indexable';
    if (ok) cls = ok.class as PageClass;
    else if (!e.hint && f.hops.length) cls = 'alias';
    if (e.path.includes('?') && cls !== 'private') cls = 'query-state';
    // An approved page that this environment does not publish must redirect to the address named in the list.
    const r: Row = {
      path: e.path, environment: ENV, sources: [...e.sources].sort(), template: templateOf(e.path) || (f.hops.length ? '(redirect rule)' : '(none)'), contentId: e.contentId, class: cls,
      status: f.status, hops: f.hops, finalPath: f.finalPath, error: f.error, expected: ok?.heading ?? '',
      server: heads.get(e.path)?.server ?? null, browser: heads.get(e.path)?.browser ?? null, xRobots: f.xRobots,
      inSitemap: inSitemap.has(e.path), linkedFrom: linkedFrom.get(e.path)?.size ?? 0, result: 'pass', problems: [], review: [],
    };
    if (ok?.unpublished_redirect && f.hops.length === 1 && f.finalPath === ok.unpublished_redirect && f.status === 200) {
      r.review.push(`not published in this environment: redirects to ${f.finalPath}`);
      return r;
    }
    evaluate(r, f);
    if (context && f.status === 200 && !f.hops.length && !r.browser && cls !== 'query-state') r.result = 'blocked', r.problems.push('browser DOM not read');
    return r;
  }).sort((a, b) => a.path.localeCompare(b.path));

  // Two canonical pages may not share one heading.
  const byHeading = new Map<string, Row[]>();
  for (const r of rows.filter((x) => x.class === 'indexable' && x.status === 200 && !x.hops.length && x.expected)) (byHeading.get(r.expected.toLowerCase()) ?? byHeading.set(r.expected.toLowerCase(), []).get(r.expected.toLowerCase())!).push(r);
  for (const same of byHeading.values()) if (same.length > 1) for (const r of same) (r.result = 'fail'), r.problems.push(`same heading as ${same.filter((x) => x !== r).map((x) => x.path).join(', ')}`);
  for (const [path, row] of approved) if (!entries.has(path)) notes.push(`Approved page never found: ${path} (${row.heading})`);
  for (const p of patterns.filter((x) => x.includes('['))) if (!rows.some((r) => r.template === p)) notes.push(`Route ${p}: ${NO_INSTANCE[p] ?? 'NO INSTANCE FOUND'}`);
  // Internal links should not need a redirect.
  for (const r of rows) if (r.linkedFrom && (r.hops.length || r.status === 404) && r.class !== 'private') (r.result = 'fail'), r.problems.push(`${r.linkedFrom} pages link to this ${r.hops.length ? 'redirect' : 'missing page'}, for example ${[...linkedFrom.get(r.path)!][0]}`);

  const count = (f: (r: Row) => string) => rows.reduce<Record<string, number>>((n, r) => ((n[f(r)] = (n[f(r)] ?? 0) + 1), n), {});
  const summary = { environment: ENV, phase: PHASE, base: BASE, date: new Date().toISOString(), seconds: Math.round((Date.now() - started) / 1000), browser: !!context, addresses: rows.length, results: count((r) => r.result), classes: count((r) => r.class), templates: count((r) => r.template), sources: sourceCounts, notes };
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, `headings-${ENV}-${PHASE}.json`), JSON.stringify({ summary, rows }, null, 1));
  console.log(JSON.stringify(summary, null, 1));
  const failed = rows.filter((r) => r.result === 'fail' || r.result === 'blocked');
  for (const r of failed.slice(0, Number(arg('show', '60')))) console.log(`${r.result.toUpperCase()} ${r.path} [${r.class}] ${r.problems.join('; ')}`);
  if (failed.length && !flag('report-only')) process.exitCode = 1;
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
