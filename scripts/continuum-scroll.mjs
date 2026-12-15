// Scroll behaviour check for the background sculpture: records a video of a slow walk down the homepage, a fast
// flick, and a reverse scroll, plus a frame strip across the hero → statistics transition.
// Usage: PW_CHROME=<chrome.exe> node scripts/continuum-scroll.mjs <baseUrl> <outDir> <w>x<h>
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const [base = 'http://localhost:3000', out = 'docs/visual-audit/continuum/scroll', size = '1440x900'] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
mkdirSync(out, { recursive: true });
const mobile = w < 768;

const browser = await chromium.launch({ executablePath: process.env.PW_CHROME || undefined, args: ['--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: w, height: h }, recordVideo: { dir: out, size: { width: w, height: h } }, isMobile: mobile, hasTouch: mobile });
const page = await ctx.newPage();
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(base + '/', { waitUntil: 'networkidle', timeout: 120000 });
await page.waitForTimeout(1500);
if (!mobile) {
  // Pointer parallax.
  for (const [x, y] of [[0.2, 0.3], [0.85, 0.6], [0.5, 0.5]]) {
    await page.mouse.move(w * x, h * y, { steps: 12 });
    await page.waitForTimeout(500);
  }
}
const scrollBy = async (dy) => (mobile ? page.evaluate((d) => window.scrollBy(0, d), dy) : page.mouse.wheel(0, dy));
await scrollBy(4);
await page.waitForTimeout(2500);

// Frame strip: hero → statistics, 7 steps.
for (let i = 0; i < 7; i++) {
  await page.screenshot({ path: `${out}/strip-${w}-${i}.png` });
  await scrollBy(Math.round(h * 0.16));
  await page.waitForTimeout(900);
}
// Slow walk down the page.
const total = await page.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < total; y += 140) {
  await scrollBy(140);
  await page.waitForTimeout(70);
}
await page.waitForTimeout(800);
// Fast reverse flick to the top, then forward again.
for (let i = 0; i < 12; i++) {
  await scrollBy(-Math.round(total / 12));
  await page.waitForTimeout(40);
}
await page.waitForTimeout(1500);
const s0 = await page.evaluate(() => window.scrollY);
await page.screenshot({ path: `${out}/after-reverse-${w}.png` });
const mem = await page.evaluate(() => (performance).memory?.usedJSHeapSize ?? null);
console.log(JSON.stringify({ w, scrollYAfterReverse: s0, heapMB: mem && Math.round(mem / 1048576), errors: errors.slice(0, 6) }));
await ctx.close();
await browser.close();
