// Reports whether the hero stage is held (data-fit) at given sizes, optionally with enlarged root font size.
import { chromium } from 'playwright';
const base = process.env.BASE || 'http://localhost:3100';
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
for (const [size, font] of [['1774x887', 0], ['1100x600', 0], ['1100x600', 'spacing'], ['1280x720', 'spacing']]) {
  const [w, h] = size.split('x').map(Number);
  const p = await b.newPage({ viewport: { width: w, height: h } });
  if (font) await p.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }'; document.head.append(st); }));
  await p.goto(base + '/', { waitUntil: 'load' });
  await p.waitForTimeout(2500);
  await p.evaluate(() => window.dispatchEvent(new Event('resize')));
  await p.waitForTimeout(600);
  const r = await p.evaluate(() => { const s = document.querySelector('.rh'); const st = s.querySelector('.rh-stage'); return { fit: 'fit' in s.dataset, live: s.querySelector('.cj')?.hasAttribute('data-live'), stage: st.scrollHeight, vh: innerHeight, runway: s.querySelector('.rh-runway').offsetHeight, pos: getComputedStyle(st).position }; });
  console.log(size, font || '', JSON.stringify(r));
  await p.close();
}
await b.close();
