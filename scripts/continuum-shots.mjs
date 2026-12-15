// Visual review of the homepage stages: one viewport screenshot per major section, per width.
// Usage: PW_CHROME=<chrome.exe> node scripts/continuum-shots.mjs <baseUrl> <outDir> [label] [widths] [motion]
//   widths: comma list such as 1440x900,390x844 (default: 1920x1080,1440x900,1024x768,390x844)
//   motion: "reduce" to emulate prefers-reduced-motion
//   PW_ARGS: browser flags instead of the WebGL defaults (e.g. "--disable-webgl --disable-3d-apis")
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const [base = 'http://localhost:3000', out = 'docs/visual-audit/continuum', label = 'shot', widthArg, motion] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const widths = (widthArg || '1920x1080,1440x900,1024x768,390x844').split(',').map((s) => s.split('x').map(Number));

const SECTIONS = [
  ['hero', '.hero'],
  ['stats', '.hstats'],
  ['logos', '.lshow'],
  ['explorer', '#explorer'],
  ['career', '.cp-home'],
  ['placements', '.pl-band'],
  ['method', '.bridge2'],
  ['success', '.st-band'],
  ['heritage', '.her-band'],
  ['cta', '.cta-band'],
  ['footer', 'footer.ftr'],
];

const browser = await chromium.launch({ executablePath: process.env.PW_CHROME || undefined, args: process.env.PW_ARGS ? process.env.PW_ARGS.split(' ') : ['--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist'] });
for (const [w, h] of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: motion === 'reduce' ? 'reduce' : 'no-preference', hasTouch: w < 768, isMobile: w < 768 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(base + '/', { waitUntil: 'networkidle', timeout: 120000 });
  await page.waitForTimeout(1800);
  await page.screenshot({ path: `${out}/${label}-${w}-00-first.png` });
  await page.mouse.wheel(0, 4);
  await page.waitForTimeout(2600);
  for (const [i, [name, sel]] of SECTIONS.entries()) {
    const ok = await page.evaluate((s) => {
      const el = document.querySelector(s);
      if (!el) return false;
      const r = el.getBoundingClientRect();
      const top = r.top + window.scrollY;
      // Tall sections: their top just below the header; short ones: centred.
      const y = r.height > window.innerHeight * 0.8 ? top - 80 : top - (window.innerHeight - r.height) / 2;
      window.scrollTo(0, Math.max(0, y));
      return true;
    }, sel);
    if (!ok) continue;
    await page.waitForTimeout(2200);
    await page.screenshot({ path: `${out}/${label}-${w}-${String(i + 1).padStart(2, '0')}-${name}.png` });
  }
  const info = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    live: document.documentElement.classList.contains('c3d-live'),
    canvas: !!document.querySelector('.bg3d canvas'),
  }));
  console.log(JSON.stringify({ w, ...info, errors: errors.slice(0, 8) }));
  await ctx.close();
}
await browser.close();
