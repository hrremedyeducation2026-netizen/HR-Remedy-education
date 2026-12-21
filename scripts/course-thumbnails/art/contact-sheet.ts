/** Review aid: tiles rendered thumbnails into one PNG. COLS/W set the grid.
 *  OUT=sheet.png [COLS=3 W=640] npx tsx scripts/course-thumbnails/art/contact-sheet.ts hr-,data   (no argument = all) */
import sharp from 'sharp';
import { readdirSync } from 'node:fs';

async function main() {
  const D = 'apps/web/public/assets/course-thumbs/';
  const pre = (process.argv[2] ?? '').split(',');
  const files = readdirSync(D).filter((f) => pre.some((p) => f.startsWith(p))).sort();
  const cols = Number(process.env.COLS ?? 3), w = Number(process.env.W ?? 640), h = Math.round((w * 9) / 16), rows = Math.ceil(files.length / cols);
  const comps = await Promise.all(files.map(async (f, i) => ({ input: await sharp(D + f).resize(w, h).toBuffer(), left: (i % cols) * w, top: Math.floor(i / cols) * h })));
  await sharp({ create: { width: cols * w, height: rows * h, channels: 3, background: '#ffffff' } }).composite(comps).png().toFile(process.env.OUT!);
  console.log(files.length, 'files');
}
void main();
