/**
 * Sets "ready": true in packages/content/data/course-thumbnails.json for every programme whose file passes verify-lib.
 * A file with any problem is set (or left) not ready. It never marks a missing file ready.
 *   npx tsx scripts/course-thumbnails/mark-ready.ts
 */
import { writeFileSync } from 'node:fs';
import { checkAll, MAP_FILE } from './verify-lib';

async function main() {
  const { map, results, missing } = await checkAll();
  let on = 0, off = 0;
  for (const r of results) {
    const good = !missing.includes(r.key) && r.problems.length === 0;
    if (good !== map[r.key].ready) good ? on++ : off++;
    map[r.key].ready = good;
  }
  writeFileSync(MAP_FILE, JSON.stringify(map, null, 2) + '\n');
  console.log(`ready: ${Object.values(map).filter((v) => v.ready).length} of ${Object.keys(map).length} (newly ready ${on}, newly not ready ${off})`);
}
void main();
