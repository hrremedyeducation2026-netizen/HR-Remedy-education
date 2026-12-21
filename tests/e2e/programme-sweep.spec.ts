/** All 14 brochure-affected programme pages, static content: layout, images, links, headings, console, noindex for drafts. */
import { expect, test } from '@playwright/test';
import { BROCHURE_OVERLAYS } from '@hrri/content';

const checked = new Set<string>(); // each internal link is fetched once for the whole run
const WIDTHS = [320, 375, 768, 1366, 1920];
test.describe.configure({ timeout: 420_000 });

for (const o of BROCHURE_OVERLAYS) {
  const url = `/training/${o.categorySlug}/${o.slug}`;
  const draft = o.action === 'new';
  test(`${o.slug}${draft ? ' (draft)' : ''}`, async ({ browser, request }) => {
    const page = await browser.newPage();
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      const res = await page.goto(url);
      expect(res?.status(), `${width}px status`).toBeLessThan(draft ? 500 : 400);
      if (draft && res!.status() === 404) return; // drafts are not public
      await page.waitForLoadState('networkidle');
      const m = await page.evaluate(() => ({
        over: document.documentElement.scrollWidth - window.innerWidth,
        h1: document.querySelectorAll('h1').length,
        broken: [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && i.currentSrc).map((i) => i.currentSrc),
        noAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).length,
        skip: (() => { let prev = 0, bad = 0; for (const h of document.querySelectorAll('h1,h2,h3,h4,h5,h6')) { const l = +h.tagName[1]; if (prev && l > prev + 1) bad++; prev = l; } return bad; })(),
        noindex: !!document.querySelector('meta[name="robots"][content*="noindex"]'),
      }));
      expect(m.over, `${width}px horizontal scroll`).toBeLessThanOrEqual(0);
      expect(m.h1, 'one h1').toBe(1);
      expect(m.broken, 'broken images').toEqual([]);
      expect(m.noAlt, 'images without alt attribute').toBe(0);
      expect(m.skip, 'heading level skips').toBe(0);
      if (draft) expect(m.noindex, 'draft is noindex').toBe(true);
    }
    const phone = await page.locator('a[href="tel:+919921004643"]').count();
    const mail = await page.locator('a[href="mailto:training@hrremedyindia.com"]').count();
    expect(phone).toBeGreaterThan(0);
    expect(mail).toBeGreaterThan(0);
    const hrefs = await page.$$eval('a[href^="/"]', (a) => [...new Set(a.map((x) => (x as HTMLAnchorElement).getAttribute('href')!.split('#')[0]))].filter(Boolean));
    for (const h of hrefs.filter((x) => !checked.has(x))) {
      checked.add(h);
      expect((await request.get(h)).status(), `link ${h}`).toBeLessThan(400);
    }
    expect(errors.filter((e) => !/favicon/i.test(e)), 'console errors').toEqual([]);
  });
}
