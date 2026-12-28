import { expect, test } from '@playwright/test';
import { devAccount, signIn } from './helpers';

test.describe('signed-in areas', () => {
  test('student reaches the dashboard and is kept out of admin', async ({ page }) => {
    test.skip(!devAccount('student'), 'no local demo accounts');
    await signIn(page, 'student');
    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.goto('/admin');
    // Accounts without a staff role are sent to the staff sign-in and see nothing of the panel.
    await expect(page).toHaveURL(/\/admin\/login$/);
    await expect(page.getByRole('link', { name: 'Enquiry inbox' })).toHaveCount(0);
  });

  test('counsellor sees My Today’s Tasks', async ({ page }) => {
    test.skip(!devAccount('counsellor'), 'no local demo accounts');
    await signIn(page, 'counsellor');
    await page.goto('/counsellor');
    await expect(page.getByRole('heading', { level: 1, name: /today/i })).toBeVisible();
  });

  test('admin dashboard and system tabs work with arrow keys', async ({ page }) => {
    test.skip(!devAccount('admin'), 'no local demo accounts');
    await signIn(page, 'admin');
    await page.goto('/admin/system');
    const first = page.getByRole('tab', { name: 'Email notifications' });
    await first.focus();
    await page.keyboard.press('ArrowRight');
    const jobs = page.getByRole('tab', { name: 'Background jobs' });
    await expect(jobs).toBeFocused();
    await expect(jobs).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'sys-tab-jobs');
  });

  test('checkout states it is a test-mode payment locally', async ({ page }) => {
    test.skip(!devAccount('student'), 'no local demo accounts');
    await signIn(page, 'student');
    const batches = await (await page.request.get('/api/public/batches')).json();
    const b = batches.batches?.find((x: any) => x.feePaise);
    test.skip(!b, 'no batch with a fee');
    await page.goto(`/checkout?programme=${encodeURIComponent(`${b.programId.categorySlug}/${b.programId.slug}`)}&batch=${b._id}`);
    await page.getByRole('button', { name: /^Pay ₹/ }).click(); // the local payment simulator, never a real provider
    await expect(page.getByText(/test mode|simulated|no real money/i).first()).toBeVisible();
  });
});
