// Scroll frame pacing through the hero under 4x CPU throttle, with individual layers disabled.
import { chromium } from 'playwright';
const base = process.env.BASE || 'http://localhost:3300';
const variants = {
  baseline: '',
  noGold: '.cj-gold { display: none !important; }',
  noSvg: '.cj-fx { display: none !important; }',
  noFocus: '.cj-focus { display: none !important; }',
  noMask: '#main .rh-art { -webkit-mask: none !important; mask: none !important; }',
  noGrain: '#main .rh::before { display: none !important; }',
  reduce: 'REDUCE',
  bare: '.cj-gold, .cj-fx, .cj-focus, #main .rh::before { display: none !important; } #main .rh-art { -webkit-mask: none !important; mask: none !important; }',
};
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: process.env.GPU ? ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--enable-zero-copy'] : [] });
for (const [name, css] of Object.entries(variants)) {
  if (process.env.ONLY && !process.env.ONLY.split(',').includes(name)) continue;
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: css === 'REDUCE' ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage();
  const cdp = await p.context().newCDPSession(p);
  await p.goto(base + '/', { waitUntil: 'load' });
  if (css && css !== 'REDUCE') await p.addStyleTag({ content: css });
  await p.waitForTimeout(2500);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.mouse.move(1000, 450);
  await p.evaluate(() => { window.__f = []; let last = performance.now(); const tick = (t) => { window.__f.push(t - last); last = t; if (window.__f.length < 300) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  for (let i = 0; i < 10; i++) { await p.mouse.wheel(0, 55); await p.waitForTimeout(120); }
  for (let i = 0; i < 10; i++) { await p.mouse.wheel(0, -55); await p.waitForTimeout(120); }
  await p.waitForTimeout(800);
  const r = await p.evaluate(() => { const f = window.__f.slice(3).sort((a, b) => a - b); return [f.length, f[Math.floor(f.length / 2)], f[Math.floor(f.length * 0.95)]]; });
  console.log(name.padEnd(9), `frames ${r[0]}  p50 ${r[1].toFixed(1)}ms  p95 ${r[2].toFixed(1)}ms`);
  await ctx.close();
}
await b.close();
