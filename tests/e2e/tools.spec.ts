import { expect, test } from '@playwright/test';

test.describe('free student tools (keyboard)', () => {
  test('readiness assessment radios show a visible focus ring and results take focus', async ({ page }) => {
    await page.goto('/free-student-tools/industry-readiness-assessment');
    const firstRadio = page.getByRole('radio').first();
    await firstRadio.focus();
    await page.keyboard.press('ArrowRight');
    const label = page.locator('label:has(input[type=radio]:focus-visible)');
    await expect(label).toHaveCount(1);
    const outline = await label.evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(outline).not.toBe('none');
    await page.getByRole('button', { name: /see my readiness/i }).click();
    await expect(page.locator('h2[tabindex="-1"]')).toBeFocused();
  });

  test('career path finder can be completed with the keyboard only', async ({ page }) => {
    await page.goto('/free-student-tools/career-path-finder');
    for (let i = 0; i < 20; i++) {
      if (await page.getByRole('heading', { name: /best-fit training areas/i }).isVisible()) break;
      await page.getByRole('radio').first().focus();
      await page.keyboard.press('Space');
      await page.keyboard.press('Enter');
    }
    await expect(page.getByRole('heading', { name: /best-fit training areas/i })).toBeFocused();
  });
});
