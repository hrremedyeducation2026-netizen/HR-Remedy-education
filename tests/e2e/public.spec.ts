import { expect, test } from '@playwright/test';

test.describe('public site', () => {
  test('homepage: one H1, brand, primary navigation says Practical Training', async ({ page, isMobile }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page).toHaveTitle('Professional Training Courses');
    await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute('content', /HR Remedy India/);
    // The inline nav collapses into the menu button at 1360px and below (desktop Chrome here is 1280px).
    const burger = page.getByRole('button', { name: /menu/i }).first();
    if (isMobile || (await burger.isVisible())) await burger.click();
    const nav = page.getByRole('navigation', { name: /main|primary/i }).filter({ has: page.getByText('Practical Training') }).first();
    await expect(nav.getByText('Practical Training').first()).toBeVisible();
    await expect(nav.getByRole('link', { name: /^courses$/i })).toHaveCount(0);
  });

  // Sample course: one that is published in the repository content and in the CMS.
  test('programme page: course schema, canonical, enrolment CTAs', async ({ page }) => {
    await page.goto('/pgdhrm-syllabus');
    await expect(page.locator('h1')).toHaveCount(1);
    const types = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(types.join(' ')).toContain('"Course"');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/pgdhrm-syllabus$/);
    await expect(page.getByRole('link', { name: /talk to a counsellor/i }).first()).toBeVisible();
  });

  test('legacy /courses URLs redirect and unknown pages 404', async ({ page, request }) => {
    const r = await request.get('/courses', { maxRedirects: 0 });
    expect([301, 308]).toContain(r.status());
    const missing = await page.goto('/training/hr/does-not-exist');
    expect(missing?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('the homepage and the course, area and company pages show no internal notes', async ({ page }) => {
    for (const path of ['/', '/training', '/practical-hr-training', '/pg-diploma-in-hr', '/hr-courses-for-freshers', '/pgdhrm-syllabus', '/pg-diploma-in-clinical-research-syllabus', '/leadership', '/placements', '/certifications-and-awards', '/student-success-stories', '/compare', '/saved']) {
      await page.goto(path);
      const text = await page.locator('#main').innerText();
      expect(text, path).not.toMatch(/to be confirmed|to confirm\b|will be added|details pending|as published|published as|sum of published|source:|confirmed by management|unverified/i);
      // Nor in the page data the browser receives: editors' notes on a programme are for the CMS only.
      expect(await page.content(), path).not.toMatch(/checked 20\d\d-|official (page|training menu|syllabus|brochure)|management approval/i);
    }
  });

  test('robots and sitemap are served', async ({ request }) => {
    const robots = await request.get('/robots.txt');
    expect(robots.ok()).toBe(true);
    const sitemap = await request.get('/sitemap.xml');
    expect(sitemap.ok()).toBe(true);
    expect(await sitemap.text()).toContain('/pgdhrm-syllabus');
  });

  test('skip link moves focus to main content', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard test');
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: /skip to (main )?content/i });
    await expect(skip).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main')).toBeFocused();
  });
});
