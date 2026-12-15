// Screenshots of the hero facts and the paths band at a given width (for the a11y follow-up checks).
import { chromium } from 'playwright';
const [out = 'docs/visual-audit/ribbon-wip', ...sizes] = process.argv.slice(2);
const base = process.env.BASE || 'http://localhost:3100';
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
for (const size of sizes.length ? sizes : ['320x700', '1440x900']) {
  const [w, h] = size.split('x').map(Number);
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await p.goto(base + '/', { waitUntil: 'load' });
  await p.waitForTimeout(1500);
  for (const [sel, name] of [['.rh-facts', 'facts'], ['.paths-band', 'paths']]) {
    const r = await p.evaluate((q) => { const e = document.querySelector(q); if (!e) return null; const b = e.getBoundingClientRect(); return { y: b.top + scrollY, h: b.height }; }, sel);
    if (!r) continue;
    await p.screenshot({ path: `${out}/${name}-${size}.png`, fullPage: true, clip: { x: 0, y: Math.max(0, r.y - 20), width: w, height: Math.min(h, r.h + 40) } });
  }
  const h2 = await p.evaluate(() => [...document.querySelectorAll('h1, h2')].slice(0, 4).map((e) => `${e.tagName}: ${e.textContent.trim().slice(0, 50)}`));
  const fact = await p.evaluate(() => document.querySelector('.rh-facts li')?.innerText.replace(/\n/g, ' / '));
  console.log(size, JSON.stringify({ h2, fact }));
  await p.close();
}
await b.close();
