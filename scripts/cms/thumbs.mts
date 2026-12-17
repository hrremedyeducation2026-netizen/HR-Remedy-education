/**
 * Page thumbnails for the CMS blueprint (decorative, staff only).
 *   BASE_URL=https://www.hrremedy-india.com npx tsx scripts/cms/thumbs.mts
 * Writes apps/web/public/assets/cms-thumbs/<template>.webp and lib/cms/visual/thumbs.json. Read-only for the website.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { TEMPLATES } from '../../apps/web/src/lib/cms/visual/templates';

const base = process.env.BASE_URL ?? 'http://localhost:3000';
const out = 'apps/web/public/assets/cms-thumbs';
const pages = TEMPLATES.filter((t) => t.binding === 'layout');
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? (process.env.CI ? undefined : 'chrome') });
const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
const done: string[] = [];
const queue = [...pages];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let t = queue.shift(); t; t = queue.shift()) {
      const page = await context.newPage();
      try {
        const r = await page.goto(base + t.route, { waitUntil: 'load', timeout: 45_000 });
        if (!r?.ok()) throw new Error(`status ${r?.status()}`);
        await page.waitForTimeout(800);
        await sharp(await page.screenshot()).resize(256, 160).webp({ quality: 60 }).toFile(`${out}/${t.id}.webp`);
        done.push(t.id);
      } catch (e) {
        console.error(`${t.id}: ${(e as Error).message}`);
      }
      await page.close();
    }
  }),
);
await browser.close();
writeFileSync('apps/web/src/lib/cms/visual/thumbs.json', `${JSON.stringify(done.sort())}\n`);
console.log(`${done.length} of ${pages.length} thumbnails`);
