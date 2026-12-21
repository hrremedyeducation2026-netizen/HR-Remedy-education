/**
 * Curriculum through the Supabase read path, local stack only, with snapshot rollback.
 *  A: programme published with its original (pre-brochure) outline.
 *  B: the same programme published with the imported brochure data.
 * Run: CMS_E2E_READ_SOURCE=supabase BASE_URL=http://localhost:3100 npx playwright test tests/e2e/cms/curriculum-db.spec.ts --project=desktop
 */
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { expect, test, type Page } from '@playwright/test';
import { BROCHURE_OVERLAYS } from '@hrri/content';
import { localEnv } from './local-staff';

test.skip(!localEnv() || !process.env.BASE_URL?.startsWith('http://localhost') || process.env.CMS_E2E_READ_SOURCE !== 'supabase', 'Local stack, local BASE_URL and CMS_READ_SOURCE=supabase only.');
test.describe.configure({ mode: 'serial', timeout: 300_000 });

const SLUGS = ['generalist', 'pg-diploma-hrm', 'digital-marketing-with-ai', 'data-analytics', 'entrepreneurship-training', 'medical-coding'];
const WIDTHS = [320, 375, 768, 1366, 1920];
const SNAP = join(tmpdir(), 'hrri-curriculum-db-snapshot.json');
type Row = { id: string; source_key: string; published: Record<string, any>; published_version: number };
const overlay = (slug: string) => BROCHURE_OVERLAYS.find((o) => o.slug === slug)!;
const url = (r: Row) => `/training/${r.source_key.replace("programme:", "")}`;

const SECRET = process.env.REVALIDATE_SECRET ?? '';
/** Same call the worker makes after a CMS change: drop the cached page so the next request reads Supabase. */
async function refresh() {
  expect(SECRET.length, 'start the local dev server with REVALIDATE_SECRET (16+ chars) and export it here').toBeGreaterThanOrEqual(16);
  const res = await fetch(`${process.env.BASE_URL}/api/revalidate`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-revalidate-secret': SECRET }, body: JSON.stringify({ paths: rows.map(url) }) });
  expect(res.status).toBe(200);
}

let db: ReturnType<typeof createClient>;
let rows: Row[] = [];

async function restore() {
  if (!existsSync(SNAP)) return;
  const snap: Row[] = JSON.parse(readFileSync(SNAP, 'utf8'));
  for (const r of snap) await db.from('content_entries').update({ published: r.published }).eq('id', r.id);
  unlinkSync(SNAP);
  rows = rows.length ? rows : snap;
}

test.beforeAll(async () => {
  const env = localEnv()!;
  db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
  await restore(); // a crashed earlier run is rolled back first
  const { data } = await db.from('content_entries').select('id,source_key,published,published_version').in('source_key', SLUGS.map((s) => `programme:${overlay(s).categorySlug}/${s}`));
  rows = data as Row[];
  expect(rows).toHaveLength(SLUGS.length);
  writeFileSync(SNAP, JSON.stringify(rows));
});
test.afterAll(async () => {
  await restore();
  await refresh();
});

async function expectRenders(page: Page, r: Row, expectModules: any[]) {
  await expect(async () => {
    await page.goto(url(r));
    expect(await page.locator('.curric details').count()).toBe(expectModules.length);
    // the same count can hide stale content: wait until the first title is the expected one
    expect((await page.locator('.curric summary .curric-title').first().innerText()).replace(/\s+/g, ' ').trim()).toBe(expectModules[0].title.replace(/\s+/g, ' ').trim());
  }).toPass({ timeout: 60_000 });
}

for (const scenario of ['A published with the original outline', 'B published with the imported brochure data'] as const) {
  test.describe(scenario, () => {
    test.beforeAll(async () => {
      await restore();
      writeFileSync(SNAP, JSON.stringify(rows));
      if (scenario.startsWith('B')) {
        // Known start: drafts back to the original published content, then a clean local import (earlier CMS tests may have edited them).
        for (const r of rows) await db.from('content_drafts').update({ data: r.published, version: 1, updated_by: null }).eq('entry_id', r.id);
        execSync('npx tsx scripts/cms/import-brochures.ts --target local --apply', { encoding: 'utf8' });
        for (const r of rows) {
          const { data: d } = await db.from('content_drafts').select('data').eq('entry_id', r.id).single();
          const { brochureSync: _m, ...pub } = (d as any).data;
          await db.from('content_entries').update({ published: pub }).eq('id', r.id);
        }
        await refresh();
      }
    });

    for (const slug of SLUGS) {
      test(`${slug}`, async ({ browser, request }) => {
        const r = rows.find((x) => x.source_key.endsWith(`/${slug}`))!;
        const b = scenario.startsWith('B');
        const mods: any[] = b ? overlay(slug).fields.modules : r.published.modules;
        const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
        const errors: string[] = [];
        page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
        await expectRenders(page, r, mods);

        if (b) {
          const n = (f: (m: any) => number) => mods.reduce((a, m) => a + f(m), 0);
          expect(await page.locator('.curric-hours').count(), 'hours').toBe(n((m) => (m.hours != null ? 1 : 0)));
          expect(await page.locator('.curric-objective').count(), 'objectives').toBe(n((m) => (m.objective ? 1 : 0)));
          expect(await page.locator('.curric-group').count(), 'sub-sections').toBe(n((m) => m.groups?.length ?? 0));
          expect(await page.locator('.curric-meta:has-text("Key topics:")').count(), 'key topics').toBe(n((m) => (m.keyTopics?.length ? 1 : 0)));
          expect(await page.locator('.curric-meta:has-text("Tools:")').count(), 'module tools').toBe(n((m) => (m.tools?.length ? 1 : 0)));
        } else {
          expect(await page.locator('.curric-group').count(), 'old outlines have no sub-sections').toBe(0);
        }
        // Technology tiles come from the programme registry in both scenarios.
        const want = { 'digital-marketing-with-ai': 25, generalist: 5, 'pg-diploma-hrm': 8, 'data-analytics': 9 }[slug as string];
        if (want) expect(await page.locator('.tl-tile').count(), 'technology tiles').toBe(want);
        await page.getByRole('button', { name: /expand all|collapse all/i }).first().click();
        expect(await page.locator('.curric details:not([open])').count()).toBe(0);
        await page.emulateMedia({ media: 'print' });
        for (const body of await page.locator('.curric-body').all()) expect(await body.isVisible()).toBe(true);
        await page.close();

        for (const width of WIDTHS) {
          for (const js of [false, true]) {
            const ctx = await browser.newContext({ javaScriptEnabled: js, viewport: { width, height: 900 } });
            const p = await ctx.newPage();
            await p.goto(url(r));
            expect(await p.locator('.curric details').count()).toBe(mods.length);
            const over = await p.evaluate(() => ({ c: document.querySelector('.curric')!.scrollWidth - document.querySelector('.curric')!.clientWidth, d: document.documentElement.scrollWidth - window.innerWidth }));
            expect(over.c, `${width}px curriculum overflow`).toBeLessThanOrEqual(0);
            expect(over.d, `${width}px page overflow`).toBeLessThanOrEqual(0);
            if (!js) expect(await p.locator('.curric details[open]').count()).toBeGreaterThan(0);
            await ctx.close();
          }
        }
        expect(errors.filter((e) => !/favicon|Failed to load resource/i.test(e)), 'console errors').toEqual([]);
        expect((await request.get(url(r))).status()).toBe(200);
      });
    }
  });
}
