// Starts a project-local MongoDB (replica set of one, persistent data in ./.data/mongo) for development.
// The MongoDB binary is downloaded once by mongodb-memory-server into its cache. Docker users can instead
// run `docker compose -f infrastructure/docker-compose.yml up -d mongo`.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MongoMemoryReplSet } from 'mongodb-memory-server';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const dbPath = path.join(root, '.data', 'mongo');
mkdirSync(dbPath, { recursive: true });
const port = Number(process.env.LOCAL_MONGO_PORT ?? 27017);

const replSet = await MongoMemoryReplSet.create({
  replSet: { count: 1, name: 'rs0', storageEngine: 'wiredTiger' },
  instanceOpts: [{ port, dbPath, ip: '127.0.0.1' }],
  binary: { version: process.env.MONGOMS_VERSION ?? '8.0.4' },
});
await replSet.waitUntilRunning();
console.log(`[mongo] running at mongodb://127.0.0.1:${port}/ (replica set rs0) — data in .data/mongo`);
console.log('[mongo] press Ctrl+C to stop');

const stop = async () => {
  await replSet.stop({ doCleanup: false, force: false });
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
setInterval(() => {}, 1 << 30);
