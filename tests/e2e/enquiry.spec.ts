import { expect, test } from '@playwright/test';

test.describe('counselling enquiry', () => {
  test('shows accessible errors, then saves a valid enquiry', async ({ page }) => {
    await page.goto('/counselling');
    const form = page.locator('form').filter({ has: page.getByLabel(/^Full name/) }).first();
    await form.getByRole('button', { name: /send|request|book/i }).click();
    await expect(form.getByLabel(/^Full name/)).toHaveAttribute('aria-invalid', 'true');

    await form.getByLabel(/^Full name/).fill('Playwright Test Learner');
    await form.getByLabel(/^Mobile number/).fill(`98${String(Date.now()).slice(-8)}`);
    await form.getByLabel(/^Email address/).fill(`e2e-${Date.now()}@example.test`);
    await form.getByRole('radio', { name: /morning/i }).check({ force: true });
    await form.getByRole('checkbox').check();
    await page.waitForTimeout(3000); // spam heuristic ignores sub-2.5 s submissions
    await form.getByRole('button', { name: /send|request|book/i }).click();
    await expect(page.getByText(/thank you for your enquiry/i)).toBeVisible();
  });
});
