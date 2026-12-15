// Verification shots for the UI refinement pass (FAQ states, CTA preview, pills, mobile) into docs/visual-audit/refinement.
// The CTA is hidden until a playlist URL is configured, so it is previewed by inserting the component's exact markup.
import { chromium } from 'playwright';
const base = process.env.BASE || 'http://localhost:3300';
const dir = 'docs/visual-audit/refinement';
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const lum = (c) => { const [r, g, bl] = c.match(/\d+(\.\d+)?/g).slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * bl; };
const ratio = (a, c) => { const [x, y] = [lum(a), lum(c)].sort((m, n) => n - m); return ((x + 0.05) / (y + 0.05)).toFixed(2); };
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1500); // after hydration, so React does not discard the preview node
  // CTA preview
  await p.evaluate(() => {
    const grid = document.querySelector('.st-band .grid.g3');
    grid.insertAdjacentHTML('afterend', `<div class="st-more"><a class="st-more-btn" href="https://www.youtube.com/playlist?list=PLAtQthWXKvxl54AUrDjsxkIKz8PCZF2e8" target="_blank" rel="noopener noreferrer"><svg class="st-yt" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><rect x="1.5" y="4.5" width="21" height="15" rx="4.5" fill="currentColor"></rect><path d="M10 9.2v5.6l4.8-2.8z" fill="#f5e5be"></path></svg>View More Success Stories<span class="sr-only"> on YouTube (opens in a new tab)</span><svg class="arr" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 7h10v10"></path><path d="M7 17 17 7"></path></svg></a></div>`);
  });
  const cta = p.locator('.st-more-btn');
  await cta.scrollIntoViewIfNeeded();
  await p.evaluate(() => window.scrollBy(0, -260));
  await p.waitForTimeout(400);
  const cs = await cta.evaluate((e) => { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return { color: s.color, bg: s.backgroundColor, h: r.height, w: r.width, gapAbove: r.top - document.querySelector('.st-band .grid.g3').getBoundingClientRect().bottom }; });
  console.log(w, 'CTA', JSON.stringify(cs), 'contrast', ratio(cs.color, cs.bg));
  await p.screenshot({ path: `${dir}/cta-preview-${w}.png` });
  await cta.hover(); await p.waitForTimeout(300);
  await p.screenshot({ path: `${dir}/cta-preview-hover-${w}.png` });
  await p.keyboard.press('Tab'); // move focus somewhere predictable
  await cta.focus(); await p.waitForTimeout(200);
  await p.screenshot({ path: `${dir}/cta-preview-focus-${w}.png` });
  // FAQ states (home Accordion)
  const acc = p.locator('#main .acc').first();
  await acc.scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, -120)); await p.waitForTimeout(300);
  await p.screenshot({ path: `${dir}/faq-collapsed-${w}.png` });
  await acc.locator('.acc-btn').nth(1).click(); await p.waitForTimeout(500);
  await acc.locator('.acc-btn').nth(3).hover(); await p.waitForTimeout(300);
  await p.screenshot({ path: `${dir}/faq-open-hover-${w}.png` });
  console.log(w, 'faq aria', await acc.locator('.acc-btn').nth(1).getAttribute('aria-expanded'));
  await p.close();
}
for (const [route, name] of [['/faq', 'faq-page'], ['/industry-expert-trainers', 'pills-experts']]) {
  for (const w of [1440, 390]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
    await p.goto(base + route, { waitUntil: 'load' });
    if (name === 'pills-experts') { await p.waitForTimeout(1500); await p.evaluate(() => [...document.querySelectorAll('.chip-list')].find((e) => e.offsetParent)?.scrollIntoView({ block: 'center' })); await p.evaluate(() => window.scrollBy(0, -200)); }
    else { const l = p.locator('.faq-list').first(); await l.scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, -140)); }
    await p.waitForTimeout(500);
    if (name === 'pills-experts') {
      const pill = await p.evaluate(() => { const li = [...document.querySelectorAll('.chip-list li')].find((e) => e.offsetParent); const s = getComputedStyle(li); return [s.backgroundColor, s.color, s.borderColor, s.cursor, li.textContent]; });
      console.log(w, 'pill', JSON.stringify(pill), 'contrast', ratio(pill[1], pill[0]));
    } else {
      console.log(w, 'faq h3 in summary', await p.locator('.faq-list summary h3').count());
    }
    await p.screenshot({ path: `${dir}/${name}-${w}.png` });
    await p.close();
  }
}
await b.close();
