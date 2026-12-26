/**
 * Where does a page title come from? For a few pages: stored CMS value, repository value, server HTML, browser DOM and
 * the DOM after an in-site click. Read-only.
 *   npx tsx scripts/seo/heading-trace.ts --base http://localhost:3200 [--out docs/seo/heading-audit/trace-local-after.json]
 */
import { existsSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { ARTICLES, LANDING_PAGES, PROGRAMMES, STUDENT_TOOLS, exactSeo, publicPath } from '@hrri/content';

const arg = (k: string, d = '') => (process.argv.includes(`--${k}`) ? (process.argv[process.argv.indexOf(`--${k}`) + 1] ?? d) : d);
const BASE = new URL(arg('base', 'http://localhost:3200')).origin;
const PAGES = [
  { path: '/hr-training-pune', from: '/hr-courses-in-pune', kind: 'landing_page', slug: 'training-hr-pune', repo: () => LANDING_PAGES.find((p) => p.path === '/hr-training-pune')!.seo.title },
  { path: publicPath('/training/hr/payroll'), from: '/training', kind: 'programme', slug: 'payroll', repo: () => exactSeo('/training/hr/payroll', PROGRAMMES.find((p) => p.slug === 'payroll')!.seo).title },
  { path: '/blog/what-does-an-hr-generalist-do', from: '/blog', kind: 'article', slug: 'what-does-an-hr-generalist-do', repo: () => exactSeo('/blog/what-does-an-hr-generalist-do', ARTICLES.find((a) => a.slug === 'what-does-an-hr-generalist-do')!.seo!).title },
  { path: '/', from: '/contact', kind: 'page', slug: 'home', repo: () => exactSeo('/', { title: '(set in code)', h1: '' }).title },
  { path: '/free-student-tools/career-roadmap', from: '/free-student-tools', kind: 'page', slug: 'free-student-tools-career-roadmap', repo: () => STUDENT_TOOLS.find((t) => t.slug === 'career-roadmap')!.title },
];

if (existsSync('.env')) process.loadEnvFile('.env');
const [url, key] = [process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY];
const stored = async (kind: string, slug: string) => {
  if (!url || !key) return '(CMS not read)';
  const r = await fetch(`${url}/rest/v1/content_entries?select=id,published&status=eq.published&kind=eq.${kind}&slug=eq.${slug}`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
  const [row] = (await r.json()) as { id: string; published: any }[];
  return row ? { id: row.id, title: row.published?.seo?.title ?? null, h1: row.published?.seo?.h1 ?? null, layoutTitle: row.published?.layout?.blocks?.find((b: any) => b.id === 'seo')?.fields?.title ?? null } : '(no row)';
};

async function main() {
  const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? (process.env.CI ? undefined : 'chrome') });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  const out = [];
  for (const p of PAGES) {
    const page = await context.newPage();
    const html = await (await fetch(BASE + p.path)).text();
    const server = await page.evaluate((h) => { const d = new DOMParser().parseFromString(h, 'text/html'); return { title: d.title, h1: (d.querySelector('main h1')?.textContent ?? '').replace(/\s+/g, ' ').trim() }; }, html);
    const dom = async () => ({ title: await page.title(), h1: (await page.locator('main h1').first().innerText()).replace(/\s+/g, ' ').trim() });
    await page.goto(BASE + p.path, { waitUntil: 'load' });
    await page.waitForTimeout(600);
    const browserDom = await dom();
    await page.goto(BASE + p.from, { waitUntil: 'load' });
    await page.evaluate(() => ((window as any).sameDocument = true));
    await page.waitForTimeout(1200);
    const link = page.locator(`a[href="${p.path}"]`).locator('visible=true').first();
    await link.click();
    await page.waitForURL((u) => u.pathname === p.path);
    await page.waitForTimeout(1500);
    out.push({ path: p.path, storedInCms: await stored(p.kind, p.slug), afterTemplate: p.repo(), serverHtml: server, browserDom, afterClickFrom: p.from, clientNavigation: await page.evaluate(() => !!(window as any).sameDocument), afterClick: await dom() });
    await page.close();
  }
  await browser.close();
  const json = JSON.stringify({ base: BASE, date: new Date().toISOString(), pages: out }, null, 1);
  if (arg('out')) writeFileSync(arg('out'), json + '\n');
  console.log(json);
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
