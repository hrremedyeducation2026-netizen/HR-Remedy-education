import { expect, test } from '@playwright/test';

const PAGES = ['/', '/placements', '/student-success-stories', '/contact', '/training'];
const WIDTHS = [320, 375, 768, 1366, 1920];

for (const path of PAGES) {
  test(`contact strip is visible once at the top of ${path}`, async ({ page }) => {
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      const strip = page.locator('.strip');
      await expect(strip).toHaveCount(1);
      const phone = strip.locator('a[href="tel:+919921004643"]');
      const mail = strip.locator('a[href="mailto:training@hrremedyindia.com"]');
      await expect(phone).toBeVisible();
      await expect(mail).toBeVisible();
      await expect(phone).toContainText('+91 9921004643');
      await expect(mail).toContainText('training@hrremedyindia.com');
      const box = await strip.boundingBox();
      const nav = await page.locator('header.hdr').boundingBox();
      expect(box && box.y >= 0 && box.y + box.height <= 800).toBeTruthy();
      expect(box!.y + box!.height).toBeLessThanOrEqual(nav!.y + 1);
      // Page-level overflow at 320px (home marquee, /contact header button) pre-dates the strip; assert only the strip.
      expect(box!.x + box!.width).toBeLessThanOrEqual(width + 1);
      expect(await strip.evaluate((e) => e.scrollWidth <= e.clientWidth + 1)).toBe(true);
    }
  });
}

test('strip is in server HTML without JavaScript', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.locator('.strip a[href="tel:+919921004643"]')).toBeVisible();
  await ctx.close();
});

test('client navigation never duplicates the strip', async ({ page }) => {
  await page.goto('/placements');
  await page.locator('header.hdr a[href="/"]').first().click();
  await page.waitForURL('**/');
  await page.goBack();
  await expect(page.locator('.strip')).toHaveCount(1);
});
