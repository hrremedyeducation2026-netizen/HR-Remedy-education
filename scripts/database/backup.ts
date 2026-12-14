/**
 * Logical backup without external tools: every collection → backups/<timestamp>/<collection>.jsonl (Extended JSON).
 * For production use managed snapshots (Atlas) or mongodump; this is for local/staging safety nets.
 */
import { createWriteStream, mkdirSync } from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import { EJSON } from 'bson';
import { connectDb, disconnectDb } from '@hrri/core';

async function main() {
  await connectDb();
  const db = mongoose.connection.db!;
  const dir = path.resolve('backups', new Date().toISOString().replace(/[:.]/g, '-'));
  mkdirSync(dir, { recursive: true });
  const cols = await db.listCollections({}, { nameOnly: true }).toArray();
  for (const c of cols) {
    const out = createWriteStream(path.join(dir, `${c.name}.jsonl`));
    let n = 0;
    for await (const doc of db.collection(c.name).find()) {
      out.write(EJSON.stringify(doc, { relaxed: false }) + '\n');
      n++;
    }
    await new Promise((r) => out.end(r));
    console.log(`[backup] ${c.name}: ${n}`);
  }
  console.log(`[backup] written to ${dir}`);
  await disconnectDb();
}
main().catch(async (e) => {
  console.error('[backup] failed:', e.message);
  await disconnectDb().catch(() => undefined);
  process.exit(1);
});
