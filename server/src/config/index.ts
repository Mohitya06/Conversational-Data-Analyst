import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  databasePath: process.env.DATABASE_PATH || './data/analytics.sqlite',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  isProduction: process.env.NODE_ENV === 'production',
  isDevelopment: process.env.NODE_ENV !== 'production',
};

export function getAbsoluteDatabasePath(basePath?: string): string {
  const dbPath = basePath || config.databasePath;
  return path.isAbsolute(dbPath) ? dbPath : path.resolve(process.cwd(), dbPath);
}
