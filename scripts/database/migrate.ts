/**
 * Idempotent migrations: syncs indexes for every model and applies versioned data migrations once.
 * Applied migration ids are recorded in the `migrations` collection.
 */
import mongoose from 'mongoose';
import { connectDb, disconnectDb, models } from '@hrri/core';

interface Migration {
  id: string;
  up: (db: mongoose.mongo.Db) => Promise<void>;
}

const MIGRATIONS: Migration[] = [
  {
    id: '2026-12-01-normalise-lead-emails',
    up: async (db) => {
      await db.collection('leads').updateMany({ email: { $regex: /[A-Z]/ } }, [{ $set: { email: { $toLower: '$email' } } }]);
    },
  },
  {
    id: '2026-12-01-organizations-default-approval',
    up: async (db) => {
      await db.collection('organizations').updateMany({ approval: { $exists: false } }, { $set: { approval: 'pending' } });
    },
  },
];

export async function migrate() {
  const names = Object.keys(models).filter((k) => typeof (models as any)[k]?.syncIndexes === 'function');
  for (const n of names) await (models as any)[n].syncIndexes();
  const db = mongoose.connection.db!;
  const applied = new Set((await db.collection('migrations').find().toArray()).map((m) => m._id as unknown as string));
  for (const m of MIGRATIONS) {
    if (applied.has(m.id)) continue;
    await m.up(db);
    await db.collection('migrations').insertOne({ _id: m.id as any, appliedAt: new Date() });
    console.log(`[migrate] applied ${m.id}`);
  }
  console.log(`[migrate] indexes synced for ${names.length} models`);
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('scripts/database/migrate.ts')) {
  connectDb()
    .then(migrate)
    .then(disconnectDb)
    .catch(async (err) => {
      console.error('[migrate] failed:', err.message);
      await disconnectDb().catch(() => undefined);
      process.exit(1);
    });
}
