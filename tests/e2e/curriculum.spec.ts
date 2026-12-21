import { expect, test } from '@playwright/test';

/**
 * Reads the repository's brochure curriculum, which includes module hours. Run it against a server started with
 * CMS_READ_SOURCE=static. A server reading a live Supabase CMS shows whatever curriculum is published there; until the
 * brochure import is published, that copy has no module hours and the `.curric-hours` check fails (not a code fault).
 */

const PAGES = ['/training/hr/generalist', '/training/hr/pg-diploma-hrm', '/training/digital-marketing/digital-marketing-with-ai'];

test.describe('brochure curriculum', () => {
  for (const url of PAGES) {
    test(`${url}: readable without JavaScript, no overflow, expand all, print`, async ({ browser }) => {
      for (const width of [320, 768, 1366]) {
        const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width, height: 900 } });
        const page = await ctx.newPage();
        await page.goto(url);
        const n = await page.locator('.curric details').count();
        expect(n).toBeGreaterThan(3);
        if (url.includes('/hr/')) expect(await page.locator('.curric-hours').first().isVisible()).toBe(true);
        const over = await page.evaluate(() => document.querySelector('.curric')!.scrollWidth - document.querySelector('.curric')!.clientWidth);
        expect(over).toBeLessThanOrEqual(0);
        await ctx.close();
      }
      const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
      await page.goto(url);
      const total = await page.locator('.curric details').count();
      await page.getByRole('button', { name: /expand all/i }).click();
      expect(await page.locator('.curric details[open]').count()).toBe(total);
      await page.emulateMedia({ media: 'print' });
      for (const body of await page.locator('.curric-body').all()) expect(await body.isVisible()).toBe(true);
    });
  }

  test('keyboard: summaries toggle with Enter and Space, focus is visible, bulk button label follows the page', async ({ page }) => {
    await page.goto(PAGES[0]);
    const first = page.locator('.curric summary').nth(1);
    await first.focus();
    const outline = await first.evaluate((el) => getComputedStyle(el).outlineStyle + ' ' + getComputedStyle(el).outlineWidth);
    expect(outline).toMatch(/solid 3px/);
    const d = page.locator('.curric details').nth(1);
    expect(await d.evaluate((e: HTMLDetailsElement) => e.open)).toBe(false);
    await page.keyboard.press('Enter');
    expect(await d.evaluate((e: HTMLDetailsElement) => e.open)).toBe(true);
    await page.keyboard.press('Space');
    expect(await d.evaluate((e: HTMLDetailsElement) => e.open)).toBe(false);
    const bulk = page.locator('.curric-all');
    await expect(bulk).toHaveText(/expand all/i);
    expect(await bulk.getAttribute('aria-pressed')).toBeNull();
    await bulk.focus();
    await page.keyboard.press('Enter');
    await expect(bulk).toHaveText(/collapse all/i);
    await page.locator('.curric summary').nth(2).click(); // close one by hand: the label must follow
    await expect(bulk).toHaveText(/expand all/i);
    expect(await page.locator('.curric-group h3, .curric h4').evaluateAll((n) => n.every((x) => x.tagName === 'H3'))).toBe(true);
  });
});
