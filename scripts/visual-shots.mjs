// Visual review helper: full-page and scrolled viewport screenshots of the homepage at several widths.
// Usage: node scripts/visual-shots.mjs <baseUrl> <outDir> [label]
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const [base = 'http://localhost:3000', out = 'docs/visual-audit/current', label = 'shot'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });

const widths = [
  [1440, 900],
  [1024, 768],
  [390, 844],
];

const browser = await chromium.launch({ executablePath: process.env.PW_CHROME || undefined, args: ['--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist'] });
for (const [w, h] of widths) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(base + '/', { waitUntil: 'networkidle', timeout: 120000 });
  await page.waitForTimeout(2500);
  // Trigger lazy 3D load on touch tiers, then walk the page so reveals and counters finish.
  await page.mouse.wheel(0, 10);
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  const stops = [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85];
  for (const [i, f] of stops.entries()) {
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(total * f));
    await page.waitForTimeout(1600);
    if (w >= 1024 || i < 3) await page.screenshot({ path: `${out}/${label}-${w}-vp${i}.png` });
  }
  // Statistics section, centred.
  await page.evaluate(() => { const el = document.querySelector('.hstats'); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - (window.innerHeight - el.offsetHeight) / 2); });
  await page.waitForTimeout(2600);
  await page.screenshot({ path: `${out}/${label}-${w}-stats.png` });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  console.log(JSON.stringify({ w, overflow, errors: errors.slice(0, 8) }));
  await page.close();
}
await browser.close();
