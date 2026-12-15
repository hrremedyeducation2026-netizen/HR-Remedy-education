// Computed colours of every "Check My Industry Readiness" control at rest, hover, focus and press.
// Usage: node scripts/cta-probe.mjs [outDir]   (BASE env, default http://localhost:3300)
import { chromium } from 'playwright';
const base = process.env.BASE || 'http://localhost:3300';
const out = process.argv[2];
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto(base + '/', { waitUntil: 'networkidle' });
await p.waitForTimeout(1200);
const all = p.getByText('Check My Industry Readiness', { exact: true });
const n = await all.count();
const read = (l) => l.evaluate((e) => { const el = e.closest('a,button'); const s = getComputedStyle(el); const svg = el.querySelector('svg'); const sv = svg && getComputedStyle(svg); const sec = el.closest('[data-surface]'); return { cls: el.className, surface: sec?.dataset.surface, color: s.color, bg: s.backgroundColor, bgImg: s.backgroundImage.slice(0, 40), border: s.borderColor, shadow: s.boxShadow.slice(0, 60), svg: sv && [sv.color, sv.stroke, sv.fill] }; });
for (let i = 0; i < n; i++) {
  const l = all.nth(i);
  await l.scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
  console.log('#' + i, 'rest ', JSON.stringify(await read(l)));
  await l.hover(); await p.waitForTimeout(600);
  console.log('#' + i, 'hover', JSON.stringify(await read(l)));
  if (out) await p.screenshot({ path: `${out}/readiness-${i}-hover.png`, clip: await l.evaluate((e) => { const r = e.closest('a,button').getBoundingClientRect(); return { x: r.x - 40, y: r.y - 30, width: r.width + 80, height: r.height + 60 }; }) });
  await p.mouse.move(5, 5); await p.waitForTimeout(500);
  await l.evaluate((e) => e.closest('a,button').focus()); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab'); await p.waitForTimeout(400);
  console.log('#' + i, 'focus', JSON.stringify(await read(l)));
  if (out) await p.screenshot({ path: `${out}/readiness-${i}-focus.png`, clip: await l.evaluate((e) => { const r = e.closest('a,button').getBoundingClientRect(); return { x: r.x - 40, y: r.y - 30, width: r.width + 80, height: r.height + 60 }; }) });
}
await b.close();
