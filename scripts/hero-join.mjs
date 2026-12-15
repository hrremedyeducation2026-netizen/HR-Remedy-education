// Tight crops of the hero's lower edge (artwork tail, contact shadow and the start of the next section) at several
// widths, at the hero's resting state. Usage: node scripts/hero-join.mjs <outDir> [WxH ...] (BASE env, default 3300)
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const [dir, ...sz] = process.argv.slice(2);
const sizes = sz.length ? sz : ['1920x1080', '1440x900', '1366x768'];
const base = process.env.BASE || 'http://localhost:3300';
mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
for (const s of sizes) {
  const [w, h] = s.split('x').map(Number);
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1500);
  const info = await p.evaluate(() => {
    const art = document.querySelector('.rh-art').getBoundingClientRect();
    const sec = document.querySelector('.rh').getBoundingClientRect();
    const next = document.querySelector('.rh').nextElementSibling.getBoundingClientRect();
    return { art: [art.left, art.top, art.width, art.height].map(Math.round), heroBottom: Math.round(sec.bottom), nextTop: Math.round(next.top) };
  });
  console.log(s, JSON.stringify(info));
  const y0 = Math.max(0, info.art[1] + info.art[3] - 260);
  await p.screenshot({ path: `${dir}/join-${w}.png`, clip: { x: 0, y: y0, width: w, height: Math.min(h - y0, info.nextTop - y0 + 60) } });
  await p.screenshot({ path: `${dir}/hero-${w}.png` });
  await p.close();
}
await b.close();
