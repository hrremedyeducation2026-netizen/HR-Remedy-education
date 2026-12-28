/**
 * CMS editing end to end against the in-memory stand-in (fake-supabase.mjs), for machines without Docker.
 * The web app must be built and started with NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54399,
 * CMS_READ_SOURCE=supabase and ADMIN_PANEL_ENABLED=true, so nothing here can reach a real database.
 * Restart the stand-in before each run: the tests leave their edits in its memory.
 * Run: FAKE_SUPABASE=1 BASE_URL=http://localhost:3211 npx playwright test tests/e2e/cms/shared-content.spec.ts --project=desktop --output=<temp folder>
 * (--output matters: without it Playwright empties tests/reports/playwright-artifacts, which is tracked in Git.)
 */
import { expect, test, type Page } from '@playwright/test';
import { TEMPLATES } from '../../../apps/web/src/lib/cms/visual/templates';

test.skip(!process.env.FAKE_SUPABASE || !process.env.BASE_URL?.startsWith('http://localhost'), 'Needs the in-memory stand-in and a local BASE_URL.');
test.describe.configure({ mode: 'serial', timeout: 90_000 });

let page: Page;
const actions = () => page.getByRole('group', { name: 'Page actions' });
const inspector = () => page.locator('section[aria-labelledby="cms-inspector-h"]');
const open = (id: string, section: string) => page.goto(`/admin/cms/edit?page=t:${id}&section=${section}`);
async function save() {
  const btn = actions().getByRole('button', { name: 'Save draft' });
  if (await btn.isDisabled()) return; // a retry of an already saved edit
  await btn.click();
  await expect(page.getByRole('status').filter({ hasText: 'Draft saved' }).first()).toBeVisible({ timeout: 30_000 });
}
async function publish() {
  await save();
  await actions().getByRole('button', { name: 'Publish' }).click();
  const confirm = page.getByLabel(/I have checked the preview/);
  if (await confirm.count()) await confirm.check();
  await page.getByRole('button', { name: 'Publish now' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Published' }).first()).toBeVisible({ timeout: 30_000 });
}
/** Server-rendered HTML without a session. Data scripts are removed: text there is not proof that it is shown. */
const rendered = async (path: string) => (await (await fetch(process.env.BASE_URL + path)).text()).replace(/<script(?![^>]*ld\+json)[^>]*>[\s\S]*?<\/script>/g, '');
async function visitor(path: string, has: string | RegExp, not?: string) {
  await expect(async () => {
    const html = await rendered(path);
    if (typeof has === 'string') expect(html).toContain(has);
    else expect(html).toMatch(has);
    if (not) expect(html).not.toContain(not);
  }).toPass({ timeout: 20_000 });
}

test.beforeAll(async ({ browser }) => {
  page = await (await browser.newContext()).newPage();
  await page.goto('/admin/login');
  await page.locator('#email').fill('owner@example.test');
  await page.locator('#password').fill('local-only');
  await page.getByRole('button', { name: /sign in/i }).click();
  await page.waitForURL((u) => !u.pathname.startsWith('/admin/login'));
});

test('contact details change on every page, in links and in structured data', async () => {
  await open('shared-contact', 'contact');
  await inspector().getByLabel('Phone number').fill('+91 90000 11111');
  await publish();
  for (const p of ['/', '/contact', '/hr-generalist-practical-training', '/hr-training-pune']) await visitor(p, 'tel:+919000011111', '9921004643');
  await visitor('/contact', '"telephone":"+919000011111"');
});

test('a tool can be added, assigned to a programme and hidden', async () => {
  await open('shared-technology', 'technology');
  await inspector().getByRole('button', { name: 'Add tool' }).click();
  const added = inspector().locator('details[open]').last();
  await added.getByLabel('Short id').fill('acme-hr');
  await added.getByLabel(/^Name/).fill('Acme HR Suite');
  await added.getByLabel('Purpose').fill('Practice employee records');
  // An assignment to a tool that does not exist is refused.
  await page.getByRole('button', { name: /Tools for each training area/ }).first().click();
  await inspector().getByRole('button', { name: /^Add / }).last().click();
  const area = inspector().locator('details[open]').last();
  await area.locator('input').first().fill('generalist');
  await area.locator('textarea').first().fill('no-such-tool');
  await actions().getByRole('button', { name: 'Save draft' }).click();
  await expect(inspector().getByText(/No tool has the id/).first()).toBeVisible();
  await area.locator('textarea').first().fill('acme-hr');
  await publish();
  await visitor('/hr-generalist-practical-training', 'Acme HR Suite');
  expect(await rendered('/master-certification-in-advanced-payroll-management')).not.toContain('Acme HR Suite'); // other programmes are unchanged

  await open('shared-technology', 'technology');
  const tool = inspector().locator('details').filter({ has: page.locator('summary', { hasText: 'Acme HR Suite' }) }).last();
  if ((await tool.getAttribute('open')) === null) await tool.locator('summary').first().click();
  await tool.getByLabel('Show on the website').uncheck();
  await publish();
  await expect(async () => {
    expect(await rendered('/hr-generalist-practical-training')).not.toContain('Acme HR Suite');
  }).toPass({ timeout: 20_000 });
});

test('placement questions, the FAQ page title and a programme description are editable', async () => {
  await open('placements', 'faq');
  await inspector().getByText('Does HR Remedy India guarantee a job?').click();
  await inspector().getByLabel(/^Question/).first().fill('Is a job guaranteed (edited)?');
  await publish();
  await visitor('/placements', 'Is a job guaranteed (edited)?', 'Does HR Remedy India guarantee a job?');

  await open('faq', 'seo');
  // One heading per page: the title follows the page heading, so a title typed here is not shown.
  await inspector().getByLabel(/title/i).fill('Edited FAQ title');
  await inspector().getByLabel('Description').fill('Edited FAQ description.');
  await publish();
  await visitor('/faq', 'content="Edited FAQ description."', 'Edited FAQ title');
  await visitor('/faq', /<title>Frequently Asked Questions</);

  await page.goto('/admin/cms?q=generalist');
  await page.getByRole('link', { name: /generalist/i }).first().click();
  await page.getByRole('button', { name: /Search appearance/ }).first().click();
  await inspector().getByLabel('Description').fill('Edited programme description.');
  await publish();
  await visitor('/hr-generalist-practical-training', 'content="Edited programme description."');
});

test('a published version can be restored', async () => {
  await open('faq', 'hero');
  await inspector().getByLabel(/Page heading/).fill('Second version');
  await publish();
  await visitor('/faq', /<title>Second version</);
  await visitor('/faq', /<h1[^>]*>Second version</);
  page.once('dialog', (d) => d.accept());
  await actions().getByRole('button', { name: 'History' }).click();
  await page.getByRole('button', { name: /^Restore version/ }).last().click();
  await visitor('/faq', 'Frequently Asked Questions', 'Second version');
});

test('list editing keeps keyboard focus, and an error inside a closed item is opened', async () => {
  await open('shared-technology', 'technology');
  const items = inspector().locator('li[data-item-key]');
  const count = await items.count();
  await items.nth(1).getByRole('button', { name: /^Remove tool 2$/ }).click();
  await expect(items).toHaveCount(count - 1);
  await expect(items.nth(1).locator('summary')).toBeFocused();
  await items.nth(2).locator('summary').click();
  await items.nth(2).getByLabel(/^Purpose/).fill('');
  await items.nth(2).locator('summary').click(); // close it again
  await actions().getByRole('button', { name: 'Save draft' }).click();
  await expect(items.nth(2).getByLabel(/^Purpose/)).toBeFocused();
  // The error follows its item when the item moves.
  await items.nth(2).getByRole('button', { name: 'Move tool 3 up' }).click();
  await expect(items.nth(1).getByText('Purpose is required.')).toBeVisible();
  await expect(items.nth(2).getByText('Purpose is required.')).toHaveCount(0);
  page.once('dialog', (d) => d.accept()); // leave without saving
  await page.goto('/admin/cms');
  await page.evaluate(() => localStorage.clear()); // drop the recovery copy
});

test('an editor can save a page draft but cannot publish it or open shared areas', async ({ browser }) => {
  const other = await (await browser.newContext()).newPage();
  await other.goto('/admin/login');
  await other.locator('#email').fill('editor@example.test');
  await other.locator('#password').fill('local-only');
  await other.getByRole('button', { name: /sign in/i }).click();
  await other.waitForURL((u) => !u.pathname.startsWith('/admin/login'));
  await other.goto('/admin/cms/edit?page=t:shared-contact');
  await expect(other.getByText('Shared areas are managed by owners and content managers.')).toBeVisible();
  await other.goto('/admin/cms/edit?page=t:about');
  const group = other.getByRole('group', { name: 'Page actions' });
  await expect(group.getByRole('button', { name: 'Save draft' })).toBeVisible();
  const pub = group.getByRole('button', { name: 'Publish' });
  if (await pub.count()) await expect(pub).toBeDisabled();
  await other.context().close();
});

test('every editor opens with its sections and saves without errors', async () => {
  test.setTimeout(300_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const failed: string[] = [];
  for (const t of TEMPLATES.filter((x) => x.binding !== 'entity')) {
    const first = t.sections.find((s) => !s.shared && s.fields.length)!;
    await open(t.id, first.id);
    const btn = actions().getByRole('button', { name: 'Save draft' });
    if (await btn.isDisabled()) continue; // already saved by a test above
    await btn.click();
    const ok = page.getByRole('status').filter({ hasText: 'Draft saved' }).first();
    await ok.waitFor({ timeout: 15_000 }).catch(async () => failed.push(`${t.id}: ${await page.getByRole('status').first().innerText()}`));
  }
  expect(failed).toEqual([]);
  expect(errors).toEqual([]);
});
