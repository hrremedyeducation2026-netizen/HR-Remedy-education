import { expect, test } from '@playwright/test';

const PILLARS = [
  { path: '/hr-practical-training', keyword: /hr practical training/i, variants: ['/practical-hr-training', '/hr-training'] },
  { path: '/clinical-research-practical-training', keyword: /clinical research course/i, variants: ['/clinical-research-training', '/clinical-research-course'] },
];

for (const p of PILLARS) {
  test.describe(p.path, () => {
    test('is indexable with the keyword in title, H1, canonical and FAQ schema', async ({ page }) => {
      const res = await page.goto(p.path);
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toContainText(p.keyword);
      await expect(page).toHaveTitle(p.keyword);
      await expect(page).toHaveTitle(/HR Remedy India/);
      expect(await page.locator('link[rel=canonical]').getAttribute('href')).toMatch(new RegExp(`${p.path}$`));
      expect(await page.locator('meta[name=robots]').getAttribute('content')).toContain('index');
      const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
      for (const t of ['FAQPage', 'BreadcrumbList', 'ItemList']) expect(ld).toContain(t);
      for (const w of [320, 1366]) {
        await page.setViewportSize({ width: w, height: 900 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      }
    });

    test('keyword variants redirect permanently to the pillar', async ({ request }) => {
      for (const v of p.variants) {
        const r = await request.get(v, { maxRedirects: 0 });
        expect([301, 308]).toContain(r.status());
        expect(r.headers().location).toMatch(new RegExp(`${p.path}$`));
      }
    });

    test('is listed in the sitemap', async ({ request }) => {
      expect(await (await request.get('/sitemap.xml')).text()).toContain(`${p.path}</loc>`);
    });
  });
}
