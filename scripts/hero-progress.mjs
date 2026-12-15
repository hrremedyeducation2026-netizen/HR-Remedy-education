// Captures the hero at fixed scroll-progress points of the Career Journey timeline.
// Usage: node scripts/hero-progress.mjs <outDir> [WxH] [--reduce]
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const [out = 'docs/visual-audit/ribbon-progress', size = '1774x887', flag] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.PW_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: flag === '--reduce' ? 'reduce' : 'no-preference' });
const errs = [];
p.on('console', (m) => m.type() === 'error' && errs.push(m.text().slice(0, 200)));
p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
await p.goto((process.env.BASE || 'http://localhost:3100') + '/', { waitUntil: 'networkidle', timeout: 120000 });
await p.waitForTimeout(2500);
const range = await p.evaluate(() => {
  const s = document.querySelector('.rh');
  const art = document.querySelector('.rh-art');
  const desktop = innerWidth >= 1100 && innerHeight >= 600;
  if (desktop) return { start: 0, end: s.offsetHeight - innerHeight };
  const top = art.getBoundingClientRect().top + scrollY;
  return { start: top - innerHeight * 0.85, end: top + art.offsetHeight - innerHeight * 0.2 };
});
for (const f of [0, 0.2, 0.4, 0.6, 0.8, 1]) {
  const y = Math.max(0, Math.round(range.start + (range.end - range.start) * f));
  // Real wheel input, so Lenis (smooth scroll on fine pointers) and ScrollTrigger see what a visitor does.
  await p.mouse.move(w * 0.7, h * 0.5);
  for (let i = 0; i < 40; i++) {
    const cur = await p.evaluate(() => scrollY);
    if (Math.abs(cur - y) < 2) break;
    await p.mouse.wheel(0, y - cur);
    await p.waitForTimeout(500);
  }
  await p.waitForTimeout(1300);
  const at = await p.evaluate(() => scrollY);
  console.log('target', y, 'at', at);
  const tag = `p${String(f * 100).padStart(3, '0')}-${w}${flag ? '-reduce' : ''}`;
  await p.screenshot({ path: `${out}/${tag}.png` });
  // Clip instead of element screenshots: those scroll the element into view and rewind the timeline.
  const r = await p.evaluate(() => { const b = document.querySelector('.rh-art').getBoundingClientRect(); return { x: Math.max(0, b.x), y: Math.max(0, b.y), width: Math.min(b.width, innerWidth - Math.max(0, b.x)), height: Math.min(b.bottom, innerHeight) - Math.max(0, b.y) }; });
  if (r.height > 20) await p.screenshot({ path: `${out}/art-${tag}.png`, clip: r });
}
console.log(JSON.stringify({ range, live: await p.evaluate(() => document.querySelector('.cj')?.hasAttribute('data-live')), errs }));
await b.close();
