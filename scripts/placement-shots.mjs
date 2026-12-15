// Placement section: full-section screenshots and scene frames at scroll progress points (forward and reverse).
// Usage: node scripts/placement-shots.mjs <outDir> [WxH] [reduce]   (BASE env, default http://localhost:3300)
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const [dir, size = '1440x900', mode] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const base = process.env.BASE || 'http://localhost:3300';
mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: mode === 'reduce' ? 'reduce' : 'no-preference' });
const errs = [];
p.on('pageerror', (e) => errs.push(String(e)));
p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
await p.goto(base + '/', { waitUntil: 'networkidle' });
await p.waitForTimeout(1200);
const sec = p.locator('.pl-band');
const info = await sec.evaluate((s) => { const sc = s.querySelector('.pz'); const r = sc.getBoundingClientRect(); const c = s.querySelector('.pl-copy').getBoundingClientRect(); return { scene: [Math.round(r.width), Math.round(r.height)], sceneTop: r.top + scrollY, copyH: Math.round(c.height), secH: Math.round(s.getBoundingClientRect().height), secTop: s.getBoundingClientRect().top + scrollY }; });
console.log(size, JSON.stringify(info));
const tag = `${w}${mode === 'reduce' ? '-reduce' : ''}`;
if (mode === 'reduce' || w < 960) {
  await p.evaluate((y) => window.scrollTo(0, y), info.secTop);
  await p.waitForTimeout(900);
  await sec.screenshot({ path: `${dir}/placement-${tag}.png` });
} else {
  // Scene top at these viewport fractions ≈ 0, 25, 50, 75, 100% of the timeline (start top 85%, end centre 45%), then reverse.
  const end = 0.45 - info.scene[1] / 2 / h;
  const fr = [0.85, 0.85 - (0.85 - end) * 0.25, 0.85 - (0.85 - end) * 0.5, 0.85 - (0.85 - end) * 0.75, end, 0.85 - (0.85 - end) * 0.5];
  for (const [k, f] of fr.entries()) {
    const target = info.sceneTop - h * f;
    for (let i = 0; i < 5; i++) { await p.mouse.wheel(0, (target - (await p.evaluate(() => scrollY))) / 2); await p.waitForTimeout(80); }
    await p.evaluate((y) => window.scrollTo(0, y), target);
    await p.waitForTimeout(1200);
    await p.locator('.pz').screenshot({ path: `${dir}/scene-${tag}-${k}.png` });
  }
  await p.evaluate((y) => window.scrollTo(0, y), info.secTop);
  await p.waitForTimeout(1200);
  await sec.screenshot({ path: `${dir}/placement-${tag}.png` });
  // Pointer extremes.
  const box = await p.locator('.pz').boundingBox();
  for (const [n, x, y] of [['tl', box.x + 2, box.y + 2], ['br', box.x + box.width - 2, box.y + box.height - 2]]) {
    await p.mouse.move(x, y, { steps: 8 }); await p.waitForTimeout(1100);
    await p.locator('.pz').screenshot({ path: `${dir}/scene-${tag}-pointer-${n}.png` });
  }
}
console.log('errors', JSON.stringify(errs.slice(0, 4)));
await b.close();
