/**
 * Brochure import through the real CMS, local stack only.
 * Run: CMS_E2E_READ_SOURCE=supabase BASE_URL=http://localhost:3100 npx playwright test tests/e2e/cms/brochure-flow.spec.ts --project=desktop
 * (dev server started with the local stack env and CMS_READ_SOURCE=supabase)
 */
import { execSync } from 'node:child_process';
import { expect, test, type Page } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';
import { emailFor, ensureStaff, localEnv, PASSWORD } from './local-staff';

test.skip(!localEnv() || !process.env.BASE_URL?.startsWith('http://localhost') || process.env.CMS_E2E_READ_SOURCE !== 'supabase', 'Local stack, local BASE_URL and CMS_READ_SOURCE=supabase only.');
test.describe.configure({ mode: 'serial', timeout: 240_000 });

const path = '/digital-marketing-course-with-ai';
const moduleCount = (html: string) => (html.match(/<details/g) ?? []).length;
const importer = () => execSync('npx tsx scripts/cms/import-brochures.ts --target local --apply', { encoding: 'utf8' });

async function signIn(page: Page) {
  await page.goto('/admin/login');
  await page.locator('#email').fill(emailFor('owner'));
  await page.locator('#password').fill(PASSWORD);
  await page.getByRole('button', { name: /sign in/i }).click();
  await page.waitForURL((u) => !u.pathname.startsWith('/admin/login'));
}

/** Puts the local draft back to the published version, then runs a clean brochure import (repeatable test start). */
async function resetToImported() {
  const env = localEnv()!;
  const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
  const { data: e } = await db.from('content_entries').select('id,published').eq('source_key', 'programme:digital-marketing/digital-marketing-with-ai').single();
  await db.from('content_drafts').update({ data: e!.published, version: 1, updated_by: null }).eq('entry_id', e!.id);
  importer();
}

test('draft is invisible, preview shows it, publish and rollback work, manual edit survives a re-import', async ({ page, request }) => {
  await ensureStaff();
  await resetToImported();
  page.on('dialog', (d) => d.accept());
  const marker = `Digital marketing practice ${Date.now().toString(36)}`;
  const liveBefore = await (await request.get(path)).text();
  expect(moduleCount(liveBefore)).toBe(7); // published version still has the old outline

  await signIn(page);
  await page.goto('/admin/cms?q=digital marketing with ai');
  await page.getByRole('link', { name: /digital marketing with ai/i }).first().click();
  await expect(page.getByRole('navigation', { name: 'Page sections' })).toBeVisible();
  await page.getByRole('button', { name: /^\d+\. Programme heading/ }).click();
  // The course heading is fixed in code (docs/seo/approved-headings.csv), so the edit is made in the summary.
  await page.getByLabel('Summary', { exact: true }).fill(marker);
  await page.getByRole('group', { name: 'Page actions' }).getByRole('button', { name: 'Save draft' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Draft saved' }).first()).toBeVisible({ timeout: 30_000 });

  // Draft saved: the live page is unchanged, the preview shows the brochure curriculum and the edit.
  const live2 = await (await request.get(path)).text();
  expect(live2).not.toContain(marker);
  expect(moduleCount(live2)).toBe(7);
  const frame = page.frameLocator('iframe[title^="Preview of"]');
  await expect(frame.locator('header.course-hero').getByText(marker)).toBeVisible({ timeout: 30_000 });
  await expect(frame.getByRole('heading', { level: 1, name: 'Digital Marketing Course with AI' })).toBeVisible();
  await expect(frame.locator('.curric details')).toHaveCount(15, { timeout: 30_000 });

  // Re-import: nothing changes, the manual summary edit survives.
  expect(importer()).toMatch(/digital-marketing-with-ai: already imported, no change/);

  await page.getByRole('group', { name: 'Page actions' }).getByRole('button', { name: 'Publish' }).click();
  await page.getByLabel('Version name (shown in History)').fill('E2E brochure publish');
  const confirm = page.getByRole('checkbox', { name: /checked the preview/ });
  if (await confirm.count()) await confirm.check();
  await page.getByRole('button', { name: 'Publish now' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Published' }).first()).toBeVisible({ timeout: 30_000 });

  await expect(async () => {
    const html = await (await request.get(path)).text();
    expect(html).toContain(marker);
    expect(moduleCount(html)).toBe(15);
    expect(html).toContain('Submodule 1- 1: What is Marketing &amp; Digital Marketing');
  }).toPass({ timeout: 40_000 });

  await page.getByRole('group', { name: 'Page actions' }).getByRole('button', { name: 'History' }).click();
  const history = page.getByRole('dialog', { name: 'Published versions' });
  await history.getByRole('button', { name: /^Restore version/ }).first().click();
  await expect(async () => {
    const html = await (await request.get(path)).text();
    expect(html).not.toContain(marker);
    expect(moduleCount(html)).toBe(7);
  }).toPass({ timeout: 40_000 });
});
