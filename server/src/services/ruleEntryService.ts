import { prisma } from '../db/prismaClient.js';
import { notFound } from '../lib/errors.js';

export const ruleEntryService = {
  async list(page = 1, pageSize = 50) {
    const where = { deleted_at: null };
    const [data, total] = await Promise.all([
      prisma.ruleEntry.findMany({
        where,
        orderBy: { title: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.ruleEntry.count({ where }),
    ]);
    return { data, total };
  },

  async getById(id: string) {
    const entry = await prisma.ruleEntry.findFirst({
      where: { id, deleted_at: null },
    });
    if (!entry) notFound(`RuleEntry '${id}' not found.`);
    return entry;
  },

  async listByCampaign(campaignId: string, page = 1, pageSize = 50) {
    const where = { campaign_id: campaignId, deleted_at: null };
    const [data, total] = await Promise.all([
      prisma.ruleEntry.findMany({
        where,
        orderBy: { title: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.ruleEntry.count({ where }),
    ]);
    return { data, total };
  },
};
