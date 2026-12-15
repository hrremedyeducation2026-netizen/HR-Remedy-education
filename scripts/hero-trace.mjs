// Timeline trace of a 4x-throttled wheel scroll through the hero; sums main-thread time by event name.
import { chromium } from 'playwright';
const base = process.env.BASE || 'http://localhost:3300';
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
const cdp = await ctx.newCDPSession(p);
await p.goto(base + '/', { waitUntil: 'load' });
if (process.env.CSS) await p.addStyleTag({ content: process.env.CSS });
if (process.env.DROP) console.log('dropped rules', await p.evaluate((needle) => { let n = 0; const walk = (rules) => { for (const r of [...rules]) { if (r.selectorText?.includes(needle)) { r.selectorText = r.selectorText.split(',').filter((x) => !x.includes(needle)).join(',') || ':not(*)'; n++; } if (r.cssRules) walk(r.cssRules); } }; for (const sh of document.styleSheets) { try { walk(sh.cssRules); } catch {} } return n; }, process.env.DROP));
await p.waitForTimeout(2500);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
const events = [];
cdp.on('Tracing.dataCollected', (d) => events.push(...d.value));
const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r));
await cdp.send('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline,disabled-by-default-devtools.timeline.invalidationTracking', transferMode: 'ReportEvents' });
await p.mouse.move(1000, 450);
for (let i = 0; i < 10; i++) { await p.mouse.wheel(0, 55); await p.waitForTimeout(120); }
for (let i = 0; i < 10; i++) { await p.mouse.wheel(0, -55); await p.waitForTimeout(120); }
await cdp.send('Tracing.end');
await done;
const main = events.find((e) => e.name === 'TracingStartedInBrowser') ? null : null;
const sums = new Map(); const counts = new Map();
for (const e of events) if (e.ph === 'X' && e.dur) { sums.set(e.name, (sums.get(e.name) || 0) + e.dur); counts.set(e.name, (counts.get(e.name) || 0) + 1); }
const pick = ['UpdateLayoutTree', 'RecalculateStyles', 'Layout', 'Paint', 'PaintImage', 'RasterTask', 'CompositeLayers', 'UpdateLayer', 'UpdateLayerTree', 'PrePaint', 'Layerize', 'FunctionCall', 'EvaluateScript', 'FireAnimationFrame', 'HitTest', 'ScrollLayer', 'Decode Image', 'ImageDecodeTask', 'GPUTask', 'ParseHTML', 'TimerFire', 'EventDispatch', 'Commit'];
[...sums.entries()].filter(([k]) => pick.includes(k)).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => console.log(`${(v / 1000).toFixed(0).padStart(6)}ms  x${String(counts.get(k)).padEnd(5)} ${k}`));
// Largest style recalcs: element counts.
const st = events.filter((e) => e.name === 'UpdateLayoutTree' && e.args?.elementCount).map((e) => e.args.elementCount);
if (st.length) console.log('style recalc elementCount: max', Math.max(...st), 'median', st.sort((a, b) => a - b)[Math.floor(st.length / 2)], 'n', st.length);
const ul = events.filter((e) => e.name === 'UpdateLayoutTree' && e.dur);
const bucket = new Map();
for (const e of ul) { const n = e.args?.elementCount ?? -1; const k = n < 0 ? 'n/a' : n < 10 ? '<10' : n < 100 ? '<100' : n < 1000 ? '<1000' : '1000+'; const v = bucket.get(k) || [0, 0]; v[0] += e.dur; v[1]++; bucket.set(k, v); }
console.log('recalc by size', JSON.stringify([...bucket].map(([k, v]) => [k, Math.round(v[0] / 1000) + 'ms', v[1]])));
const inv = new Map();
for (const e of events) if (/Invalidat|ScheduleStyle/.test(e.name)) { const r = e.args?.data?.reason || e.args?.data?.invalidationList?.[0]?.classes?.join(',') || e.args?.data?.changedClass || e.args?.data?.changedAttribute || e.args?.data?.nodeName || ''; const k = e.name + ' ' + String(r).slice(0, 60); inv.set(k, (inv.get(k) || 0) + 1); }
[...inv].sort((a, b) => b[1] - a[1]).slice(0, 14).forEach(([k, v]) => console.log(String(v).padStart(5), k));
if (process.env.VERBOSE) for (const e of events) if (e.name === 'ScheduleStyleInvalidationTracking' || (e.name === 'StyleInvalidatorInvalidationTracking' && /subtree/.test(e.args?.data?.reason || ''))) console.log('INV', e.name.slice(0, 20), JSON.stringify(e.args.data).slice(0, 260));
await b.close();
