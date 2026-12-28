import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, type Page } from '@playwright/test';

/** Local demo accounts written by `npm run db:seed` (never committed; never printed). */
export function devAccount(role: 'admin' | 'student' | 'counsellor' | 'trainer' | 'editor' | 'finance') {
  const file = path.resolve(__dirname, '../../.data/dev-credentials.txt');
  if (!existsSync(file)) return null;
  const line = readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .find((l) => l.startsWith(`${role}@`));
  if (!line) return null;
  const [email, password] = line.trim().split(/\s+/);
  return { email, password };
}

export async function signIn(page: Page, role: Parameters<typeof devAccount>[0]) {
  const acc = devAccount(role);
  if (!acc) return false;
  await page.goto('/login');
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill(acc.email);
  await page.getByRole('textbox', { name: 'Password', exact: true }).fill(acc.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).not.toHaveURL(/\/login/);
  return true;
}
