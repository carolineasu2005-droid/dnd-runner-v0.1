import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { backupService } from '../../services/backupService.js';
import { prisma } from '../../db/prismaClient.js';
import * as fs from 'fs/promises';
import * as path from 'path';

let testCampaignId: string;

// Use a unique temp backups directory for each test run to avoid parallel test collisions
const TEST_BACKUP_DIR = path.resolve('./data/test-backups-' + Date.now());

const originalBackupDir = process.env.BACKUP_DIR;

const CAMPAIGN_PREFIX = 'BACKUP_TEST_';

describe('backupService', () => {
  beforeAll(async () => {
    // Clean any previous test campaigns
    await prisma.campaign.updateMany({
      where: { name: { startsWith: CAMPAIGN_PREFIX }, deleted_at: null },
      data: { deleted_at: new Date(), status: 'deleted' },
    });

    process.env.BACKUP_DIR = TEST_BACKUP_DIR;

    const campaign = await prisma.campaign.create({
      data: { name: `${CAMPAIGN_PREFIX}Campaign` },
    });
    testCampaignId = campaign.id;
  });

  afterAll(async () => {
    await prisma.campaign.updateMany({
      where: { name: { startsWith: CAMPAIGN_PREFIX }, deleted_at: null },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
    await prisma.$disconnect();

    await fs.rm(TEST_BACKUP_DIR, { recursive: true, force: true });
    if (originalBackupDir) process.env.BACKUP_DIR = originalBackupDir;
    else delete process.env.BACKUP_DIR;
  });

  // ========== Create backup ==========

  describe('createBackup', () => {
    it('creates a sqlite backup file successfully', async () => {
      const backup = await backupService.createBackup(testCampaignId, 'test backup');

      expect(backup).toBeDefined();
      expect(backup.id).toBeDefined();
      expect(backup.status).toBe('completed');
      expect(backup.backup_type).toBe('manual');

      await expect(fs.access(backup.file_path)).resolves.toBeUndefined();
    });

    it('writes backup metadata to backups table', async () => {
      const backup = await backupService.createBackup(testCampaignId, 'metadata test');

      const fromDb = await prisma.backup.findUnique({ where: { id: backup.id } });
      expect(fromDb).not.toBeNull();
      expect(fromDb!.campaign_id).toBe(testCampaignId);
      expect(fromDb!.reason).toBe('metadata test');
      expect(fromDb!.status).toBe('completed');
      expect(fromDb!.backup_type).toBe('manual');
      expect(fromDb!.file_path).toBe(backup.file_path);
      expect(fromDb!.completed_at).not.toBeNull();
    });

    it('creates backup file with size greater than 0', async () => {
      const backup = await backupService.createBackup(testCampaignId);

      const stat = await fs.stat(backup.file_path);
      expect(stat.size).toBeGreaterThan(0);
      expect(backup.file_size_bytes).toBe(stat.size);
    });

    it('auto-creates backup directory if it does not exist', async () => {
      // Use a unique sub-dir for this test only
      const uniqueDir = TEST_BACKUP_DIR + '-mkdir-test';
      const prevDir = process.env.BACKUP_DIR;
      process.env.BACKUP_DIR = uniqueDir;

      // Create parent, verify sub-dir does NOT exist before backup
      await fs.mkdir(path.dirname(uniqueDir), { recursive: true });
      try { await fs.rm(uniqueDir, { recursive: true, force: true }); } catch { /* ok */ }
      expect(await fs.access(uniqueDir).then(() => false).catch(() => true)).toBe(true);

      const backup = await backupService.createBackup(testCampaignId);
      expect(backup).toBeDefined();

      // File should exist (directory auto-created)
      await expect(fs.access(backup.file_path)).resolves.toBeUndefined();

      // Cleanup
      await fs.rm(uniqueDir, { recursive: true, force: true });
      process.env.BACKUP_DIR = prevDir;
    });

    it('does not modify the source database', async () => {
      // Use a targeted count for our test campaign to avoid race with parallel tests
      const before = await prisma.campaign.findFirst({
        where: { id: testCampaignId },
      });
      expect(before).not.toBeNull();
      expect(before!.name).toBe(`${CAMPAIGN_PREFIX}Campaign`);

      await backupService.createBackup(testCampaignId);

      const after = await prisma.campaign.findFirst({
        where: { id: testCampaignId },
      });
      expect(after).not.toBeNull();
      expect(after!.name).toBe(`${CAMPAIGN_PREFIX}Campaign`);
      expect(after!.deleted_at).toBeNull();
    });

    it('returns badRequest when DATABASE_URL points to nonexistent file', async () => {
      const previousUrl = process.env.DATABASE_URL;
      process.env.DATABASE_URL = 'file:../data/nonexistent-db.sqlite';

      await expect(
        backupService.createBackup(testCampaignId),
      ).rejects.toThrow();

      process.env.DATABASE_URL = previousUrl;
    });
  });

  // ========== List backups ==========

  describe('list', () => {
    it('lists backup records ordered by created_at desc', async () => {
      const b1 = await backupService.createBackup(testCampaignId, 'first');
      const b2 = await backupService.createBackup(testCampaignId, 'second');

      const result = await backupService.list();
      expect(result.total).toBeGreaterThanOrEqual(2);

      // Most recent first (by created_at)
      const idx1 = result.data.findIndex(b => b.id === b2.id);
      const idx2 = result.data.findIndex(b => b.id === b1.id);
      expect(idx1).toBeLessThan(idx2);
    });
  });

  // ========== getById ==========

  describe('getById', () => {
    it('returns backup by id', async () => {
      const backup = await backupService.createBackup(testCampaignId, 'get test');

      const found = await backupService.getById(backup.id);
      expect(found.id).toBe(backup.id);
      expect(found.reason).toBe('get test');
    });

    it('throws notFound for nonexistent backup', async () => {
      await expect(backupService.getById('nonexistent')).rejects.toThrow('not found');
    });
  });
});
