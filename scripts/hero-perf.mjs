// Local performance probe for the homepage hero: LCP, CLS, bytes, long tasks and frame pacing while the
// Career Journey scrubs. Usage: node scripts/hero-perf.mjs [baseUrl] [WxH] [--throttle]
// --throttle: 4x CPU slowdown + ~10 Mbps / 40 ms network (a mid-range phone on 4G, roughly).
import { chromium } from 'playwright';

const [base = 'http://localhost:3200', size = '1440x900', flag] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const browser = await chromium.launch({ executablePath: process.env.PW_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 800, hasTouch: w < 800 });
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
if (flag === '--throttle') {
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: (10 * 1024 * 1024) / 8, uploadThroughput: (5 * 1024 * 1024) / 8 });
}
await page.addInitScript(() => {
  window.__perf = { lcp: 0, lcpEl: '', cls: 0, long: 0 };
  new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__perf.lcp = e.startTime; window.__perf.lcpEl = (e.element?.tagName ?? '') + '.' + (e.element?.className?.toString?.() ?? ''); })).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__perf.cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
  new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__perf.long += e.duration - 50; })).observe({ type: 'longtask', buffered: true });
});
const bytes = { total: 0, js: 0, img: 0, font: 0 };
page.on('response', async (r) => {
  try {
    const len = Number((await r.headerValue('content-length')) ?? 0) || (await r.body()).length;
    bytes.total += len;
    const t = r.request().resourceType();
    if (t === 'script') bytes.js += len;
    else if (t === 'image') bytes.img += len;
    else if (t === 'font') bytes.font += len;
  } catch {}
});
const t0 = Date.now();
await page.goto(base + '/', { waitUntil: 'load', timeout: 120000 });
const loadMs = Date.now() - t0;
await page.waitForTimeout(3000);
// Frame pacing while scrolling through the journey with the wheel.
await page.mouse.move(w * 0.7, h * 0.5);
await page.evaluate(() => { window.__frames = []; let last = performance.now(); const tick = (t) => { window.__frames.push(t - last); last = t; if (window.__frames.length < 400) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, 60); await page.waitForTimeout(110); }
for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, -60); await page.waitForTimeout(110); }
await page.waitForTimeout(1200);
const r = await page.evaluate(() => {
  const f = window.__frames.slice(5).sort((a, b) => a - b);
  const pct = (p) => f[Math.min(f.length - 1, Math.floor(f.length * p))];
  return { ...window.__perf, frames: f.length, p50: pct(0.5), p95: pct(0.95), over33: f.filter((x) => x > 33.4).length, live: document.querySelector('.cj')?.hasAttribute('data-live') };
});
const kb = (n) => Math.round(n / 1024);
console.log(JSON.stringify({ size, throttle: flag === '--throttle', loadMs, lcpMs: Math.round(r.lcp), lcpEl: r.lcpEl, cls: +r.cls.toFixed(4), longTaskMs: Math.round(r.long), kb: { total: kb(bytes.total), js: kb(bytes.js), img: kb(bytes.img), font: kb(bytes.font) }, scrollFrames: { n: r.frames, p50: +r.p50.toFixed(1), p95: +r.p95.toFixed(1), over33ms: r.over33 }, live: r.live }));
await browser.close();
