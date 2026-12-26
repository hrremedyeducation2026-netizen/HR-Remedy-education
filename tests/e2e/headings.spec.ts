import { expect, test, type Locator, type Page } from '@playwright/test';

/** Titles and H1s after in-site clicks and Back, the Pune and Baner pages, and long headings. No form is sent. */
const expectHeading = async (page: Page, text: string) => {
  await expect(page).toHaveTitle(text);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('main h1')).toHaveText(text);
  await expect(page.locator('main h1')).toBeVisible();
};

/** Smooth scrolling and the scroll-in effect still move the page when a click lands: wait until it rests, as a visitor does. */
const clickAtRest = async (page: Page, target: Locator) => {
  await target.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  await page.waitForFunction(() => !document.documentElement.classList.contains('lenis-scrolling'));
  await target.click();
};
const follow = (page: Page, name: string) => clickAtRest(page, page.getByRole('main').getByRole('link', { name, exact: true }));

test('the title and H1 follow every in-site move, without a page reload', async ({ page }) => {
  await page.goto('/hr-training-pune');
  await expectHeading(page, 'HR Training in Pune');
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => ((window as any).sameDocument = true));
  await follow(page, 'Practical HR Classes in Baner');
  await expect(page).toHaveURL(/\/practical-hr-classes-in-baner$/);
  await expectHeading(page, 'Practical HR Classes in Baner');
  await follow(page, 'HR Training in Pune');
  await expect(page).toHaveURL(/\/hr-training-pune$/);
  await expectHeading(page, 'HR Training in Pune');
  await page.goBack();
  await expectHeading(page, 'Practical HR Classes in Baner');
  await page.locator('header a[href="/"]').first().click();
  await expectHeading(page, 'Professional Training Courses');
  await page.locator('footer a[href="/about"]').click();
  await expectHeading(page, 'About Us');
  expect(await page.evaluate(() => (window as any).sameDocument)).toBe(true);
});

test('the Baner page has its own canonical, the venue, a map link and the right enquiry context', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // Every POST is answered here, in the browser: no enquiry leaves this test.
  const sent: any[] = [];
  await page.route('**/*', (route) => {
    if (route.request().method() !== 'POST') return route.fallback();
    if (/enquir/.test(route.request().url())) sent.push(route.request().postDataJSON());
    return route.fulfill({ status: 201, json: { reference: 'TEST' } });
  });
  await page.goto('/practical-hr-classes-in-baner');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/practical-hr-classes-in-baner$/);
  const main = page.getByRole('main');
  await expect(main.getByText('3rd Floor, Unity Commercial, Main Road, Baner').first()).toBeVisible();
  await expect(main.getByRole('link', { name: /Get directions/ })).toHaveAttribute('href', /^https:\/\/www\.google\.com\/maps/);
  const form = page.locator('#enquire form');
  await expect(form.getByLabel(/Programme of interest/)).toBeVisible();
  expect((await form.getByLabel(/Programme of interest/).locator('option').allTextContents()).join()).toMatch(/HR/);
  await expect(form.getByRole('button', { name: 'Request a call back' })).toBeEnabled();
  await clickAtRest(page, form.getByRole('button', { name: 'Request a call back' }));
  await expect(form.getByLabel(/Full name/)).toHaveAttribute('aria-invalid', 'true');
  expect(sent).toEqual([]);

  const course = 'Master Certification in Advanced Payroll Management';
  await form.getByLabel(/Full name/).fill('Test Learner');
  await form.getByLabel(/Mobile number/).fill('9800000000');
  await form.getByLabel(/Email address/).fill('learner@example.test');
  await form.getByLabel(/Programme of interest/).selectOption(course);
  await form.getByRole('checkbox').check();
  await clickAtRest(page, form.getByRole('button', { name: 'Request a call back' }));
  await expect.poll(() => sent.length).toBe(1);
  expect(sent[0]).toMatchObject({ programme: course, sourceRoute: '/practical-hr-classes-in-baner' });
});

for (const path of ['/this-page-does-not-exist', '/blog/no-such-article', '/no/such/page'])
  test(`${path} keeps one title, H1 and header in the browser`, async ({ page }) => {
    expect((await page.goto(path))?.status()).toBe(404);
    await expectHeading(page, 'Page not found');
    await page.waitForLoadState('networkidle');
    await expectHeading(page, 'Page not found');
    await expect(page.locator('main')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  });

test('/training/hr/pune goes straight to the Pune page', async ({ request }) => {
  const r = await request.get('/training/hr/pune', { maxRedirects: 0 });
  expect([r.status(), r.headers().location]).toEqual([308, '/hr-training-pune']);
});

for (const width of [320, 390, 1280])
  test(`long headings fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ['/', '/executive-master-certification-in-advanced-hr-practices', '/post-graduate-diploma-in-human-resource-management', '/practical-hr-classes-in-baner']) {
      await page.goto(path);
      const box = (await page.locator('main h1').boundingBox())!;
      expect(box.x, path).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, path).toBeLessThanOrEqual(width);
      expect(await page.evaluate(() => { const h = document.querySelector('main h1')!; return h.scrollWidth <= h.clientWidth + 1; }), path).toBe(true);
    }
  });

test('internal search finds the Baner page', async ({ page }) => {
  await page.goto('/search?q=baner');
  await expectHeading(page, 'Search');
  await expect(page.getByRole('main').getByRole('link', { name: 'Practical HR Classes in Baner' })).toBeVisible();
});
