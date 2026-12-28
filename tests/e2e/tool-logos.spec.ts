import { expect, test, type Page } from '@playwright/test';
import { FAMILY_IDS } from '../../apps/web/src/lib/proto/family-copy';
import { PROGRAMME_TOOLS, SOFTWARE } from '../../apps/web/src/lib/proto/software';
import { gridTools } from '../../apps/web/src/lib/proto/technology';
import { TOOL_LOGOS } from '../../apps/web/src/lib/proto/tool-logos';

/** The Tools & Technologies sections: every training area and programme, every tool, on static and on live CMS content. */

const REMOVED = /Named on (HR Remedy India |our )?programme pages|Common industry tools|Tools mentioned on programme pages|As named on the .{0,40}programme pages/i;

/** Console errors and failed logo requests while the page is used. */
function watch(page: Page) {
  const bad: string[] = [];
  page.on('console', (m) => m.type() === 'error' && !/favicon|vitals|insights|analytics/i.test(m.text()) && bad.push(m.text()));
  page.on('pageerror', (e) => bad.push(String(e)));
  page.on('response', (r) => r.url().includes('/images/tools/') && r.status() >= 400 && bad.push(`${r.status()} ${r.url()}`));
  page.on('requestfailed', (r) => r.url().includes('/images/tools/') && !/ABORTED/.test(r.failure()?.errorText ?? '') && bad.push(`failed ${r.url()}`));
  return bad;
}

/** Shows all tools of the grid and reads each card once its image has loaded. */
async function readGrid(page: Page) {
  const grid = page.locator('.tl');
  await grid.scrollIntoViewIfNeeded();
  const more = grid.getByRole('button', { name: /^Show all/ });
  if (await more.count()) await more.click();
  return grid.evaluate(async (el) => {
    const imgs = [...el.querySelectorAll<HTMLImageElement>('.tl-grid img')];
    await Promise.all(imgs.map((i) => ((i.loading = 'eager'), i.decode().catch(() => undefined))));
    return [...el.querySelectorAll('.tl-tile')].map((t) => {
      const i = t.querySelector('img');
      const r = i?.getBoundingClientRect();
      const n = t.querySelector('.tl-name')!;
      return {
        name: n.textContent!.trim(),
        src: i?.getAttribute('src') ?? null,
        ok: !!i && i.complete && i.naturalWidth > 15 && i.naturalHeight > 15,
        fit: i ? getComputedStyle(i).objectFit : 'none',
        h: r ? Math.round(r.height) : 0,
        // Anything drawn that is not the logo file, and boxes left without content.
        standIn: t.querySelectorAll('svg, canvas, i').length,
        empty: [...t.querySelectorAll('span, div')].filter((x) => !x.textContent!.trim() && !x.querySelector('img')).length,
        clipped: n.scrollWidth > n.clientWidth + 1,
      };
    });
  });
}

async function checkGrid(page: Page, tools: ReturnType<typeof gridTools>, where: string) {
  const cards = await readGrid(page);
  expect(cards.map((c) => c.name), where).toEqual(tools.map((t) => t.name));
  expect(new Set(cards.map((c) => c.name)).size, `${where}: repeated cards`).toBe(cards.length);
  for (const [i, c] of cards.entries()) {
    const logo = TOOL_LOGOS[tools[i].id];
    expect(c, `${where}: ${c.name}`).toMatchObject({ src: logo?.src ?? null, ok: !!logo, standIn: 0, empty: 0, clipped: false });
    if (logo) expect(c.fit).toBe('contain');
  }
  expect(await page.locator('.tl').innerText()).not.toMatch(REMOVED);
  expect(await page.locator('.tl .tl-head :is(h3, h4)').innerText()).toBe('Tools & Technologies You’ll Explore');
  await expect(page.locator('.tl .tl-head p')).toHaveText('Select a tool to see how it is used at work.');
  await expect(page.locator('.tl .tl-grid')).toHaveCount(1);
  return cards;
}

/** Opens and closes the details of every card. */
async function clickAll(page: Page, tools: ReturnType<typeof gridTools>) {
  for (const t of tools) {
    const tile = page.locator('.tl-tile').filter({ has: page.locator('.tl-name', { hasText: new RegExp(`^${t.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }) });
    await tile.click();
    await expect(tile).toHaveAttribute('aria-expanded', 'true');
    const title = page.locator('.tl-info-t');
    await expect(title).toHaveText(t.name);
    await expect(title).toBeFocused();
    await expect(page.locator('.tl-info')).toContainText(t.purpose);
    await expect(page.locator('.tl-info img')).toHaveCount(t.logo ? 1 : 0);
    await page.getByRole('button', { name: `Close ${t.name} details` }).click();
    await expect(tile).toBeFocused();
  }
}

for (const url of ['/', '/industry-expert-trainers']) {
  test(`${url}: all 15 training areas show every tool with its own logo, and every card opens`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const bad = watch(page);
    await page.goto(url);
    const tabs = page.locator('.xp-tabs [role="tab"]');
    await tabs.first().scrollIntoViewIfNeeded();
    await expect(tabs).toHaveCount(FAMILY_IDS.length);
    const seen = new Set<string>();
    for (const fam of FAMILY_IDS) {
      const tab = page.locator(`.xp-tabs [role="tab"][id$="-tab-${fam}"]`);
      await tab.click();
      await expect(tab).toHaveAttribute('aria-selected', 'true');
      const tools = gridTools(fam);
      await checkGrid(page, tools, `${url} ${fam}`);
      if (url !== '/') await clickAll(page, tools);
      tools.forEach((t) => seen.add(t.id));
    }
    expect(seen.size).toBe(new Set(FAMILY_IDS.flatMap((f) => gridTools(f).map((t) => t.id))).size);
    expect(bad).toEqual([]);
  });
}

test('every programme and category page: right logos, no removed wording, no broken files', async ({ page, request }) => {
  test.setTimeout(240_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const map = await (await request.get('/sitemap.xml')).text();
  const urls = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  expect(urls.length).toBeGreaterThan(100);
  const withTools: string[] = [];
  const grids: string[] = [];
  const files = new Set<string>();
  const queue = [...urls];
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let u = queue.shift(); u; u = queue.shift()) {
        const html = (await (await request.get(u)).text()).replace(/<script[\s\S]*?<\/script>/g, '');
        expect(html, u).not.toMatch(REMOVED);
        for (const m of html.matchAll(/\/images\/tools\/[\w-]+\.\w+/g)) files.add(m[0]);
        if (/class="badge badge-tool"|class="cat-tool-list"/.test(html)) withTools.push(u);
        if (u !== '/' && u !== '/industry-expert-trainers' && html.includes('class="tl-grid"')) grids.push(u);
      }
    }),
  );
  for (const f of files) expect((await request.get(f)).status(), f).toBe(200);
  expect(withTools.length).toBeGreaterThan(20);

  const bad = watch(page);
  const names = (tools: { name: string }[]) => tools.map((t) => t.name).join('|');
  const sets = Object.keys(PROGRAMME_TOOLS).map((slug) => ({ slug, tools: gridTools('hr', slug) }));
  const found = new Set<string>();
  for (const u of grids) {
    await page.goto(u);
    const shown = names((await page.locator('.tl-name').allTextContents()).map((n) => ({ name: n.trim() })));
    const set = sets.find((s) => names(s.tools) === shown);
    expect(set, `${u}: ${shown}`).toBeTruthy();
    found.add(set!.slug);
    await checkGrid(page, set!.tools, u);
    await clickAll(page, set!.tools);
  }
  // A programme may be a draft in the content being served. Only then may its grid be missing: its address must not open a programme page.
  const drafts: Record<string, string> = { generalist: '/hr-generalist-practical-training', 'pg-diploma-data-science': '/training/data-science/pg-diploma-data-science' };
  for (const { slug } of sets.filter((s) => !found.has(s.slug))) {
    expect(drafts[slug], `${slug}: no page shows its tools`).toBeTruthy();
    expect(await (await request.get(drafts[slug])).text(), slug).not.toContain('<section id="method"');
  }

  // Tool lists written as labels: a product shows its logo, a template or document does not.
  const byName = new Map(Object.values(TOOL_LOGOS).flatMap((t) => [t.name, ...t.aliases].map((n) => [n.toLowerCase(), t.src] as const)));
  for (const u of withTools) {
    await page.goto(u);
    const chips = await page.locator('.badge-tool, .cat-tool-list li').evaluateAll((els) =>
      Promise.all(
        els.map(async (e) => {
          const i = e.querySelector('img');
          if (i) i.loading = 'eager';
          await i?.decode().catch(() => undefined);
          return { name: e.textContent!.trim(), src: i?.getAttribute('src') ?? null, ok: !i || i.naturalWidth > 15 };
        }),
      ),
    );
    for (const c of chips) expect(c, u).toEqual({ name: c.name, src: byName.get(c.name.toLowerCase()) ?? null, ok: true });
  }
  expect(bad).toEqual([]);
});

test('layout: 6, 4, 3 and 2 columns, equal cards, no overflow; keyboard and tooltip', async ({ page }) => {
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, cols, logo] of [[1440, 6, 48], [1280, 6, 48], [1024, 4, 48], [768, 3, 48], [390, 2, 40], [320, 2, 40]] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/industry-expert-trainers');
    for (const fam of ['hr', 'it', 'cr'] as const) {
      const select = page.getByLabel('Choose a training area');
      if (width < 900) await select.selectOption(fam);
      else await page.locator(`.xp-tabs [role="tab"][id$="-tab-${fam}"]`).click();
      const cards = await readGrid(page);
      expect(cards).toHaveLength(gridTools(fam).length);
      const m = await page.locator('.tl').evaluate((el) => {
        const r = [...el.querySelectorAll('.tl-tile')].map((t) => t.getBoundingClientRect());
        const logos = [...el.querySelectorAll('.tl-grid img')].map((i) => ({ i: i.getBoundingClientRect(), t: i.closest('.tl-tile')!.getBoundingClientRect() }));
        return {
          cols: new Set(r.map((x) => Math.round(x.left))).size,
          heights: new Set(r.map((x) => Math.round(x.height))).size,
          overlap: r.some((a, i) => r.some((b, j) => j > i && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1)),
          outside: logos.some(({ i, t }) => i.left < t.left || i.right > t.right || i.top < t.top || i.bottom > t.bottom),
          page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          // The page hides sideways overflow, so also measure the cards themselves.
          cut: r.some((x) => x.left < 0 || x.right > document.documentElement.clientWidth),
        };
      });
      expect(m, `${width}px ${fam}`).toEqual({ cols, heights: 1, overlap: false, outside: false, page: 0, cut: false });
      for (const c of cards) if (c.src) expect(c.h, `${width}px ${c.name}`).toBe(logo);
      expect(cards.filter((c) => c.clipped)).toEqual([]);
    }
    // The open panel, with the widest logos and without a logo: Close stays whole, inside and at the right edge.
    for (const [fam, name] of [['hr', 'Google Workspace'], ['cr', 'Medidata Rave'], ['ds', 'SQL']] as const) {
      if (width < 900) await page.getByLabel('Choose a training area').selectOption(fam);
      else await page.locator(`.xp-tabs [role="tab"][id$="-tab-${fam}"]`).click();
      await page.locator('.tl-tile').filter({ has: page.getByText(name, { exact: true }) }).click();
      const gap = await page.locator('.tl-info-in').evaluate((el) => {
        const box = el.getBoundingClientRect();
        const items = [...el.querySelectorAll('.tl-info-top > *')].map((x) => x.getBoundingClientRect());
        return { inside: items.every((x) => x.left >= box.left && x.right <= box.right), right: Math.round(box.right - el.querySelector('.icon-btn')!.getBoundingClientRect().right), screen: box.right <= document.documentElement.clientWidth };
      });
      expect(gap, `${width}px ${name} panel`).toEqual({ inside: true, right: 19, screen: true });
    }
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/industry-expert-trainers');
  const tile = page.locator('.tl-tile').first();
  await tile.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(tile).toBeFocused();
  expect(await tile.evaluate((e) => getComputedStyle(e).outlineStyle)).toBe('solid');
  await page.keyboard.press('Enter');
  await expect(page.locator('.tl-info-t')).toBeFocused();
  await page.locator('.tl-info .icon-btn').press('Enter');
  await expect(tile).toBeFocused();

  // Escape hides the tooltip under the pointer without moving focus.
  const second = page.locator('.tl-tile').nth(1);
  await second.hover();
  await expect(second.locator('.tl-tip')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(second.locator('.tl-tip')).toBeHidden();
  expect(Object.keys(SOFTWARE).length).toBeGreaterThanOrEqual(100);
});
