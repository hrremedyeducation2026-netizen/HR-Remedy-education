/**
 * Restore a backup made by backup.ts:  npm run db:restore -- backups/<timestamp> [--drop]
 * Refuses to run against production unless --i-understand is passed.
 */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import { EJSON } from 'bson';
import { connectDb, disconnectDb, env } from '@hrri/core';

async function main() {
  const [dirArg, ...flags] = process.argv.slice(2);
  if (!dirArg) throw new Error('Usage: npm run db:restore -- backups/<timestamp> [--drop]');
  if (env().APP_ENV === 'production' && !flags.includes('--i-understand')) throw new Error('Refusing to restore into production without --i-understand');
  await connectDb();
  const db = mongoose.connection.db!;
  const dir = path.resolve(dirArg);
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.jsonl'))) {
    const name = file.replace(/\.jsonl$/, '');
    const docs = readFileSync(path.join(dir, file), 'utf8').split('\n').filter(Boolean).map((l) => EJSON.parse(l, { relaxed: false }) as any);
    if (flags.includes('--drop')) await db.collection(name).deleteMany({});
    if (docs.length) await db.collection(name).bulkWrite(docs.map((d) => ({ replaceOne: { filter: { _id: d._id }, replacement: d, upsert: true } })));
    console.log(`[restore] ${name}: ${docs.length}`);
  }
  await disconnectDb();
}
main().catch(async (e) => {
  console.error('[restore] failed:', e.message);
  await disconnectDb().catch(() => undefined);
  process.exit(1);
});
