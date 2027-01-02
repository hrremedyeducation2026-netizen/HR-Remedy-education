/**
 * Lab measurement of Largest Contentful Paint, layout shift, blocking time and page weight, on a slowed-down phone profile
 * (4x slower processor, 1.6 Mbit/s, 150 ms round trip). Lab values only: real visitors are measured by Search Console and CrUX.
 *   npm run seo:performance -- --base http://localhost:3200 [--paths /,/training] [--runs 3] [--json C:/private/vitals.json]
 * Exits with 1 when the median of a page misses a "good" limit for layout shift, or LCP is above 4 seconds.
 */
import { writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const arg = (k, d) => (process.argv.includes(`--${k}`) ? process.argv[process.argv.indexOf(`--${k}`) + 1] : d);
const base = arg('base', 'http://localhost:3200').replace(/\/$/, '');
const paths = arg('paths', '/,/training,/hr-training-institute-pune,/practical-hr-training,/clinical-research-course-pune,/blog').split(',');
const runs = Number(arg('runs', 3));
const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];

const browser = await chromium.launch();
async function measure(path) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  let bytes = 0;
  cdp.on('Network.loadingFinished', (e) => (bytes += e.encodedDataLength));
  await page.addInitScript(() => {
    const v = (window.__v = { lcp: 0, cls: 0, tbt: 0 });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (v.lcp = e.startTime))).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => e.hadRecentInput || (v.cls += e.value))).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (v.tbt += Math.max(0, e.duration - 50)))).observe({ type: 'longtask', buffered: true });
  });
  await page.goto(base + path, { waitUntil: 'load', timeout: 60_000 });
  await page.waitForTimeout(2500);
  const v = await page.evaluate(() => ({ ...window.__v, ttfb: performance.getEntriesByType('navigation')[0].responseStart }));
  await context.close();
  return { ...v, kb: bytes / 1024 };
}

const rows = [];
for (const path of paths) {
  const r = [];
  for (let i = 0; i < runs; i++) r.push(await measure(path));
  const m = Object.fromEntries(Object.keys(r[0]).map((k) => [k, median(r.map((x) => x[k]))]));
  rows.push({ path, ...m });
  console.log(`${path.padEnd(34)} LCP ${(m.lcp / 1000).toFixed(2)} s  CLS ${m.cls.toFixed(3)}  TBT ${Math.round(m.tbt)} ms  TTFB ${Math.round(m.ttfb)} ms  ${Math.round(m.kb)} KB`);
}
await browser.close();
if (arg('json')) writeFileSync(arg('json'), JSON.stringify({ base, runs, checkedAt: new Date().toISOString(), rows }, null, 1));
process.exitCode = rows.some((r) => r.cls > 0.1 || r.lcp > 4000) ? 1 : 0;
