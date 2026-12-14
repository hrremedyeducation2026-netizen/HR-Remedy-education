import { MongoMemoryReplSet } from 'mongodb-memory-server';

/** One throw-away replica set for the whole run (transactions need a replica set). Never touches .data/mongo. */
let replSet: MongoMemoryReplSet | undefined;

export async function setup() {
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: 'wiredTiger' }, binary: { version: process.env.MONGOMS_VERSION ?? '8.0.4' } });
  await replSet.waitUntilRunning();
  process.env.TEST_MONGO_BASE_URI = replSet.getUri();
}

export async function teardown() {
  await replSet?.stop();
}
