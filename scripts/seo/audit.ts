/**
 * Read-only SEO and launch-readiness crawler. GET/HEAD only, one request at a time, fixed delay,
 * bounded redirects and page count. It never submits forms, never sends cookies or credentials,
 * and never writes anywhere except the local docs/seo-audit folder.
 *
 *   npx tsx scripts/seo/audit.ts --source local-build --base http://localhost:3200
 *   npx tsx scripts/seo/audit.ts --source baseline-build --base http://localhost:3300
 *   npx tsx scripts/seo/audit.ts --source live --base https://www.hrremedy-india.com --delay 1500 --max 150
 *
 * Options: --max <pages> (default 400), --delay <ms> (default 250 local, >= 1000 for non-local),
 *          --external (also check external links, low concurrency), --out <dir> (default docs/seo-audit/data).
 * Output: <out>/<source>/{pages,internal-links,external-links,sitemap,robots}.json and CSVs merged by
 *         scripts/seo/report.ts into docs/seo-audit/*.csv.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { isIP } from 'node:net';
import { ARTICLES, CATEGORIES, LANDING_PAGES, POLICIES, PROGRAMMES, STUDENT_TOOLS, programmePath, publicPath } from '@hrri/content';
import { OTHER_ROUTES, TEMPLATES } from '../../apps/web/src/lib/cms/visual/templates';

const arg = (k: string, d?: string) => {
  const i = process.argv.indexOf(`--${k}`);
  return i > -1 ? process.argv[i + 1] : d;
};
const SOURCE = arg('source', 'local-build')!;
const BASE = new URL(arg('base', 'http://localhost:3200')!);
const isLocal = ['localhost', '127.0.0.1'].includes(BASE.hostname);
const MAX = Math.min(Number(arg('max', '400')), 2000);
const DELAY = Math.max(Number(arg('delay', isLocal ? '250' : '1500')), isLocal ? 0 : 1000);
const OUT = join(arg('out', 'docs/seo-audit/data')!, SOURCE);
const UA = 'HRRI-site-audit/1.0 (read-only; owner-run)';
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Hop = { url: string; status: number; location?: string };
async function get(url: string, method: 'GET' | 'HEAD' = 'GET', maxHops = 5, timeout = 15000): Promise<{ hops: Hop[]; res: Response | null; body: string; error?: string }> {
  const hops: Hop[] = [];
  let cur = url;
  for (let i = 0; i <= maxHops; i++) {
    try {
      const res = await fetch(cur, { method, redirect: 'manual', headers: { 'user-agent': UA, accept: method === 'GET' ? 'text/html,application/xml;q=0.9,*/*;q=0.8' : '*/*' }, signal: AbortSignal.timeout(timeout) });
      const loc = res.headers.get('location') ?? undefined;
      hops.push({ url: cur, status: res.status, location: loc });
      if (res.status >= 300 && res.status < 400 && loc) {
        cur = new URL(loc, cur).toString();
        continue;
      }
      const body = method === 'GET' && /text|xml|json/.test(res.headers.get('content-type') ?? '') ? await res.text() : '';
      return { hops, res, body };
    } catch (e) {
      return { hops, res: null, body: '', error: (e as Error).name === 'TimeoutError' ? 'timeout' : (e as Error).message.slice(0, 120) };
    }
  }
  return { hops, res: null, body: '', error: 'too many redirects' };
}

// ── Tiny HTML helpers (regex-based; adequate for server HTML of this site) ─────────────
const decode = (s: string) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, ' ');
const strip = (s: string) => decode(s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const attr = (tag: string, name: string) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return m ? decode(m[2] ?? m[3] ?? m[4] ?? '') : null;
};
const metas = (html: string) => [...html.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]);
const meta = (html: string, key: string) => {
  const t = metas(html).find((m) => (attr(m, 'name') ?? attr(m, 'property'))?.toLowerCase() === key);
  return t ? attr(t, 'content') : null;
};

interface PageRow {
  url: string;
  depth: number;
  status: number | null;
  final_url: string;
  redirects: string;
  content_type: string;
  x_robots_tag: string;
  meta_robots: string;
  title: string;
  title_len: number;
  description: string;
  description_len: number;
  canonical: string;
  canonical_matches: boolean | null;
  h1_count: number;
  h1: string;
  h2_count: number;
  lang: string;
  og_title: string;
  og_image: string;
  og_locale: string;
  jsonld_types: string;
  jsonld_errors: number;
  breadcrumbs: boolean;
  images: number;
  images_no_alt: number;
  words: number;
  internal_links: number;
  external_links: number;
  in_sitemap: boolean;
  found_via: string;
  cache_control: string;
  error: string;
}
interface LinkRow {
  source: string;
  href: string;
  target: string;
  text: string;
  rel: string;
  new_window: boolean;
  region: string;
}

const pages = new Map<string, PageRow>();
const internal: LinkRow[] = [];
const external: LinkRow[] = [];
const norm = (u: URL) => {
  const x = new URL(u.toString());
  x.hash = '';
  return x.toString();
};

function parseLinks(html: string, pageUrl: string) {
  const out: (LinkRow & { internal: boolean })[] = [];
  // Rough region tagging for header/footer/main.
  const regions: [string, number, number][] = [];
  for (const tag of ['header', 'nav', 'footer', 'main']) {
    for (const m of html.matchAll(new RegExp(`<${tag}\\b[\\s\\S]*?</${tag}>`, 'gi'))) regions.push([tag, m.index!, m.index! + m[0].length]);
  }
  for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const tag = `<a ${m[1]}>`;
    const href = attr(tag, 'href');
    if (href === null) continue;
    const region = regions.filter(([, s, e]) => m.index! >= s && m.index! < e).map(([t]) => t).pop() ?? 'body';
    const text = (strip(m[2]) || attr(tag, 'aria-label') || '').slice(0, 120);
    let target = '';
    let isInternal = false;
    if (/^(mailto|tel):/i.test(href)) target = href;
    else if (href.startsWith('#') || href === '') target = `${pageUrl}${href}`;
    else {
      try {
        const u = new URL(href, pageUrl);
        target = u.toString();
        isInternal = u.host === BASE.host;
      } catch {
        target = `invalid:${href}`;
      }
    }
    out.push({ source: pageUrl, href, target, text, rel: attr(tag, 'rel') ?? '', new_window: attr(tag, 'target') === '_blank', region, internal: isInternal });
  }
  return out;
}

function analyse(url: string, depth: number, via: string, r: Awaited<ReturnType<typeof get>>): PageRow {
  const html = r.body;
  const head = html.slice(0, html.search(/<\/head>/i) + 7 || 20000);
  const canonicalTag = [...head.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]).find((t) => attr(t, 'rel')?.toLowerCase() === 'canonical');
  const canonical = canonicalTag ? (attr(canonicalTag, 'href') ?? '') : '';
  const title = decode(head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '').trim();
  const desc = meta(head, 'description') ?? '';
  const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => strip(m[1]));
  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
  const types: string[] = [];
  let jsonErr = 0;
  for (const m of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const walk = (n: unknown) => {
        if (Array.isArray(n)) n.forEach(walk);
        else if (n && typeof n === 'object') {
          const o = n as Record<string, unknown>;
          if (o['@type']) types.push(...([] as string[]).concat(o['@type'] as string));
          if (o['@graph']) walk(o['@graph']);
        }
      };
      walk(JSON.parse(m[1]));
    } catch {
      jsonErr++;
    }
  }
  const main = html.match(/<main\b[\s\S]*?<\/main>/i)?.[0] ?? html;
  const links = html ? parseLinks(html, url) : [];
  for (const l of links) (l.internal ? internal : external).push(l);
  const final = r.hops.at(-1)?.url ?? url;
  let canonicalMatches: boolean | null = null;
  if (canonical) {
    try {
      const c = new URL(canonical, final);
      const f = new URL(final);
      canonicalMatches = c.pathname.replace(/\/$/, '') === f.pathname.replace(/\/$/, '') && c.search === '';
    } catch {
      canonicalMatches = false;
    }
  }
  return {
    url,
    depth,
    status: r.res?.status ?? null,
    final_url: final,
    redirects: r.hops.slice(0, -1).map((h) => `${h.status} ${h.url} -> ${h.location}`).join(' | '),
    content_type: r.res?.headers.get('content-type') ?? '',
    x_robots_tag: r.res?.headers.get('x-robots-tag') ?? '',
    meta_robots: meta(head, 'robots') ?? '',
    title,
    title_len: title.length,
    description: desc,
    description_len: desc.length,
    canonical,
    canonical_matches: canonicalMatches,
    h1_count: h1s.length,
    h1: h1s[0]?.slice(0, 140) ?? '',
    h2_count: (html.match(/<h2\b/gi) ?? []).length,
    lang: html.match(/<html\b[^>]*\slang=["']([^"']+)/i)?.[1] ?? '',
    og_title: meta(head, 'og:title') ?? '',
    og_image: meta(head, 'og:image') ?? '',
    og_locale: meta(head, 'og:locale') ?? '',
    jsonld_types: [...new Set(types)].sort().join(' '),
    jsonld_errors: jsonErr,
    breadcrumbs: /aria-label=["']breadcrumb/i.test(html) || types.includes('BreadcrumbList'),
    images: imgs.length,
    images_no_alt: imgs.filter((t) => attr(t, 'alt') === null).length,
    words: strip(main).split(' ').filter((w) => /\p{L}/u.test(w)).length,
    internal_links: links.filter((l) => l.internal).length,
    external_links: links.filter((l) => !l.internal && /^https?:/.test(l.target)).length,
    in_sitemap: false,
    found_via: via,
    cache_control: r.res?.headers.get('cache-control') ?? '',
    error: r.error ?? '',
  };
}

// ── robots.txt and sitemaps ──────────────────────────────────────────────────────────
async function robots() {
  const r = await get(new URL('/robots.txt', BASE).toString());
  const groups: { agents: string[]; rules: string[] }[] = [];
  const sitemaps: string[] = [];
  let cur: { agents: string[]; rules: string[] } | null = null;
  for (const raw of r.body.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim();
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const [k, v] = [m[1].toLowerCase(), m[2].trim()];
    if (k === 'user-agent') {
      if (!cur || cur.rules.length) groups.push((cur = { agents: [], rules: [] }));
      cur.agents.push(v);
    } else if (k === 'sitemap') sitemaps.push(v);
    else if (cur) cur.rules.push(`${k}: ${v}`);
  }
  return { status: r.res?.status ?? null, contentType: r.res?.headers.get('content-type') ?? '', hops: r.hops, groups, sitemaps, body: r.body.slice(0, 4000), error: r.error };
}
function disallowed(path: string, rb: Awaited<ReturnType<typeof robots>>) {
  const g = rb.groups.find((x) => x.agents.some((a) => /googlebot/i.test(a))) ?? rb.groups.find((x) => x.agents.includes('*'));
  if (!g) return false;
  let best = { len: -1, allow: true };
  for (const r of g.rules) {
    const [k, v] = r.split(': ');
    if (!v || (k !== 'allow' && k !== 'disallow')) continue;
    const re = new RegExp('^' + v.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\\$$/, '$'));
    if (re.test(path) && v.length > best.len) best = { len: v.length, allow: k === 'allow' };
  }
  return !best.allow;
}
async function sitemap(url: string, seen = new Set<string>()): Promise<{ map: string; status: number | null; urls: { loc: string; lastmod: string }[]; error?: string }[]> {
  if (seen.has(url) || seen.size > 50) return [];
  seen.add(url);
  await sleep(DELAY);
  const r = await get(url);
  const locs = [...r.body.matchAll(/<(url|sitemap)>([\s\S]*?)<\/\1>/g)].map((m) => ({ kind: m[1], loc: decode(m[2].match(/<loc>([\s\S]*?)<\/loc>/)?.[1].trim() ?? ''), lastmod: m[2].match(/<lastmod>([\s\S]*?)<\/lastmod>/)?.[1].trim() ?? '' }));
  const own = { map: url, status: r.res?.status ?? null, urls: locs.filter((l) => l.kind === 'url'), error: r.error };
  const kids = [];
  for (const c of locs.filter((l) => l.kind === 'sitemap')) kids.push(...(await sitemap(c.loc, seen)));
  return [own, ...kids];
}

// ── External link checks (opt-in) ────────────────────────────────────────────────────
const privateHost = (h: string) => h === 'localhost' || h.endsWith('.local') || h.endsWith('.internal') || (isIP(h) !== 0 && /^(10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1|fc|fd)/.test(h));
async function checkExternal(targets: string[]) {
  const out: Record<string, { status: number | null; final: string; group: string; note: string }> = {};
  for (const t of targets) {
    if (/^mailto:/i.test(t)) {
      out[t] = { status: null, final: '', group: /^mailto:[^@\s]+@[^@\s]+\.[a-z]{2,}(\?.*)?$/i.test(t) ? 'ok-offline' : 'invalid', note: 'mailto syntax checked offline' };
      continue;
    }
    if (/^tel:/i.test(t)) {
      out[t] = { status: null, final: '', group: /^tel:\+?[0-9 ()-]{7,20}$/.test(t) ? 'ok-offline' : 'invalid', note: 'tel syntax checked offline' };
      continue;
    }
    let u: URL;
    try {
      u = new URL(t);
    } catch {
      out[t] = { status: null, final: '', group: 'invalid', note: 'not a URL' };
      continue;
    }
    if (!/^https?:$/.test(u.protocol) || u.username || u.password || privateHost(u.hostname) || /[?&](sig|signature|token|x-amz-signature|expires)=/i.test(u.search) || /login|logout|signin|reset|unsubscribe/i.test(u.pathname)) {
      out[t] = { status: null, final: '', group: 'skipped', note: 'not checked: non-public, signed, auth or state-changing' };
      continue;
    }
    await sleep(Math.max(DELAY, 800));
    let r = await get(t, 'HEAD', 3, 8000);
    if (r.res && [403, 405, 501].includes(r.res.status)) r = await get(t, 'GET', 3, 8000);
    const s = r.res?.status ?? null;
    const final = r.hops.at(-1)?.url ?? t;
    let finalPrivate = false;
    try {
      finalPrivate = privateHost(new URL(final).hostname);
    } catch {
      /* ignore */
    }
    out[t] = {
      status: s,
      final,
      group: finalPrivate ? 'manual-review' : s === null || [401, 403, 429, 999].includes(s) || s >= 500 ? 'manual-review' : s >= 400 ? 'broken' : r.hops.length > 1 ? 'redirect' : 'ok',
      note: r.error ?? (r.hops.length > 1 ? `${r.hops.length - 1} redirect(s)` : ''),
    };
  }
  return out;
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const started = new Date().toISOString();
  const rb = await robots();
  const maps = await sitemap(new URL('/sitemap.xml', BASE).toString());
  for (const s of rb.sitemaps) if (!maps.some((m) => m.map === s)) maps.push(...(await sitemap(s)));
  const smUrls = new Map<string, string>();
  for (const m of maps) for (const u of m.urls) smUrls.set(u.loc, u.lastmod);

  // Seeds: home, sitemap URLs (mapped to the audited host so local builds can be compared), extra seeds.
  const toBase = (u: string) => {
    try {
      const x = new URL(u);
      return norm(new URL(x.pathname + x.search, BASE));
    } catch {
      return null;
    }
  };
  const queue: { url: string; depth: number; via: string }[] = [{ url: norm(new URL('/', BASE)), depth: 0, via: 'home' }];
  // --inventory: also seed every known public URL from the route manifest and content registry
  // (dynamic routes expanded to real slugs; private and legacy patterns excluded).
  const inventory = process.argv.includes('--inventory')
    ? [
        ...TEMPLATES.filter((t) => t.binding === 'layout').map((t) => t.route),
        ...OTHER_ROUTES.filter((r) => r.status === 'utility' && !r.route.includes('[')).map((r) => r.route),
        ...OTHER_ROUTES.filter((r) => r.status === 'legacy' && !r.route.includes('*')).map((r) => r.route),
        ...CATEGORIES.map((c) => publicPath(`/training/${c.slug}`)),
        ...PROGRAMMES.map(programmePath),
        ...ARTICLES.map((a) => `/blog/${a.slug}`),
        ...LANDING_PAGES.map((l) => (l as { path?: string; slug: string }).path ?? `/practical-training/${l.slug}`),
        ...STUDENT_TOOLS.map((s) => `/free-student-tools/${s.slug}`),
        ...POLICIES.map((p) => `/${p.slug}`),
        '/this-page-does-not-exist-audit-404',
      ]
    : [];
  const extra = [...(arg('seeds', '') ?? '').split(',').filter(Boolean), ...inventory];
  for (const s of extra) queue.push({ url: norm(new URL(s, BASE)), depth: 99, via: 'route-inventory' });
  for (const loc of smUrls.keys()) {
    const b = toBase(loc);
    if (b) queue.push({ url: b, depth: 99, via: 'sitemap' });
  }
  const visited = new Set<string>();
  while (queue.length && pages.size < MAX) {
    queue.sort((a, b) => a.depth - b.depth);
    const next = queue.shift()!;
    if (visited.has(next.url)) continue;
    visited.add(next.url);
    const path = new URL(next.url).pathname;
    if (/^\/(admin|api|_next)\b/.test(path)) continue; // private and framework paths: never crawled
    await sleep(DELAY);
    const r = await get(next.url);
    const before = internal.length;
    const row = analyse(next.url, next.depth, next.via, r);
    row.in_sitemap = [...smUrls.keys()].some((l) => toBase(l) === next.url);
    pages.set(next.url, row);
    if (/text\/html/.test(row.content_type)) {
      for (const l of internal.slice(before)) {
        const u = new URL(l.target);
        if (/^\/(admin|api|_next)\b/.test(u.pathname) || /\.(pdf|jpg|jpeg|png|webp|svg|zip|docx?|xlsx?)$/i.test(u.pathname)) continue;
        const t = norm(u);
        if (!visited.has(t)) queue.push({ url: t, depth: next.depth === 99 ? 99 : next.depth + 1, via: next.via === 'home' || next.depth < 99 ? 'link' : next.via });
      }
    }
    if (pages.size % 25 === 0) console.log(`${SOURCE}: ${pages.size} pages`);
  }
  // Click depth from home over the link graph (BFS), independent of crawl order.
  const graph = new Map<string, Set<string>>();
  for (const l of internal) {
    const s = norm(new URL(l.source));
    const t = norm(new URL(l.target));
    if (!graph.has(s)) graph.set(s, new Set());
    graph.get(s)!.add(t);
  }
  const depth = new Map<string, number>([[norm(new URL('/', BASE)), 0]]);
  const q = [norm(new URL('/', BASE))];
  while (q.length) {
    const s = q.shift()!;
    for (const t of graph.get(s) ?? []) if (!depth.has(t)) (depth.set(t, depth.get(s)! + 1), q.push(t));
  }
  const inbound = new Map<string, number>();
  for (const [s, ts] of graph) for (const t of ts) if (t !== s) inbound.set(t, (inbound.get(t) ?? 0) + 1);
  for (const p of pages.values()) p.depth = depth.get(p.url) ?? -1;

  let extStatus: Awaited<ReturnType<typeof checkExternal>> = {};
  if (process.argv.includes('--external')) {
    const uniq = [...new Set(external.map((e) => e.target).filter((t) => /^(https?|mailto|tel):/i.test(t)))].slice(0, 300);
    extStatus = await checkExternal(uniq);
  }
  const verification = await get(new URL('/googlede3553f73dfe7877.html', BASE).toString());

  const summary = {
    source: SOURCE,
    base: BASE.toString(),
    started,
    finished: new Date().toISOString(),
    pages: pages.size,
    maxPages: MAX,
    delayMs: DELAY,
    robots: { ...rb, disallowedSitemapUrls: [...smUrls.keys()].filter((u) => disallowed(new URL(u).pathname, rb)) },
    sitemaps: maps.map((m) => ({ map: m.map, status: m.status, count: m.urls.length, error: m.error })),
    sitemapUrls: [...smUrls].map(([loc, lastmod]) => ({ loc, lastmod })),
    verificationFile: { hops: verification.hops, status: verification.res?.status ?? null, contentType: verification.res?.headers.get('content-type') ?? '', body: verification.body.slice(0, 200) },
    inbound: Object.fromEntries(inbound),
  };
  writeFileSync(join(OUT, 'summary.json'), JSON.stringify(summary, null, 2));
  writeFileSync(join(OUT, 'pages.json'), JSON.stringify([...pages.values()], null, 2));
  writeFileSync(join(OUT, 'internal-links.json'), JSON.stringify(internal));
  writeFileSync(join(OUT, 'external-links.json'), JSON.stringify(external.map((e) => ({ ...e, check: extStatus[e.target] ?? null }))));
  console.log(`${SOURCE}: ${pages.size} pages, ${internal.length} internal link occurrences, ${external.length} external, ${smUrls.size} sitemap URLs -> ${OUT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
