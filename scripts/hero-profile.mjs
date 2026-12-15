// CPU profile of a throttled wheel scroll through the hero; prints top self-time functions.
import { chromium } from 'playwright';
const base = process.env.BASE || 'http://localhost:3300';
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const cdp = await p.context().newCDPSession(p);
await p.goto(base + '/', { waitUntil: 'load' });
await p.waitForTimeout(2500);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await cdp.send('Profiler.enable');
await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
await cdp.send('Profiler.start');
await p.mouse.move(1000, 450);
for (let i = 0; i < 10; i++) { await p.mouse.wheel(0, 55); await p.waitForTimeout(120); }
for (let i = 0; i < 10; i++) { await p.mouse.wheel(0, -55); await p.waitForTimeout(120); }
const { profile } = await cdp.send('Profiler.stop');
const self = new Map();
const dt = profile.timeDeltas; const byId = new Map(profile.nodes.map((n) => [n.id, n]));
const hits = new Map(); profile.samples.forEach((id, i) => hits.set(id, (hits.get(id) || 0) + (dt[i] || 0)));
let total = 0;
for (const [id, t] of hits) { const n = byId.get(id); const f = n.callFrame; const key = `${f.functionName || '(anon)'} ${f.url.split('/').pop()}:${f.lineNumber}:${f.columnNumber}`; self.set(key, (self.get(key) || 0) + t); total += t; }
[...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 22).forEach(([k, t]) => console.log(`${(t / 1000).toFixed(0).padStart(6)}ms  ${(100 * t / total).toFixed(1).padStart(5)}%  ${k}`));
console.log('total sampled', (total / 1000).toFixed(0), 'ms');
await b.close();
