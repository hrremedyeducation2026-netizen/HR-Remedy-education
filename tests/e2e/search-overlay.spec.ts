import { expect, test, type Page } from '@playwright/test';

/** A search box and a list of ordinary links: arrow keys and Tab move the focus, and links open as they do on any page. */
const dialog = (page: Page) => page.getByRole('dialog', { name: 'Search' });
const box = (page: Page) => dialog(page).getByRole('searchbox');
const links = (page: Page) => page.locator('#so-list').getByRole('link');
const opener = (page: Page) => page.getByRole('banner').getByRole('button', { name: 'Search', exact: true });

test.describe('search overlay', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/about');
    await opener(page).click();
  });

  test('arrow keys move the focus along the suggestions, with a visible outline and in view', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 480 });
    await expect(box(page)).toBeFocused();
    await expect(page.locator('#so-list')).toBeHidden();
    await box(page).fill('training');
    await expect(links(page)).toHaveCount(8);
    await expect(page.locator('#so-list').getByRole('listitem')).toHaveCount(8);
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('ArrowDown');
      const active = links(page).nth(i);
      await expect(active).toBeFocused();
      await expect(active).toBeInViewport({ ratio: 0.95 });
      expect(await active.evaluate((el) => getComputedStyle(el).outlineStyle + parseFloat(getComputedStyle(el).outlineWidth))).toBe('solid2');
    }
    await page.keyboard.press('ArrowDown');
    await expect(links(page).last()).toBeFocused();
    for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowUp');
    await expect(box(page)).toBeFocused();
    await expect(box(page)).toBeInViewport();
  });

  test('Enter in the box, Enter on a suggestion and a click all open the right page', async ({ page }) => {
    await box(page).fill('baner');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/practical-hr-classes-in-baner$/);
    await expect(dialog(page)).toHaveCount(0);
    await opener(page).click();
    await box(page).fill('hr training in pune');
    await links(page).filter({ hasText: 'HR Training in Pune' }).first().click();
    await expect(page).toHaveURL(/\/hr-training-pune$/);
    await expect(dialog(page)).toHaveCount(0);
    await opener(page).click();
    await box(page).fill('payroll');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/search\?q=payroll$/);
    await expect(dialog(page)).toHaveCount(0);
  });

  test('Ctrl-click and middle click open a new tab and leave the search open', async ({ page, context }) => {
    await box(page).fill('hr training in pune');
    const link = links(page).filter({ hasText: 'HR Training in Pune' }).first();
    await expect(link).toHaveAttribute('href', '/hr-training-pune');
    for (const how of [{ modifiers: ['ControlOrMeta' as const] }, { button: 'middle' as const }]) {
      const [tab] = await Promise.all([context.waitForEvent('page'), link.click(how)]);
      await expect(tab).toHaveURL(/\/hr-training-pune$/);
      await tab.close();
      await expect(dialog(page)).toBeVisible();
      await expect(page).toHaveURL(/\/about$/);
    }
  });

  test('Tab stays in the dialog, and a change in another tab does not move the focus', async ({ page }) => {
    await box(page).fill('payroll');
    await page.keyboard.press('ArrowDown');
    await page.evaluate(() => {
      const key = 'hrri_saved_v1';
      localStorage.setItem(key, JSON.stringify(['hr-payroll']));
      window.dispatchEvent(new StorageEvent('storage', { key }));
    });
    // The header has taken over the change, and the focus has stayed where it was.
    await expect(page.locator('.hdr-tools a[href="/saved"]')).toHaveCount(1);
    await expect(links(page).first()).toBeFocused();
    for (let i = 0; i < 14; i++) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))).toBe(true);
    }
  });

  test('Escape closes the search from the box and from a suggestion, and returns to the button', async ({ page }) => {
    for (const steps of [[], ['ArrowDown', 'ArrowDown']]) {
      if (await dialog(page).isHidden()) await opener(page).click();
      await box(page).fill('payroll');
      for (const key of steps) await page.keyboard.press(key);
      await page.keyboard.press('Escape');
      await expect(dialog(page)).toHaveCount(0);
      await expect(opener(page)).toBeFocused();
    }
  });

  test('says once that nothing matches', async ({ page }) => {
    const status = dialog(page).getByRole('status');
    await box(page).fill(' ');
    await expect(status).toBeEmpty();
    await box(page).fill('zzzzqq');
    await expect(status).toHaveText('No matches');
    await expect(page.locator('#so-list')).toBeHidden();
  });
});

test('the search opens with Ctrl+K, and no single key opens it', async ({ page }) => {
  await page.goto('/about');
  await expect(opener(page)).toHaveAttribute('aria-keyshortcuts', 'Control+K Meta+K');
  await page.locator('#main').focus();
  // Pressed until the page listens: the first presses can come before it is ready.
  await expect(async () => {
    await page.keyboard.press('Control+k');
    await expect(dialog(page)).toBeVisible({ timeout: 500 });
  }).toPass();
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toHaveCount(0);
  for (const key of ['/', 'k', 's', '?']) await page.keyboard.press(key);
  await expect(dialog(page)).toHaveCount(0);
});

test('a message with a link waits for the visitor; a plain message goes away', async ({ page }) => {
  await page.goto('/training');
  const toast = page.locator('.toast');
  const add = page.getByRole('button', { name: /compar/i });
  await expect(async () => {
    await add.first().click();
    await expect(toast.getByRole('link')).toBeVisible({ timeout: 800 });
  }).toPass();
  await page.waitForTimeout(6000);
  await expect(toast.getByRole('link')).toBeVisible();
  await toast.getByRole('button', { name: 'Dismiss' }).click();
  await expect(toast).toHaveCount(0);
  await expect(page.locator('#main')).toBeFocused();
  await add.first().click();
  await expect(toast).toContainText('Removed from comparison');
  await expect(toast).toHaveCount(0, { timeout: 8000 });
});
