import mongoose from 'mongoose';
import { env } from './env';
import { logger } from './logger';

mongoose.set('strictQuery', true);

let connecting: Promise<typeof mongoose> | null = null;

export async function connectDb(uri = env().MONGODB_URI): Promise<typeof mongoose> {
  if (mongoose.connection.readyState === 1) return mongoose;
  connecting ??= mongoose
    .connect(uri, {
      dbName: env().MONGODB_DB,
      maxPoolSize: 20,
      serverSelectionTimeoutMS: 8000,
      autoIndex: env().APP_ENV !== 'production',
    })
    .then((m) => {
      logger.info({ db: m.connection.name }, 'MongoDB connected');
      return m;
    })
    .catch((err) => {
      connecting = null;
      throw err;
    });
  return connecting;
}

export async function disconnectDb(): Promise<void> {
  connecting = null;
  await mongoose.disconnect();
}

export function dbHealthy(): boolean {
  return mongoose.connection.readyState === 1;
}
