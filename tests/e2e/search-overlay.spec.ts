import { expect, test } from '@playwright/test';

/** Combobox with a listbox: focus stays in the box, the chosen suggestion is easy to see, Enter and a click open it. */
test.describe('search overlay', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/about');
    await page.getByRole('button', { name: /search/i }).first().click();
  });

  test('arrow keys mark one suggestion with a visible outline and keep it in view', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 480 });
    const box = page.getByRole('dialog').getByRole('combobox');
    await expect(page.locator('#so-list')).toBeHidden();
    await box.fill('training');
    const options = page.getByRole('option');
    await expect(options).toHaveCount(8);
    await expect(options.locator('a, button, [tabindex]')).toHaveCount(0);
    for (let i = 0; i < 8; i++) {
      await box.press('ArrowDown');
      const active = page.locator('[role="option"][aria-selected="true"]');
      await expect(active).toHaveCount(1);
      await expect(active).toHaveId(`so-${i}`);
      await expect(box).toHaveAttribute('aria-activedescendant', `so-${i}`);
      await expect(active).toBeInViewport({ ratio: 0.95 });
      expect(await active.evaluate((el) => getComputedStyle(el).outlineStyle + parseFloat(getComputedStyle(el).outlineWidth))).toBe('solid2');
    }
    await expect(box).toBeFocused();
    for (let i = 0; i < 8; i++) await box.press('ArrowUp');
    await expect(page.locator('[aria-selected="true"]')).toHaveCount(0);
    await expect(box).toBeInViewport();
  });

  test('Enter and a click open the suggestion', async ({ page }) => {
    const box = page.getByRole('dialog').getByRole('combobox');
    await box.fill('baner');
    await box.press('ArrowDown');
    await box.press('Enter');
    await expect(page).toHaveURL(/\/practical-hr-classes-in-baner$/);
    await page.getByRole('button', { name: /search/i }).first().click();
    await box.fill('hr training in pune');
    await page.getByRole('option', { name: /HR Training in Pune/ }).first().click();
    await expect(page).toHaveURL(/\/hr-training-pune$/);
  });

  test('says once that nothing matches', async ({ page }) => {
    const status = page.getByRole('dialog').getByRole('status');
    await page.getByRole('dialog').getByRole('combobox').fill(' ');
    await expect(status).toBeEmpty();
    await page.getByRole('dialog').getByRole('combobox').fill('zzzzqq');
    await expect(page.getByRole('dialog').getByRole('status')).toHaveText('No matches');
    await expect(page.locator('#so-list')).toBeHidden();
  });
});
