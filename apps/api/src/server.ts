import { connectDb, disconnectDb, env, logger } from '@hrri/core';
import { createApp } from './app';

async function main() {
  const e = env(); // validates configuration (and refuses unsafe production settings) before anything starts
  await connectDb();
  const app = createApp();
  const server = app.listen(e.API_PORT, () => logger.info({ port: e.API_PORT, env: e.APP_ENV, emailProvider: e.EMAIL_PROVIDER, paymentProvider: e.PAYMENT_PROVIDER }, 'API listening'));
  const shutdown = (signal: string) => {
    logger.info({ signal }, 'shutting down');
    server.close(async () => {
      await disconnectDb();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((err) => {
  logger.fatal({ err: err.message }, 'API failed to start');
  process.exit(1);
});
