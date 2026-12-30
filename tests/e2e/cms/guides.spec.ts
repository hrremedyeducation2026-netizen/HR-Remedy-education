/**
 * Editing pages whose text started in the repository, end to end: a guide without a CMS record, and a course page with
 * support text. Runs on the local Supabase stack (after local-fixture.ts, which leaves the guides without a record), or on
 * the in-memory stand-in with FAKE_SUPABASE=1 and a seed from which the rows of the guides were removed.
 */
import { expect, test, type Browser, type Page } from '@playwright/test';
import { getLandingPage, SUPPORT_CONTENT } from '@hrri/content';
import { emailFor, ensureStaff, localEnv, PASSWORD } from './local-staff';

const FAKE = !!process.env.FAKE_SUPABASE;
test.skip(!(FAKE || localEnv()) || !process.env.BASE_URL?.startsWith('http://localhost'), 'Needs the local stack or the stand-in, and a local BASE_URL.');
test.describe.configure({ mode: 'serial', timeout: 120_000 });
test.beforeAll(async () => {
  if (!FAKE) await ensureStaff();
});

async function signedIn(browser: Browser, role: 'owner' | 'editor'): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto('/admin/login');
  await page.locator('#email').fill(FAKE ? `${role}@example.test` : emailFor(role));
  await page.locator('#password').fill(PASSWORD);
  await page.getByRole('button', { name: /sign in/i }).click();
  await page.waitForURL((u) => !u.pathname.startsWith('/admin/login'));
  return page;
}
async function publicPage(path: string) {
  const res = await fetch(process.env.BASE_URL + path);
  const html = await res.text();
  const one = (re: RegExp) => re.exec(html)?.[1];
  // Data scripts are left out: text there is not proof that it is shown.
  return { status: res.status, shown: html.replace(/<script[^>]*>[\s\S]*?<\/script>/g, '').replace(/&#x27;/g, "'").replace(/&amp;/g, '&'), identity: [one(/<title>([^<]*)/), one(/<h1[^>]*>([^<]*)/), one(/rel="canonical" href="([^"]*)/), one(/name="robots" content="([^"]*)/)] };
}
async function publish(page: Page) {
  await page.getByRole('button', { name: 'Publish this version' }).click();
  await expect(page.getByText(/^Published\. Live at/)).toBeVisible({ timeout: 30_000 });
}
const eventually = (check: () => Promise<void>) => expect(check).toPass({ timeout: 30_000 });

test('a guide is drafted from its built-in text, published, and shows the built-in text again when unpublished', async ({ browser }) => {
  const path = '/social-media-marketing-course';
  const guide = getLandingPage(path)!;
  const marker = `Edited introduction ${Date.now().toString(36)}`;
  const before = await publicPage(path);
  expect(before.shown).toContain(guide.faqs[0].q);

  const editor = await signedIn(browser, 'editor');
  await editor.goto('/admin/pages');
  await editor.getByRole('table', { name: 'Guides and pages with built-in text' }).getByRole('link', { name: `Edit ${guide.seo.h1}`, exact: true }).click();
  await expect(editor.getByRole('heading', { level: 1, name: `Edit: ${guide.seo.h1}` })).toBeVisible();
  await expect(editor.getByLabel('Introduction paragraph')).toHaveValue(guide.hero.lead);
  await expect(editor.getByLabel('Section heading')).toHaveCount(guide.sections.length);
  await editor.getByLabel('Introduction paragraph').fill(marker);
  await editor.getByLabel('SEO title').fill('A title that is not approved');
  await editor.getByRole('button', { name: 'Remove question 1', exact: true }).click();
  await editor.getByRole('button', { name: 'Create draft' }).click();
  await editor.waitForURL(/\/admin\/entries\/[0-9a-f-]{36}/);
  await expect(editor.getByText('Draft created.')).toBeVisible();
  await expect(editor.getByRole('button', { name: 'Publish this version' })).toHaveCount(0);
  expect((await publicPage(path)).shown).not.toContain(marker);
  const entry = new URL(editor.url()).pathname;
  await editor.goto(`/admin/preview?id=${entry.split('/').pop()}`);
  await expect(editor.getByText(marker)).toBeVisible();
  await expect(editor.getByRole('heading', { level: 1, name: guide.seo.h1, exact: true })).toBeVisible();
  await editor.setViewportSize({ width: 390, height: 844 });
  for (const list of ['/admin/pages', '/admin/training']) {
    await editor.goto(list);
    expect(await editor.evaluate(() => document.documentElement.scrollWidth), list).toBe(390);
  }

  const owner = await signedIn(browser, 'owner');
  await owner.goto(entry);
  await publish(owner);
  await eventually(async () => {
    const live = await publicPage(path);
    expect(live.shown).toContain(marker);
    expect(live.shown).not.toContain(guide.faqs[0].q);
    expect(live.identity).toEqual(before.identity);
  });
  const sitemap = await (await fetch(`${process.env.BASE_URL}/sitemap.xml`)).text();
  expect(sitemap.split(`${path}</loc>`)).toHaveLength(2);

  // The address is approved: a record that would move the page is refused.
  await owner.getByLabel('Page address (URL)').fill('/another-address');
  await owner.getByRole('button', { name: 'Save draft' }).click();
  await expect(owner.getByText(/^Draft saved/)).toBeVisible({ timeout: 30_000 });
  await owner.getByRole('button', { name: 'Publish this version' }).click();
  await expect(owner.getByText(/This page has an approved address/)).toBeVisible({ timeout: 30_000 });

  await owner.getByRole('button', { name: 'Unpublish' }).click();
  await expect(owner.getByText(/shows the built-in text of this page\. The record/)).toBeVisible({ timeout: 30_000 });
  await eventually(async () => {
    const live = await publicPage(path);
    expect([live.status, live.identity]).toEqual([200, before.identity]);
    expect(live.shown).toContain(guide.faqs[0].q);
    expect(live.shown).not.toContain(marker);
  });
});

test('support text on a course page is edited and removed, and an older version brings it back', async ({ browser }) => {
  const path = '/google-analytics-course';
  const [section] = SUPPORT_CONTENT[path].sections!;
  const [question] = SUPPORT_CONTENT[path].faqs!;
  const marker = `Edited section ${Date.now().toString(36)}`;
  const before = await publicPage(path);
  expect(before.shown.split(section.heading).length).toBe(2);
  expect(before.shown).toContain(question.q);

  const owner = await signedIn(browser, 'owner');
  await owner.goto('/admin/training?q=google+analytics');
  await owner.getByRole('link', { name: /^Edit .*Google Analytics/i }).first().click();
  await expect(owner.getByText('The form includes the extra sections, questions and links')).toBeVisible();
  const entry = owner.url();
  const heading = owner.getByLabel('Section heading').first();
  await expect(heading).toHaveValue(section.heading);
  await heading.fill(marker);
  await owner.getByLabel(/^Related guides/).fill('/seo-course');
  const questions = owner.locator('#edit-faqs');
  await questions.getByRole('listitem').filter({ hasText: question.q }).getByRole('button', { name: /^Remove question/ }).click();
  await owner.getByRole('button', { name: 'Save draft' }).click();
  await expect(owner.getByText(/^Draft saved/)).toBeVisible({ timeout: 30_000 });
  await publish(owner);
  await eventually(async () => {
    const live = await publicPage(path);
    expect(live.shown).toContain(marker);
    expect(live.shown).toContain('href="/seo-course"');
    for (const gone of [section.heading, question.q]) expect(live.shown).not.toContain(gone);
    expect(live.identity).toEqual(before.identity);
  });

  await owner.goto(entry);
  await owner.getByRole('button', { name: 'Roll back to version 1' }).click();
  await expect(owner.getByText('Rolled back and published the selected version.')).toBeVisible({ timeout: 30_000 });
  await eventually(async () => {
    const live = await publicPage(path);
    for (const back of [section.heading, question.q]) expect(live.shown).toContain(back);
    expect(live.shown).not.toContain(marker);
  });
});
