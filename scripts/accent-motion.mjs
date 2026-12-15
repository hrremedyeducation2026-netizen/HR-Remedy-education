// Scroll-scrub frames of each paper accent: accent top at 96/84/72/60/48% of the viewport (forward), then 72% again
// (reverse); compares the end pose with the reduced-motion still. Usage: node scripts/accent-motion.mjs <outDir> [route]
// Writes <variant>-<n>.png (frames 0-6) and <variant>-still.png; compose/compare them separately.
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const [out, route = 'home'] = process.argv.slice(2);
const base = process.env.BASE || 'http://localhost:3300';
const url = base + (route === 'home' ? '/' : '/' + route);
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
async function frames(reduce) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: reduce ? 'reduce' : 'no-preference' });
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForTimeout(1000);
  const n = await p.locator('.paper-accent').count();
  const res = [];
  for (let i = 0; i < n; i++) {
    const acc = p.locator('.paper-accent').nth(i);
    if (!(await acc.isVisible())) continue;
    const variant = await acc.getAttribute('data-variant');
    const docTop = await acc.evaluate((e) => e.querySelector('.pa-box').getBoundingClientRect().top + scrollY);
    const shots = [];
    for (const f of reduce ? [0.4] : [0.96, 0.84, 0.72, 0.6, 0.48, 0.3, 0.72]) {
      // Step there gradually so the scrubbed timeline sees real scrolling.
      const target = docTop - 900 * f;
      for (let k = 0; k < 6; k++) { await p.mouse.wheel(0, (target - (await p.evaluate(() => scrollY))) / 2); await p.waitForTimeout(90); }
      await p.evaluate((y) => window.scrollTo(0, y), target);
      await p.waitForTimeout(900);
      const box = await acc.locator('.pa-box').boundingBox();
      shots.push(await p.screenshot({ clip: { x: box.x - 20, y: Math.max(0, box.y - 30), width: box.width + 40, height: box.height + 50 } }));
    }
    res.push({ variant, shots });
  }
  await p.close();
  return res;
}
mkdirSync(out, { recursive: true });
for (const m of await frames(false)) m.shots.forEach((s, k) => writeFileSync(`${out}/${m.variant}-${k}.png`, s));
for (const m of await frames(true)) writeFileSync(`${out}/${m.variant}-still.png`, m.shots[0]);
await b.close();
