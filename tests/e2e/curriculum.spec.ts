import { expect, test } from '@playwright/test';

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
});
