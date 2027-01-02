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

  test('scripts carry no editors’ notes, and the length of the HR diploma is left to the training desk', async ({ page, request }) => {
    const scripts = new Set<string>();
    for (const path of ['/', '/leadership', '/pg-diploma-in-hr', '/practical-hr-training', '/pgdhrm-syllabus', '/free-student-tools/career-path-finder', '/free-student-tools/resume-checker']) {
      const res = await page.goto(path);
      expect(res?.status(), path).toBe(200);
      expect(await res!.text(), path).not.toMatch(/\b(9|nine)[ -]months?\b|100\+ hours/i);
      for (const src of await page.locator('script[src]').evaluateAll((els) => els.map((e) => (e as HTMLScriptElement).src))) if (src.includes('/_next/')) scripts.add(src);
    }
    expect(scripts.size).toBeGreaterThan(5);
    for (const src of scripts) expect(await (await request.get(src)).text(), src).not.toMatch(/confirmed by management|sourceNotes:|About us text|\b9 months\b/i);
    await page.goto('/pgdhrm-syllabus');
    await expect(page.getByText('Contact the training team for the current batch schedule.').first()).toBeVisible();
  });

  test('the homepage and the Leadership page show the same milestones', async ({ page }) => {
    await page.goto('/leadership');
    const full = await page.locator('.htl-full h3').allInnerTexts();
    await page.goto('/');
    expect(full.length).toBeGreaterThan(1);
    expect(await page.locator('.htl-rail h3').allInnerTexts()).toEqual(full);
    const years = await page.locator('.htl-rail .htl-year').allInnerTexts();
    await expect(page.locator('.htl-rail')).toHaveAccessibleName(`Company milestones ${years[0]} to ${years.at(-1)}, scrollable`);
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

test('on a phone, "Request syllabus & fees" leads to a visible enquiry form', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/seo-course-pune');
  await page.locator('a.btn[href="#enquire"]').click();
  await expect(page.locator('#enquire').getByLabel(/^Full name/)).toBeInViewport();
});
