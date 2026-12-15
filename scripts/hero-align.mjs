// Measures hero alignment: bottom of the "Live sessions across India" glyphs vs the sculpture's solid bottom (tail tip),
// the artwork box against the stage/header, and the horizontal gap between the copy and the artwork.
// Usage: node scripts/hero-align.mjs [WxH ...]   (BASE env, default http://localhost:3100)
import { chromium } from 'playwright';
const base = process.env.BASE || 'http://localhost:3100';
const sizes = process.argv.slice(2).length ? process.argv.slice(2) : ['1280x720', '1366x768', '1440x900', '1536x864', '1920x1080', '2560x1440'];
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
for (const size of sizes) {
  const [w, h] = size.split('x').map(Number);
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await p.goto(base + '/', { waitUntil: 'load' });
  await p.waitForTimeout(1200);
  const r = await p.evaluate(() => {
    const glyphBottom = (el) => { const rg = document.createRange(); rg.selectNodeContents(el); const rs = [...rg.getClientRects()]; return Math.max(...rs.map((x) => x.bottom)); };
    const india = document.querySelector('.rh-facts li:last-child .rh-fact-card > span');
    const art = document.querySelector('.rh-art').getBoundingClientRect();
    const eyebrow = document.querySelector('.rh-brand').getBoundingClientRect();
    const hdr = document.querySelector('.hdr').getBoundingClientRect();
    const section = document.querySelector('.rh').getBoundingClientRect();
    const rightOf = (sel) => Math.max(...[...document.querySelectorAll(sel)].map((e) => { const rg = document.createRange(); rg.selectNodeContents(e); return Math.max(...[...rg.getClientRects()].map((x) => x.right)); }));
    const solidBottom = art.top + art.height * (823 / 865);
    return {
      indiaBottom: Math.round(glyphBottom(india)), solidBottom: Math.round(solidBottom), delta: Math.round(solidBottom - glyphBottom(india)),
      art: [Math.round(art.left), Math.round(art.top), Math.round(art.width), Math.round(art.height)], brandTop: Math.round(eyebrow.top), hdrBottom: Math.round(hdr.bottom),
      sectionBottom: Math.round(section.bottom), artBottomInSection: Math.round(section.bottom - art.bottom),
      gap: { lede: Math.round(art.left - rightOf('.rh-lede')), ctas: Math.round(art.left - rightOf('.rh-ctas a')), facts: Math.round(art.left - rightOf('.rh-facts li')) },
      titleLines: document.querySelectorAll('.rh-line').length, titleHeight: Math.round(document.querySelector('.rh-title').getBoundingClientRect().height),
      overflowX: document.documentElement.scrollWidth > innerWidth,
    };
  });
  console.log(size.padEnd(10), JSON.stringify(r));
  await p.close();
}
await b.close();
