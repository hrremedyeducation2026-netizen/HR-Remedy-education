// Responsive sweep: horizontal overflow, hero/facts/placement geometry and console errors at each width; hero and
// placement screenshots (reduced motion = resting state). Also checks the readiness and Explore Placements links.
// Usage: node scripts/final-sweep.mjs <outDir>   (BASE env, default http://localhost:3300)
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const dir = process.argv[2];
const base = process.env.BASE || 'http://localhost:3300';
mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
for (const w of [320, 360, 390, 430, 768, 1024, 1280, 1366, 1440, 1536, 1920]) {
  const h = w < 768 ? 844 : w === 1366 ? 768 : w === 1920 ? 1080 : 900;
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text().slice(0, 80)));
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(500);
  const r = await p.evaluate(() => {
    const box = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)]; };
    const brand = document.querySelector('.rh-brand');
    const lines = brand ? Math.round(brand.getBoundingClientRect().height / parseFloat(getComputedStyle(brand.querySelector('.rh-brand-date')).lineHeight || 24)) : 0;
    const facts = [...document.querySelectorAll('.rh-fact-card')].map((c) => { const r = c.getBoundingClientRect(); return `${Math.round(r.width)}x${Math.round(r.height)}`; });
    const clipped = [...document.querySelectorAll('.rh-fact-card b, .rh-fact-card span:not(.sr-only)')].filter((e) => e.scrollWidth > e.clientWidth + 1).length;
    return { overflowX: document.documentElement.scrollWidth > innerWidth, brandH: Math.round(brand.getBoundingClientRect().height), facts, clipped, scene: box('.pz'), sceneVisible: getComputedStyle(document.querySelector('.pz')).display !== 'none' };
  });
  console.log(w, JSON.stringify(r), errs.length ? 'ERR ' + errs.join(' | ') : '');
  await p.screenshot({ path: `${dir}/sweep-hero-${w}.png` });
  await p.locator('.pl-band').scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
  await p.locator('.pl-band').screenshot({ path: `${dir}/sweep-placement-${w}.png` });
  await p.close();
}
// Destinations (no submissions).
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto(base + '/', { waitUntil: 'networkidle' });
for (const [name, loc] of [['readiness', p.locator('.rd-band .btn-ready')], ['explore placements', p.locator('.pl-band .btn.metal-gold')]]) {
  await loc.scrollIntoViewIfNeeded();
  await Promise.all([p.waitForURL((u) => u.pathname !== '/', { timeout: 15000 }), loc.click()]);
  console.log(name, '->', new URL(p.url()).pathname, await p.title());
  await p.goBack({ waitUntil: 'networkidle' });
}
await b.close();
