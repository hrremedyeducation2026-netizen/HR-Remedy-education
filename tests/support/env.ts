import { mkdtempSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Set before any @hrri/core import so the root .env (loaded with dotenv, no override) cannot leak in.
process.env.NODE_ENV = 'test';
process.env.APP_ENV = 'local';
process.env.LOG_LEVEL = 'fatal';
process.env.PAYMENT_PROVIDER = 'mock';
process.env.EMAIL_PROVIDER = 'capture';
process.env.SITE_URL = 'http://localhost:3000';
process.env.CORS_ORIGINS = 'http://localhost:3000';
process.env.GST_RATE = '0.18';
process.env.FEES_GST_INCLUSIVE = 'false';
const tmp = mkdtempSync(path.join(os.tmpdir(), 'hrri-test-'));
process.env.DEV_MAIL_DIR = path.join(tmp, 'mail');
process.env.STORAGE_LOCAL_DIR = path.join(tmp, 'storage');
process.env.WEB_INTERNAL_URL = 'http://127.0.0.1:9'; // revalidation calls fail fast and are retried by jobs; never hits a real site
