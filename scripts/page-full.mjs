// Full-page screenshot plus the vertical position of each <section> (for placing decorative accents).
// Usage: node scripts/page-full.mjs <out.png> [route: home | training/hr | faq ...] [WxH]   (BASE env, default http://localhost:3100; reduced motion)
import { chromium } from 'playwright';
const [out, route = 'home', size = '1440x900'] = process.argv.slice(2);
const path = route === 'home' ? '/' : '/' + route.replace(/^\//, '');
const [w, h] = size.split('x').map(Number);
const base = process.env.BASE || 'http://localhost:3100';
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
await p.goto(base + path, { waitUntil: 'load' });
for (let y = 0; y < 30000; y += 700) { await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.evaluate(() => window.scrollTo(0, 0));
await p.waitForTimeout(800);
const secs = await p.evaluate(() => [...document.querySelectorAll('#main > section, #main > div[data-surface] > section, #main > div[data-surface]')].map((s) => { const r = s.getBoundingClientRect(); const hd = s.querySelector('h2,h1'); return `${Math.round(r.top + scrollY)}-${Math.round(r.bottom + scrollY)} ${s.className || s.tagName} [${s.dataset.surface || ''}] ${hd ? hd.textContent.trim().slice(0, 40) : ''}`; }));
console.log(secs.join('\n'));
await p.screenshot({ path: out, fullPage: true });
await b.close();
