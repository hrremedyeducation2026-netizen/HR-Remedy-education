import { chromium } from 'playwright';
const [out, ...sizes] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: process.env.PW_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--use-gl=angle','--ignore-gpu-blocklist'] });
for (const s of sizes) {
  const [w,h] = s.split('x').map(Number);
  const p = await b.newPage({ viewport: { width: w, height: h } });
  const errs = [];
  p.on('console', m => m.type()==='error' && errs.push(m.text().slice(0,200)));
  p.on('pageerror', e => errs.push(String(e).slice(0,200)));
  await p.goto((process.env.BASE || 'http://localhost:3100') + '/', { waitUntil: 'networkidle', timeout: 120000 });
  await p.waitForTimeout(2500);
  await p.screenshot({ path: `${out}/home-${w}x${h}.png` });
  console.log(s, JSON.stringify(errs));
  await p.close();
}
await b.close();
