import { expect, test } from '@playwright/test';

test.describe('success videos', () => {
  test('three rows, real titles, keyboard-operable modal with a YouTube link', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.vrow')).toHaveCount(3);
    await expect(page.locator('.vrow .vc-thumb')).toHaveCount(13);
    const first = page.locator('.vrow .vc-thumb').first();
    await first.scrollIntoViewIfNeeded();
    const label = await first.getAttribute('aria-label');
    expect(label).not.toMatch(/student testimonial \d/); // a stored YouTube title, not the generic fallback
    await page.waitForLoadState('networkidle');
    await first.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('iframe')).toHaveAttribute('src', /youtube-nocookie\.com\/embed\//);
    await expect(dialog.getByRole('link', { name: /watch on youtube/i })).toHaveAttribute('href', /youtube\.com\/watch\?v=/);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(first).toBeFocused();
  });
  test('row scroll buttons move the strip', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const strip = page.locator('.vrow-strip').first();
    const before = await strip.evaluate((e) => e.scrollLeft);
    await page.locator('.vrow').first().getByRole('button', { name: /next/i }).click();
    await expect.poll(() => strip.evaluate((e) => e.scrollLeft)).toBeGreaterThan(before);
  });
});

test.describe('course photo gallery', () => {
  test('opens in a dialog, steps, closes with Escape and returns focus', async ({ page }) => {
    await page.goto('/pharmacovigilance-practical-training');
    await page.waitForLoadState('networkidle');
    const open = page.getByRole('button', { name: /^Open photo 1 of/ });
    await open.scrollIntoViewIfNeeded();
    await open.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('img')).toHaveAttribute('alt', /.+/);
    await dialog.getByRole('button', { name: 'Next photo' }).click();
    await expect(dialog.getByRole('heading')).toContainText('photo 2 of');
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(open).toBeFocused();
  });
});

test('homepage statistics: four cards, each readable once by a screen reader', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('.lstats > div');
  await expect(cards).toHaveCount(4);
  // The founding year is plain text: no count-up from zero, no second copy, no thousands separator.
  await expect(cards.first().locator('dt')).toHaveText('Founded in Pune');
  await expect(cards.first().locator('.lstat-n')).toHaveText('2007');
  // Figures without evidence are not shown (owner, 28 December 2026).
  await expect(page.locator('.lstats')).not.toContainText(/lakh|100\s*\+|years of operation/i);
  await expect(page.locator('main')).not.toContainText(/\d+\+ years/i);
  for (const c of (await cards.all()).slice(1)) {
    await expect(c.locator('dt')).not.toBeEmpty();
    await expect(c.locator('.cu')).toHaveAttribute('aria-hidden', 'true');
    await expect(c.locator('.sr-only')).not.toBeEmpty();
  }
});
