import { connectDb, disconnectDb, env, logger, publishDue, runOne } from '@hrri/core';
// Importing the services registers their job handlers (email.send, web.revalidate).
import '@hrri/core';

/**
 * Background worker:
 *  - drains the durable Mongo job queue (emails, revalidation), with retries and backoff
 *  - publishes scheduled content every minute
 * Several workers can run safely: jobs are leased atomically.
 */
let stopping = false;

async function loop() {
  const poll = env().JOB_POLL_MS;
  let lastPublish = 0;
  while (!stopping) {
    try {
      let worked = 0;
      while (!stopping && worked < 50 && (await runOne())) worked++;
      if (Date.now() - lastPublish > 60_000) {
        const n = await publishDue();
        if (n) logger.info({ n }, 'scheduled content published');
        lastPublish = Date.now();
      }
      if (!worked) await new Promise((r) => setTimeout(r, poll));
    } catch (err: any) {
      logger.error({ err: err?.message }, 'worker loop error');
      await new Promise((r) => setTimeout(r, poll * 3));
    }
  }
}

async function main() {
  await connectDb();
  logger.info({ emailProvider: env().EMAIL_PROVIDER }, 'worker started');
  const stop = async () => {
    stopping = true;
    setTimeout(async () => {
      await disconnectDb();
      process.exit(0);
    }, 500);
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
  await loop();
}

main().catch((err) => {
  logger.fatal({ err: err.message }, 'worker failed to start');
  process.exit(1);
});
