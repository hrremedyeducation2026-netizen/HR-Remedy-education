/**
 * Verifies the finished artwork: every delivered file is a 1280x720 WebP of at most 120 KB with alt text, no two are
 * byte-identical or near-identical (perceptual hash, so a crop or recolour of one drawing is caught), and nothing
 * is marked ready unless its file exists. Exit 1 on any problem.
 *   npx tsx scripts/course-thumbnails/verify.ts
 */
import { checkAll } from './verify-lib';

async function main() {
  const { map, results, missing, closest, delivered } = await checkAll();
  let bad = 0;
  for (const r of results) for (const p of r.problems) { console.error(`${r.key}: ${p}`); bad++; }
  const ready = Object.values(map).filter((v) => v.ready).length;
  console.log(`${Object.keys(map).length} mapped, ${delivered} delivered, ${ready} ready, ${missing.length} not delivered yet, ${bad} problems` + (delivered > 1 ? `; closest pair ${closest.a} / ${closest.b} (distance ${closest.d})` : ''));
  process.exit(bad ? 1 : 0);
}
void main();
