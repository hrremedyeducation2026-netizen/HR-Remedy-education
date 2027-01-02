/**
 * SEO regression check of a running site. Reads every page of the sitemap plus every address they link to (GET and HEAD
 * only, no cookies, no form is sent) and exits with 1 when an error is found. Warnings never fail the run.
 *
 *   npm run seo:validate -- --base http://localhost:3200
 *   npm run seo:validate -- --base https://www.hrremedy-india.com --json C:/private/live.json
 *   npm run seo:links | seo:metadata | seo:sitemap | seo:schema   (one group only)
 *
 * Groups (--only a,b): sitemap, metadata, links, schema, images, content.
 * seo:headings compares titles and H1s with the approved list and follows the old addresses; this script does not repeat that.
 */
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export type Level = 'error' | 'warn';
export interface Finding {
  level: Level;
  group: string;
  path: string;
  message: string;
}
export interface Page {
  path: string;
  status: number;
  redirectedTo: string;
  noindex: boolean;
  titles: string[];
  descriptions: string[];
  canonicals: string[];
  h1: string[];
  headings: string[];
  headingJumps: string[];
  ogImage: string;
  lang: string;
  jsonld: Record<string, unknown>[];
  jsonldErrors: number;
  text: string;
  links: string[];
  images: { src: string; alt: string | null }[];
  ids: Set<string>;
}

const decode = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
const plain = (html: string) => decode(html.replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const attr = (tag: string, name: string) => {
  const m = tag.match(new RegExp(`\\s${name}(?:\\s*=\\s*(?:"([^"]*)"|'([^']*)'))?(?=[\\s/>])`, 'i'));
  return m ? decode(m[1] ?? m[2] ?? '') : null;
};
const tags = (html: string, name: string) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map((m) => m[0]);

export function parsePage(path: string, status: number, redirectedTo: string, html: string, xRobots = ''): Page {
  const noSvg = html.replace(/<svg\b[\s\S]*?<\/svg>/gi, '');
  const metas = tags(noSvg, 'meta');
  const meta = (k: string) => metas.filter((t) => (attr(t, 'name') ?? attr(t, 'property'))?.toLowerCase() === k).map((t) => attr(t, 'content') ?? '');
  const main = noSvg.match(/<main\b[\s\S]*<\/main>/i)?.[0] ?? noSvg;
  const headings = [...main.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map((m) => ({ level: Number(m[1]), text: plain(m[2]) }));
  const jsonld: Page['jsonld'] = [];
  let jsonldErrors = 0;
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const d = JSON.parse(m[1]);
      jsonld.push(...[d['@graph'] ?? d].flat());
    } catch {
      jsonldErrors++;
    }
  }
  return {
    path,
    status,
    redirectedTo,
    noindex: /noindex/i.test([...meta('robots'), xRobots].join(' ')),
    titles: [...noSvg.matchAll(/<title[^>]*>([\s\S]*?)<\/title>/gi)].map((m) => plain(m[1])),
    descriptions: meta('description'),
    canonicals: tags(noSvg, 'link').filter((t) => attr(t, 'rel') === 'canonical').map((t) => attr(t, 'href') ?? ''),
    h1: [...noSvg.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => plain(m[1])),
    headings: headings.map((h) => `h${h.level} ${h.text}`),
    headingJumps: headings.flatMap((h, i) => (i && h.level > headings[i - 1].level + 1 ? [`h${headings[i - 1].level} to h${h.level} at "${h.text.slice(0, 50)}"`] : [])),
    ogImage: meta('og:image')[0] ?? '',
    lang: attr(tags(html, 'html')[0] ?? '', 'lang') ?? '',
    jsonld,
    jsonldErrors,
    text: plain(main.replace(/<(form|nav)\b[\s\S]*?<\/\1>/gi, ' ')),
    links: [...new Set(tags(noSvg, 'a').map((t) => attr(t, 'href')).filter((h): h is string => !!h))],
    images: tags(noSvg, 'img').map((t) => ({ src: attr(t, 'src') ?? '', alt: attr(t, 'alt') })),
    ids: new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => decode(m[1]))),
  };
}

/** Words that belong to editors, not to visitors. */
const STAFF_NOTES = /lorem ipsum|\bTODO\b|\bTBC\b|\bTBD\b|to be confirmed|placeholder text|as published on the official|confirm with management|\bundefined\b|\[object Object\]|\bNaN\b/i;
const ISO_DURATION = /^P(?!$)(\d+Y)?(\d+M)?(\d+W)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+S)?)?$/;
const REQUIRED: Record<string, string[]> = {
  Course: ['name', 'description', 'provider'],
  Article: ['headline', 'datePublished', 'author', 'image'],
  FAQPage: ['mainEntity'],
  BreadcrumbList: ['itemListElement'],
  ItemList: ['itemListElement'],
  EducationalOrganization: ['name', 'url', 'address'],
  Organization: ['name', 'url'],
  WebSite: ['name', 'url'],
  VideoObject: ['name', 'thumbnailUrl', 'uploadDate'],
};

/** Every object inside a structured-data block, with the key it was found under. */
function* nodes(v: unknown, key = ''): Generator<[string, Record<string, unknown>]> {
  if (Array.isArray(v)) for (const x of v) yield* nodes(x, key);
  else if (v && typeof v === 'object') {
    yield [key, v as Record<string, unknown>];
    for (const [k, x] of Object.entries(v)) yield* nodes(x, k);
  }
}

const squash = (s: string) => s.replace(/\s+/g, '').toLowerCase();

/** Checks that need one page only. `origin` is the public origin that canonicals must use. */
export function checkPage(p: Page, origin: string): Finding[] {
  const out: Finding[] = [];
  const add = (level: Level, group: string, message: string) => out.push({ level, group, path: p.path, message });
  if (p.status !== 200) add('error', 'sitemap', `answers ${p.status}`);
  if (p.redirectedTo) add('error', 'sitemap', `redirects to ${p.redirectedTo}`);
  if (p.status !== 200 || p.redirectedTo) return out;
  if (p.noindex) add('error', 'sitemap', 'is in the sitemap but noindex');

  if (p.titles.length !== 1 || !p.titles[0]) add('error', 'metadata', `${p.titles.length} title elements`);
  if (p.h1.length !== 1 || !p.h1[0]) add('error', 'metadata', `${p.h1.length} H1 headings`);
  if (p.descriptions.length !== 1 || !p.descriptions[0]) add('error', 'metadata', `${p.descriptions.length} descriptions`);
  else if (p.descriptions[0].length > 160 || p.descriptions[0].length < 70) add('warn', 'metadata', `description has ${p.descriptions[0].length} characters`);
  const own = `${origin}${p.path === '/' ? '' : p.path}`;
  if (p.canonicals.length !== 1 || p.canonicals[0].replace(/\/$/, '') !== own) add('error', 'metadata', `canonical is ${p.canonicals.join(', ') || 'missing'}`);
  if (!p.lang) add('error', 'metadata', 'html has no lang');
  if (!p.ogImage) add('warn', 'metadata', 'no og:image');
  for (const j of p.headingJumps) add('warn', 'metadata', `heading level skipped: ${j}`);

  if (p.jsonldErrors) add('error', 'schema', `${p.jsonldErrors} unreadable blocks`);
  const visible = squash(p.text);
  for (const block of p.jsonld)
    for (const [key, n] of nodes(block)) {
      const types = [n['@type']].flat().filter(Boolean) as string[];
      // A nested object that only points to another one ({ "@id": ... }) has no fields of its own.
      if (!key) for (const t of types) for (const f of REQUIRED[t] ?? []) if (n[f] === undefined || n[f] === null || n[f] === '') add('error', 'schema', `${t} has no ${f}`);
      for (const f of ['aggregateRating', 'review']) if (n[f]) add('error', 'schema', `${f} is published; no rating of this site is verified`);
      if (typeof n.courseWorkload === 'string' && !ISO_DURATION.test(n.courseWorkload)) add('error', 'schema', `courseWorkload "${n.courseWorkload}" is not an ISO 8601 duration`);
      if (types.includes('Question')) {
        const a = (n.acceptedAnswer as { text?: string } | undefined)?.text ?? '';
        if (!visible.includes(squash(String(n.name))) || !a || !visible.includes(squash(a.slice(0, 60)))) add('error', 'schema', `FAQ is not visible on the page: "${String(n.name).slice(0, 60)}"`);
      }
    }

  for (const i of p.images) if (i.alt === null) add('error', 'images', `no alt: ${i.src.slice(0, 90)}`);
  const note = p.text.match(STAFF_NOTES);
  if (note) add('error', 'content', `staff wording "${note[0]}"`);
  const words = p.text.split(' ').length;
  if (words < 200) add('warn', 'content', `only ${words} words`);
  return out;
}

/** Checks that compare pages with each other. */
export function checkSite(pages: Page[]): Finding[] {
  const out: Finding[] = [];
  for (const [what, get] of [['title', (p: Page) => p.titles[0]], ['description', (p: Page) => p.descriptions[0]], ['H1', (p: Page) => p.h1[0]]] as const) {
    const by = Map.groupBy(pages.filter((p) => get(p)), (p) => get(p).toLowerCase());
    for (const [v, ps] of by) if (ps.length > 1) out.push({ level: 'error', group: 'metadata', path: ps[0].path, message: `same ${what} as ${ps.slice(1).map((p) => p.path).join(', ')}: "${v.slice(0, 70)}"` });
  }
  // Runs of eight words that two pages share. A page that is mostly another page's text is a duplicate.
  // One index from run to pages, so that only pairs that share something are counted.
  const size: number[] = [];
  const where = new Map<string, number[]>();
  for (const [i, p] of pages.entries()) {
    const w = p.text.toLowerCase().match(/[\p{L}\p{N}’'-]+/gu) ?? [];
    const runs = new Set(w.slice(7).map((_, k) => w.slice(k, k + 8).join(' ')));
    size.push(runs.size);
    for (const r of runs) (where.get(r) ?? where.set(r, []).get(r)!).push(i);
  }
  const shared = new Map<number, number>();
  for (const on of where.values()) for (let a = 0; a < on.length; a++) for (let b = a + 1; b < on.length; b++) shared.set(on[a] * pages.length + on[b], (shared.get(on[a] * pages.length + on[b]) ?? 0) + 1);
  for (const [k, n] of shared) {
    const [a, b] = [Math.floor(k / pages.length), k % pages.length];
    const part = n / Math.min(size[a], size[b]);
    if (Math.min(size[a], size[b]) >= 100 && part > 0.6) out.push({ level: 'warn', group: 'content', path: pages[a].path, message: `${Math.round(part * 100)}% of the shorter text is also on ${pages[b].path}` });
  }
  return out;
}

async function main() {
  const arg = (k: string) => (process.argv.includes(`--${k}`) ? process.argv[process.argv.indexOf(`--${k}`) + 1] : undefined);
  const base = (arg('base') ?? 'http://localhost:3200').replace(/\/$/, '');
  const only = arg('only')?.split(',');
  const limit = 10;
  const headers = { 'user-agent': 'HRRI-seo-validate/1.0 (read-only; owner-run)' };
  const pool = async <T, R>(items: T[], fn: (x: T) => Promise<R>) => {
    const res: R[] = [];
    let i = 0;
    await Promise.all(Array.from({ length: limit }, async () => { while (i < items.length) { const k = i++; res[k] = await fn(items[k]); } }));
    return res;
  };
  const hit = async (url: string, method = 'GET') => {
    for (let t = 0; ; t++) {
      try {
        const r = await fetch(url, { method, headers, redirect: 'manual', signal: AbortSignal.timeout(40_000) });
        if (r.status < 500 || t === 2) return { status: r.status, location: r.headers.get('location') ?? '', robots: r.headers.get('x-robots-tag') ?? '', body: method === 'GET' ? await r.text() : '' };
      } catch (e) {
        if (t === 2) return { status: 0, location: (e as Error).message, robots: '', body: '' };
      }
      await new Promise((r) => setTimeout(r, 1000 * (t + 1)));
    }
  };

  const found: Finding[] = [];
  const add = (level: Level, group: string, path: string, message: string) => found.push({ level, group, path, message });
  const robots = await hit(`${base}/robots.txt`);
  const mapUrl = robots.body.match(/^sitemap:\s*(\S+)/im)?.[1];
  if (robots.status !== 200 || !mapUrl) add('error', 'sitemap', '/robots.txt', 'is missing or names no sitemap');
  if (/^disallow:\s*\/\s*$/im.test(robots.body)) add('error', 'sitemap', '/robots.txt', 'blocks the whole site');
  const origin = mapUrl ? new URL(mapUrl).origin : base;
  const map = await hit(`${base}/sitemap.xml`);
  const entries = [...map.body.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({ loc: decode(m[1].match(/<loc>(.*?)<\/loc>/)?.[1] ?? ''), lastmod: m[1].match(/<lastmod>(.*?)<\/lastmod>/)?.[1] ?? '' }));
  if (!entries.length) add('error', 'sitemap', '/sitemap.xml', `answers ${map.status} without addresses`);
  const paths = entries.map((e) => (e.loc.startsWith(origin) ? e.loc.slice(origin.length) || '/' : (add('error', 'sitemap', e.loc, `is not on ${origin}`), '')));
  for (const [i, p] of paths.entries()) {
    if (paths.indexOf(p) !== i) add('error', 'sitemap', p, 'is listed twice');
    if (/[A-Z?#_]|.\/$|\/(admin|api)\b/.test(p)) add('error', 'sitemap', p, 'is not a clean public address');
    if (!(Date.parse(entries[i].lastmod) <= Date.now() + 864e5)) add('error', 'sitemap', p, `lastmod is "${entries[i].lastmod}"`);
  }

  const read = async (path: string) => {
    const r = await hit(base + path);
    return parsePage(path, r.status, r.status >= 300 && r.status < 400 ? r.location : '', r.body, r.robots);
  };
  const pages = await pool([...new Set(paths.filter(Boolean))], read);
  for (const p of pages) found.push(...checkPage(p, origin));
  found.push(...checkSite(pages.filter((p) => p.status === 200)));

  // Links: every internal target once, and every #fragment on the pages we have read.
  const known = new Map(pages.map((p) => [p.path, p]));
  const from = new Map<string, string[]>();
  for (const p of pages)
    for (const h of p.links) {
      if (/^(mailto|tel|javascript|sms|whatsapp):/i.test(h)) continue;
      const u = new URL(h, origin + p.path);
      if (u.origin !== origin && u.origin !== base) continue;
      const target = u.pathname + u.search;
      from.set(target, [...(from.get(target) ?? []), p.path]);
      const t = known.get(u.pathname);
      if (u.hash.length > 1 && t && !t.ids.has(decodeURIComponent(u.hash.slice(1)))) add('error', 'links', p.path, `no target for ${u.pathname}${u.hash}`);
    }
  await pool([...from.keys()].filter((t) => !known.has(t)), async (t) => {
    const r = await hit(base + t);
    if (r.status !== 200) add('error', 'links', from.get(t)![0], `links to ${t}, which answers ${r.status} ${r.location} (${from.get(t)!.length} pages)`);
  });
  for (const p of pages) if (p.path !== '/' && !(from.get(p.path) ?? []).some((f) => f !== p.path)) add('error', 'links', p.path, 'no other page links here');
  const images = new Map(pages.flatMap((p) => p.images.filter((i) => i.src && !i.src.startsWith('data:')).map((i) => [i.src, p.path] as const)));
  if (!only || only.includes('images'))
    await pool([...images], async ([src, p]) => {
      const u = new URL(src, origin + p);
      if (u.origin !== origin) return;
      const r = await hit(base + u.pathname + u.search, 'HEAD');
      if (r.status !== 200) add('error', 'images', p, `picture answers ${r.status}: ${src.slice(0, 90)}`);
    });
  const missing = await hit(`${base}/this-address-does-not-exist-seo-check`);
  if (missing.status !== 404) add('error', 'sitemap', '/this-address-does-not-exist-seo-check', `answers ${missing.status} instead of 404`);

  const shown = found.filter((f) => !only || only.includes(f.group)).sort((a, b) => a.level.localeCompare(b.level) || a.group.localeCompare(b.group) || a.path.localeCompare(b.path));
  for (const f of shown) console.log(`${f.level === 'error' ? 'ERROR' : 'warn '} ${f.group.padEnd(8)} ${f.path}  ${f.message}`);
  const errors = shown.filter((f) => f.level === 'error').length;
  console.log(`\n${base}: ${pages.length} pages, ${from.size} link targets, ${images.size} pictures. ${errors} errors, ${shown.length - errors} warnings.`);
  const json = arg('json');
  if (json) {
    const inbound = (p: string) => new Set((from.get(p) ?? []).filter((f) => f !== p)).size;
    writeFileSync(json, JSON.stringify({ base, checkedAt: new Date().toISOString(), findings: found, pages: pages.map(({ ids: _ids, jsonld, text, images: im, links, ...p }, i) => ({ ...p, lastmod: entries.find((e) => e.loc.slice(origin.length) === p.path || (p.path === '/' && e.loc.slice(origin.length) === ''))?.lastmod, words: text.split(' ').length, text, types: [...new Set(jsonld.flatMap((n) => n['@type'] as string))], images: im.length, noAlt: im.filter((x) => x.alt === null).length, links, outgoing: links.filter((l) => l.startsWith('/')).length, incoming: inbound(p.path), order: i })) }, null, 1));
  }
  process.exitCode = errors ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) void main();
