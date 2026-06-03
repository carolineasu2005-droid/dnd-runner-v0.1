import { existsSync, mkdirSync, copyFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

// Resolve project root: this file is at server/vitest.setup.ts -> up two levels
const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, '..');

// Ensure test data directory exists
const testDataDir = resolve(projectRoot, 'data');
if (!existsSync(testDataDir)) {
  mkdirSync(testDataDir, { recursive: true });
}

const testDbPath = resolve(testDataDir, 'test-dnd-v0.1.sqlite');

// Use a separate test database to avoid polluting the production DB
if (!existsSync(testDbPath)) {
  const prodDbPath = resolve(testDataDir, 'dnd-v0.1.sqlite');
  if (existsSync(prodDbPath)) {
    copyFileSync(prodDbPath, testDbPath);
  }
}

// DATABASE_URL uses a path relative to prisma/schema.prisma
// From prisma/ -> ../data/test-dnd-v0.1.sqlite resolves to <projectRoot>/data/test-dnd-v0.1.sqlite
process.env.DATABASE_URL = 'file:../data/test-dnd-v0.1.sqlite';
