import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..', '..', '..');

export const appConfig = {
  api: {
    port: parseInt(process.env.API_PORT || '3001', 10),
    host: process.env.API_HOST || 'localhost',
  },
  database: {
    url: process.env.DATABASE_URL || `file:${resolve(rootDir, 'data', 'dnd-v0.1.sqlite')}`,
  },
  ai: {
    provider: process.env.AI_PROVIDER || 'mock',
    apiKey: process.env.AI_API_KEY || '',
    model: process.env.AI_MODEL || '',
    temperature: parseFloat(process.env.AI_TEMPERATURE || '0.2'),
    timeoutMs: parseInt(process.env.AI_TIMEOUT_MS || '30000', 10),
  },
  paths: {
    root: rootDir,
    data: resolve(rootDir, 'data'),
    exports: resolve(rootDir, 'data', 'exports'),
    backups: resolve(rootDir, 'data', 'backups'),
    temp: resolve(rootDir, 'data', 'temp'),
  },
  appVersion: '0.1.0',
  schemaVersion: '0.1.0',
};
