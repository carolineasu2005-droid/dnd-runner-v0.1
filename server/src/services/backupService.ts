import { prisma } from '../db/prismaClient.js';
import { notFound, notImplemented } from '../lib/errors.js';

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

  async createBackup() { notImplemented('Backup creation not yet implemented.'); },
  async restore(_id: string) { notImplemented('Backup restore not yet implemented.'); },
};
