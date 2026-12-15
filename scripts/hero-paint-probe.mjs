// Measures FCP/LCP with individual hero paint features disabled, to find what delays the first frame.
import { chromium } from 'playwright';
const base = process.env.BASE || 'http://localhost:3300';
const variants = {
  baseline: '',
  noGrain: '#main .rh::before { display: none !important; }',
  noMask: '#main .rh-art { -webkit-mask: none !important; mask: none !important; }',
  noFocus: '.cj-focus { display: none !important; }',
  noBg: '#main .rh { background: #f9eedb !important; }',
  noAnim: '.rh *, .rh { animation: none !important; }',
};
const b = await chromium.launch({ executablePath: process.env.PW_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const only = process.env.ONLY;
for (const [name, css] of Object.entries(variants)) {
  if (only && name !== only) continue;
  const res = [];
  for (let i = 0; i < Number(process.env.RUNS || 3); i++) {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await p.addInitScript((c) => {
      window.__lcp = 0;
      new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__lcp = e.startTime; })).observe({ type: 'largest-contentful-paint', buffered: true });
      if (c) document.addEventListener('readystatechange', () => { if (!document.getElementById('probe')) { const s = document.createElement('style'); s.id = 'probe'; s.textContent = c; (document.head || document.documentElement).append(s); } }, { once: true });
    }, css);
    await p.goto(base + '/', { waitUntil: 'load' });
    await p.waitForTimeout(2500);
    res.push(await p.evaluate(() => [Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime), Math.round(window.__lcp)]));
    await p.close();
  }
  console.log(name.padEnd(9), res.map((r) => `fcp ${r[0]} lcp ${r[1]}`).join(' | '));
}
await b.close();
