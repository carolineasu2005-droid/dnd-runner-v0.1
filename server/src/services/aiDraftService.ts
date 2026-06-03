import { prisma } from '../db/prismaClient.js';
import { notFound, notImplemented } from '../lib/errors.js';

export const aiDraftService = {
  async listByCampaign(campaignId: string, page = 1, pageSize = 50) {
    const where = { campaign_id: campaignId };
    const [data, total] = await Promise.all([
      prisma.aiDraft.findMany({
        where,
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.aiDraft.count({ where }),
    ]);
    return { data, total };
  },

  async getById(id: string) {
    const draft = await prisma.aiDraft.findUnique({ where: { id } });
    if (!draft) notFound(`AiDraft '${id}' not found.`);
    return draft;
  },

  async create(_input: unknown) { notImplemented('AI draft creation not yet implemented.'); },
  async confirm(_id: string) { notImplemented('AI draft confirmation not yet implemented.'); },
  async reject(_id: string) { notImplemented('AI draft rejection not yet implemented.'); },
};
