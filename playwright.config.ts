import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests against a running local stack (`npm run dev` or `npm run start` with the API, worker and MongoDB).
 * BASE_URL may point at a staging deployment; tests never submit real payments (mock gateway only) and skip
 * account-dependent specs when no local credentials file exists.
 */
// Locally, use the installed Google Chrome (no browser download). CI uses Playwright's bundled Chromium
// (`npx playwright install chromium`). Override with PW_CHANNEL=chromium.
const channel = process.env.PW_CHANNEL ?? (process.env.CI ? undefined : 'chrome');

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 45_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { outputFolder: 'tests/reports/playwright', open: 'never' }]],
  outputDir: 'tests/reports/playwright-artifacts',
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:3000',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel }, testMatch: /public\.spec\.ts/ },
  ],
});
