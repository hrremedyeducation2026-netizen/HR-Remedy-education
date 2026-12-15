// Screenshots of each section that holds a paper accent (and the FAQ/CTA states), at one width.
// Usage: node scripts/accent-shots.mjs <outDir> [WxH] [route: home | training/hr ...] [reduce|motion]
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const [dir, size = '1440x900', route = 'home', mode = 'motion'] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const base = process.env.BASE || 'http://localhost:3100';
mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: mode === 'reduce' ? 'reduce' : 'no-preference' });
const errs = [];
p.on('pageerror', (e) => errs.push(String(e)));
p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
await p.goto(base + (route === 'home' ? '/' : '/' + route), { waitUntil: 'load' });
await p.waitForTimeout(1200);
const targets = await p.evaluate(() =>
  [...document.querySelectorAll('.paper-accent, .st-more, .faq-list, #main .acc')].map((el) => {
    const s = el.closest('section, header') || el;
    const r = el.getBoundingClientRect();
    return { name: el.dataset.variant || el.className.split(' ')[0], top: s.getBoundingClientRect().top + scrollY, visible: r.width > 0 && getComputedStyle(el).display !== 'none', w: Math.round(r.width), h: Math.round(r.height) };
  }),
);
console.log(JSON.stringify(targets));
for (const t of targets) {
  if (!t.visible) continue;
  await p.evaluate((y) => window.scrollTo(0, Math.max(0, y - 40)), t.top);
  await p.waitForTimeout(1300);
  await p.screenshot({ path: `${dir}/${route.replace(/\//g, '_')}-${w}-${t.name}.png` });
}
// Accents must not overlap text or controls: report any intersection with text/links/buttons/inputs.
const overlaps = await p.evaluate(() => {
  const out = [];
  for (const a of document.querySelectorAll('.paper-accent')) {
    const r = a.querySelector('.pa-svg')?.getBoundingClientRect();
    if (!r || !r.width) continue;
    for (const el of a.closest('section, header')?.querySelectorAll('h1,h2,h3,p,a,button,input,select,label,li') ?? []) {
      if (a.contains(el)) continue;
      const q = el.getBoundingClientRect();
      if (q.width && r.left < q.right - 2 && r.right > q.left + 2 && r.top < q.bottom - 2 && r.bottom > q.top + 2) out.push(`${a.dataset.variant} x ${el.tagName}.${el.className}`.slice(0, 90));
    }
  }
  return out;
});
console.log('overlaps', JSON.stringify(overlaps), 'errors', JSON.stringify(errs.slice(0, 5)));
await b.close();
