// Before/after public screenshots: baseline build vs branch build, same routes and widths,
// reduced motion for stable animation states, plus a no-editor-UI leak check.
// Usage: node scripts/testing/compare-shots.mjs <baselineUrl> <branchUrl> <outDir>
// Writes PNGs and diff.json to <outDir> (keep it outside Git; it is large).
import { chromium } from 'playwright';
import sharp from 'sharp';
import { mkdirSync, writeFileSync } from 'node:fs';

const [A, B, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const routes = ['/', '/about', '/training', '/training/hr', '/training/hr/payroll', '/blog', '/contact', '/placements', '/free-student-tools/career-path-finder', '/privacy-policy', '/student-success-stories', '/faq'];
const widths = [360, 390, 768, 1024, 1440];
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'chrome' });
const results = [];
async function shot(base, route, w, file) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(base + route, { waitUntil: 'networkidle', timeout: 120000 });
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(600);
  const leak = await page.evaluate(() => !!document.querySelector('[data-cms-editor],[data-cms-outline],[data-cms-hover]'));
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  await page.screenshot({ path: file, fullPage: true });
  await ctx.close();
  return { leak, overflow };
}
for (const r of routes) {
  for (const w of widths) {
    const name = `${r === '/' ? 'home' : r.slice(1).replace(/\//g, '_')}-${w}`;
    const a = await shot(A, r, w, `${out}/${name}-before.png`);
    const b = await shot(B, r, w, `${out}/${name}-after.png`);
    const [ia, ib] = await Promise.all([sharp(`${out}/${name}-before.png`).raw().toBuffer({ resolveWithObject: true }), sharp(`${out}/${name}-after.png`).raw().toBuffer({ resolveWithObject: true })]);
    let changed = null;
    if (ia.info.width === ib.info.width && ia.info.height === ib.info.height) {
      let n = 0;
      for (let i = 0; i < ia.data.length; i += ia.info.channels) if (Math.abs(ia.data[i] - ib.data[i]) + Math.abs(ia.data[i + 1] - ib.data[i + 1]) + Math.abs(ia.data[i + 2] - ib.data[i + 2]) > 30) n++;
      changed = +((n / (ia.info.width * ia.info.height)) * 100).toFixed(3);
    }
    results.push({ route: r, width: w, heightBefore: ia.info.height, heightAfter: ib.info.height, changedPct: changed, leak: b.leak, overflow: b.overflow });
    console.log(JSON.stringify(results.at(-1)));
  }
}
writeFileSync(`${out}/diff.json`, JSON.stringify(results, null, 2));
await browser.close();
