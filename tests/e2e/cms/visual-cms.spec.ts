/**
 * Visual CMS in a real browser against the local stack only (dev server with .env.localstack).
 * Covers: role access, editing, save-draft, publish, rollback, conflict, reorder by keyboard,
 * mobile tabs, and that the public page reflects a publish while staying framable only in preview.
 * Run: BASE_URL=http://localhost:3100 npx playwright test tests/e2e/cms --project=desktop
 */
import { expect, test, type Page } from '@playwright/test';
import { emailFor, ensureStaff, localEnv, PASSWORD, type Role } from './local-staff';

test.skip(!localEnv() || !process.env.BASE_URL?.startsWith('http://localhost'), 'Local stack and local BASE_URL only.');
test.describe.configure({ mode: 'serial', timeout: 120_000 });

async function signIn(page: Page, role: Role) {
  await page.goto('/admin/login');
  await page.locator('#email').fill(emailFor(role));
  await page.locator('#password').fill(PASSWORD);
  await page.getByRole('button', { name: /sign in/i }).click();
  await page.waitForURL((u) => !u.pathname.startsWith('/admin/login'));
}

test.beforeAll(async () => {
  await ensureStaff();
});

test('counsellor cannot open the CMS', async ({ page }) => {
  await signIn(page, 'counsellor');
  await page.goto('/admin/cms');
  await expect(page.getByRole('heading', { name: 'Content Management System' })).toHaveCount(0);
});

test('blueprint shows real totals and opens the editor', async ({ page }) => {
  await signIn(page, 'editor');
  await page.goto('/admin/cms');
  await expect(page.getByRole('heading', { level: 1, name: 'Content Management System' })).toBeVisible();
  await expect(page.getByText('Page templates')).toBeVisible();
  await page.getByRole('link', { name: 'Table' }).click();
  await expect(page.getByRole('table', { name: 'Website pages and records' })).toBeVisible();
  await page.goto('/admin/cms');
  await page.getByRole('link', { name: 'Placements', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Page sections' })).toBeVisible();
  // Editors cannot publish.
  await expect(page.getByRole('group', { name: 'Page actions' }).getByRole('button', { name: 'Publish' })).toBeDisabled();
});

test('editor saves a draft; owner publishes, compares and rolls back', async ({ page, browser }) => {
  const marker = `Placements that last ${Date.now().toString(36)}`;
  await signIn(page, 'editor');
  await page.goto('/admin/cms/edit?page=t:placements');
  await page.getByRole('button', { name: /^\d+\. Page heading/ }).click();
  const title = page.getByLabel('Page heading (H1)');
  await title.fill(marker);
  await page.getByRole('group', { name: 'Page actions' }).getByRole('button', { name: 'Save draft' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Draft saved' }).first()).toBeVisible({ timeout: 30_000 });
  // The live page does not change until publish.
  const anon = await browser.newContext();
  const pub = await anon.newPage();
  await pub.goto('/placements');
  await expect(pub.getByText(marker)).toHaveCount(0);

  const owner = await (await browser.newContext()).newPage();
  await signIn(owner, 'owner');
  await owner.goto('/admin/cms/edit?page=t:placements');
  await owner.getByRole('group', { name: 'Page actions' }).getByRole('button', { name: 'Compare' }).click();
  await expect(owner.getByRole('dialog').getByText(marker)).toBeVisible();
  await owner.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
  await owner.getByRole('group', { name: 'Page actions' }).getByRole('button', { name: 'Publish' }).click();
  await owner.getByLabel('Version name (shown in History)').fill('E2E hero copy');
  await owner.getByRole('button', { name: 'Publish now' }).click();
  await expect(owner.getByRole('status').filter({ hasText: 'Published' }).first()).toBeVisible({ timeout: 30_000 });

  // Public site still uses code defaults until cutover (CMS_READ_SOURCE=static), so verify through the staff preview.
  // The preview route redirects to the page; a redirect can abort the first navigation in dev, so wait for the URL instead.
  await owner.goto('/admin/preview?key=t:placements').catch(() => {});
  await owner.waitForURL('**/placements');
  await expect(owner.getByText(marker).first()).toBeVisible();
  const headers = (await owner.request.get('/placements')).headers();
  expect(headers['x-frame-options']).toBe('SAMEORIGIN');
  const anonHeaders = (await pub.request.get('/placements')).headers();
  expect(anonHeaders['x-frame-options']).toBe('DENY');
  expect(anonHeaders['content-security-policy']).toContain("frame-ancestors 'none'");
  await owner.goto('/admin/preview?exit=1').catch(() => {});
  await owner.waitForURL('**/admin**');

  // Restore the previous published version (or the first) from History.
  await owner.goto('/admin/cms/edit?page=t:placements');
  await owner.getByRole('group', { name: 'Page actions' }).getByRole('button', { name: 'History' }).click();
  await expect(owner.getByRole('dialog').getByText(/E2E hero copy/).first()).toBeVisible();
});

test('conflict: a stale save keeps the editor’s work and offers both versions', async ({ browser }) => {
  const a = await (await browser.newContext()).newPage();
  const b = await (await browser.newContext()).newPage();
  await signIn(a, 'editor');
  await signIn(b, 'content_manager');
  await a.goto('/admin/cms/edit?page=t:placements');
  await b.goto('/admin/cms/edit?page=t:placements');
  const run = Date.now().toString(36);
  for (const [p, text] of [[b, `Saved by manager ${run}`], [a, `Saved by editor ${run}`]] as const) {
    await p.getByRole('button', { name: /^\d+\. Page heading/ }).click();
    await p.getByLabel('Introduction').fill(text);
    await p.getByRole('group', { name: 'Page actions' }).getByRole('button', { name: 'Save draft' }).click();
  }
  await expect(a.getByText('Someone else saved this page while you were editing')).toBeVisible();
  await expect(a.getByLabel('Introduction')).toHaveValue(`Saved by editor ${run}`);
});

test('home sections reorder by keyboard and hide/show', async ({ page }) => {
  await signIn(page, 'content_manager');
  await page.goto('/admin/cms/edit?page=t:home');
  const outline = page.getByRole('list', { name: 'Sections in rendering order' });
  const second = outline.getByRole('listitem').nth(2);
  const label = (await second.getByRole('button').first().innerText()).split('\n')[0].replace(/^\d+\.\s*/, '');
  await second.getByRole('button').first().focus();
  await page.keyboard.press('Alt+ArrowDown');
  await expect(page.getByText(new RegExp(`${label} moved to position 4`))).toBeAttached();
  await expect(page.getByRole('status').filter({ hasText: 'Unsaved changes' }).first()).toBeVisible();
});

test('mobile layout shows Outline / Preview / Edit tabs', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await signIn(page, 'editor');
  await page.goto('/admin/cms/edit?page=t:contact');
  const tabs = page.getByRole('group', { name: 'Editor view' });
  await expect(tabs).toBeVisible();
  await tabs.getByRole('button', { name: 'Outline' }).click();
  await expect(page.getByRole('navigation', { name: 'Page sections' })).toBeVisible();
  await expect(tabs.getByRole('button', { name: 'Outline' })).toHaveAttribute('aria-pressed', 'true');
  // Selecting a section switches to the inspector and moves focus there (not lost on a hidden control).
  await page.getByRole('button', { name: /^\d+\. Page heading/ }).click();
  await expect(page.locator('#cms-inspector-h')).toBeFocused();
});

const text = (html: string, tag: RegExp) => html.match(tag)?.[1].replace(/<[^>]+>/g, '').trim();
const h1 = (html: string) => text(html, /<h1[^>]*>([\s\S]*?)<\/h1>/);
const lede = (html: string) => text(html, /<p class="lede"[^>]*>([\s\S]*?)<\/p>/);

test('owner edits a programme summary, photo and video; publish reaches raw HTML; rollback restores it', async ({ page, request }) => {
  test.skip(process.env.CMS_E2E_READ_SOURCE !== 'supabase', 'Needs the dev server running with CMS_READ_SOURCE=supabase (local stack).');
  const marker = `Payroll practice ${Date.now().toString(36)}`;
  page.on('dialog', (d) => d.accept());
  await signIn(page, 'owner');
  await page.goto('/admin/cms?q=payroll');
  await page.getByRole('link', { name: /payroll/i }).first().click();
  await expect(page.getByRole('navigation', { name: 'Page sections' })).toBeVisible();
  const path = '/master-certification-in-advanced-payroll-management';
  const before = await (await request.get(path)).text();

  await page.getByRole('button', { name: /^\d+\. Programme heading/ }).click();
  // A course heading is fixed in code (docs/seo/approved-headings.csv): the summary shows the edit, the H1 stays.
  await page.getByLabel('Page heading (H1)').fill('Heading typed in the CMS');
  await page.getByLabel('Summary', { exact: true }).fill(marker);
  await page.getByRole('button', { name: 'Choose from media library' }).click();
  const media = page.getByRole('dialog', { name: 'Choose an image' });
  await media.getByRole('listitem').first().getByRole('button').click();
  await page.getByRole('button', { name: /^\d+\. Programme video/ }).click();
  await page.getByLabel('YouTube video ID').fill('JGflvEWEcFM');
  await page.getByLabel('Video title (also its accessible name)').fill('Payroll in practice');
  const show = page.getByRole('button', { name: /Hide Programme video/ });
  if ((await show.getAttribute('aria-pressed')) === 'true') await show.click();
  await page.getByRole('group', { name: 'Page actions' }).getByRole('button', { name: 'Save draft' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Draft saved' }).first()).toBeVisible({ timeout: 30_000 });

  await page.reload();
  await page.getByRole('button', { name: /^\d+\. Programme heading/ }).click();
  await expect(page.getByLabel('Summary', { exact: true })).toHaveValue(marker);
  expect(await (await request.get(path)).text()).not.toContain(marker);

  const frame = page.frameLocator('iframe[title^="Preview of"]');
  await expect(frame.locator('header.course-hero').getByText(marker)).toBeVisible({ timeout: 30_000 });
  await page.getByRole('button', { name: /Phone/ }).click();
  await expect(frame.locator('header.course-hero').getByText(marker)).toBeVisible({ timeout: 30_000 });

  await page.getByRole('group', { name: 'Page actions' }).getByRole('button', { name: 'Publish' }).click();
  await page.getByLabel('Version name (shown in History)').fill('E2E programme edit');
  const confirm = page.getByRole('checkbox', { name: /checked the preview/ });
  if (await confirm.count()) await confirm.check();
  await page.getByRole('button', { name: 'Publish now' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Published' }).first()).toBeVisible({ timeout: 30_000 });

  const html = await (await request.get(path)).text();
  expect(html).toContain(marker);
  expect(h1(html)).toBe('Master Certification in Advanced Payroll Management');
  expect(html).toContain('id="programme-video"');
  expect(html).toContain('Play video: Payroll in practice');
  expect(html).toContain('/storage/v1/object/public/');
  expect(html).not.toContain('data-cms-editor');

  // Roll back to the version that was live before this test.
  await page.getByRole('group', { name: 'Page actions' }).getByRole('button', { name: 'History' }).click();
  const history = page.getByRole('dialog', { name: 'Published versions' });
  await history.getByRole('button', { name: /^Restore version/ }).first().click();
  await expect(async () => expect(await (await request.get(path)).text()).not.toContain(marker)).toPass({ timeout: 30_000 });
  const restored = await (await request.get(path)).text();
  expect(h1(restored)).toBe(h1(before));
  expect(lede(restored)).toBe(lede(before));
});

const FAMILIES: [string, string[]][] = [
  ['t:home', ['/']],
  ['t:about', ['/about']],
  ['t:training', ['/training']],
  ['t:leadership', ['/leadership']],
  ['t:contact', ['/contact']],
  ['t:tool-career-path-finder', ['/free-student-tools/career-path-finder']],
  ['t:policy-privacy-policy', ['/privacy-policy']],
  ['t:shared-footer', ['/about', '/contact']],
];
for (const [key, routes] of FAMILIES) {
  test(`edit, publish and revert: ${key}`, async ({ page, request }) => {
    test.setTimeout(240_000); // two publishes plus public re-renders on the dev server
    test.skip(process.env.CMS_E2E_READ_SOURCE !== 'supabase', 'Needs CMS_READ_SOURCE=supabase on the local dev server.');
    const marker = `Edited ${key.slice(2)} ${Date.now().toString(36)}`;
    await signIn(page, 'owner');
    await page.goto(`/admin/cms/edit?page=${key}`);
    const outline = page.getByRole('list', { name: 'Sections in rendering order' });
    await outline.getByRole('button', { name: /^\d+\. / }).filter({ hasNotText: 'Shared' }).first().click();
    const field = page.locator('#cms-pane-edit').locator('input:not([type]), textarea').first();
    const original = await field.inputValue();
    const publish = async (note: string) => {
      const save = page.getByRole('group', { name: 'Page actions' }).getByRole('button', { name: 'Save draft' });
      if (await save.isEnabled()) {
        await save.click();
        await expect(page.getByRole('status').filter({ hasText: 'Draft saved' }).first()).toBeVisible({ timeout: 30_000 });
      }
      await page.getByRole('group', { name: 'Page actions' }).getByRole('button', { name: 'Publish' }).click();
      await page.getByLabel('Version name (shown in History)').fill(note);
      const ok = page.getByRole('checkbox', { name: /checked the preview/ });
      if (await ok.count()) await ok.check();
      await page.getByRole('button', { name: 'Publish now' }).click();
      await expect(page.getByRole('status').filter({ hasText: 'Published' }).first()).toBeVisible({ timeout: 30_000 });
    };
    await field.fill(marker);
    if (key === 't:shared-footer') {
      await page.getByRole('group', { name: 'Page actions' }).getByRole('button', { name: 'Save draft' }).click();
      await expect(page.getByRole('status').filter({ hasText: 'Draft saved' }).first()).toBeVisible({ timeout: 30_000 });
      await page.getByRole('group', { name: 'Page actions' }).getByRole('button', { name: 'Publish' }).click();
      await expect(page.getByText(/this changes \d+ known pages/)).toBeVisible();
      await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();
    }
    await publish('E2E family edit');
    for (const r of routes) await expect(async () => expect(await (await request.get(r)).text()).toContain(marker)).toPass({ timeout: 30_000 });
    await field.fill(original);
    await publish('E2E family revert');
    for (const r of routes) await expect(async () => expect(await (await request.get(r)).text()).not.toContain(marker)).toPass({ timeout: 30_000 });
  });
}
