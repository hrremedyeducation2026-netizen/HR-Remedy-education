/**
 * npm run db:seed            → verified content (categories, programmes, pages, articles, organisations)
 * npm run db:seed -- --dev   → also local demo accounts and clearly-labelled test batches (refused in production)
 * npm run db:seed -- --force → overwrite CMS-edited content with the repository version
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectDb, disconnectDb, env, seedContent, seedDevData } from '@hrri/core';
import { migrate } from './migrate';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = new Set(process.argv.slice(2));

async function main() {
  await connectDb();
  await migrate();
  const content = await seedContent({ force: args.has('--force') });
  console.log('[seed] content:', content);
  if (args.has('--dev') || (env().APP_ENV === 'local' && !args.has('--no-dev'))) {
    const dev = await seedDevData(root);
    console.log(`[seed] dev data: ${dev.users} demo accounts, ${dev.batches} test batches. Credentials written to ${path.relative(root, dev.credentialsFile)}`);
  }
  await disconnectDb();
}
main().catch(async (err) => {
  console.error('[seed] failed:', err.message);
  await disconnectDb().catch(() => undefined);
  process.exit(1);
});
