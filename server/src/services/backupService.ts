import { prisma } from '../db/prismaClient.js';
import { notFound, badRequest } from '../lib/errors.js';
import { appConfig } from '../config/appConfig.js';
import * as fs from 'fs/promises';
import * as path from 'path';

function getBackupDir(): string {
  return process.env.BACKUP_DIR || './data/backups';
}

export const backupService = {
  async list(page = 1, pageSize = 50) {
    const [data, total] = await Promise.all([
      prisma.backup.findMany({
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.backup.count(),
    ]);
    return { data, total };
  },

  async getById(id: string) {
    const backup = await prisma.backup.findUnique({ where: { id } });
    if (!backup) notFound(`Backup '${id}' not found.`);
    return backup;
  },

  async createBackup(campaignId?: string, reason?: string) {
    // Resolve DB file path from DATABASE_URL
    const dbUrl = process.env.DATABASE_URL || 'file:../data/dnd-v0.1.sqlite';
    const dbFileMatch = dbUrl.match(/file:(.+)/);
    if (!dbFileMatch) badRequest('Cannot resolve database file path.');
    const dbFilePath = path.resolve(dbFileMatch[1]);

    // Verify DB file exists
    try {
      await fs.access(dbFilePath);
    } catch {
      throw badRequest(`Database file not found at ${dbFilePath}.`);
    }

    // Ensure backup directory exists
    const resolvedDir = path.resolve(getBackupDir());
    await fs.mkdir(resolvedDir, { recursive: true });

    // Copy DB file
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').replace(/T/, '_').slice(0, 19);
    const backupFileName = `backup_${timestamp}.sqlite`;
    const backupFilePath = path.join(resolvedDir, backupFileName);
    await fs.cp(dbFilePath, backupFilePath, { force: true });

    // Get file size
    const stat = await fs.stat(backupFilePath);

    // Create backup record
    const backup = await prisma.backup.create({
      data: {
        campaign_id: campaignId ?? null,
        backup_type: 'manual',
        db_path: dbFilePath,
        file_path: backupFilePath,
        status: 'completed',
        file_size_bytes: stat.size,
        reason: reason ?? null,
        completed_at: new Date(),
      },
    });

    return backup;
  },

  async restore(_id: string) {
    // Not required for CC-07, kept as stub
    const { notImplemented } = await import('../lib/errors.js');
    notImplemented('Backup restore not yet implemented.');
  },
};
