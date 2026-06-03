import type { Campaign } from '@prisma/client';
import { prisma } from '../db/prismaClient.js';
import { notFound, notImplemented, validationError } from '../lib/errors.js';
import { withTransaction } from '../lib/transaction.js';
import type { TxClient } from '../lib/transaction.js';
import { campaignLogService } from './campaignLogService.js';

export interface CreateCampaignInput {
  name: string;
  description?: string;
  ruleset_id?: string;
}

export interface UpdateCampaignInput {
  name?: string;
  description?: string;
  status?: 'active' | 'archived' | 'deleted';
  dm_notes?: string;
}

export const campaignService = {
  async list(page = 1, pageSize = 50) {
    const [data, total] = await Promise.all([
      prisma.campaign.findMany({
        where: { deleted_at: null },
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.campaign.count({ where: { deleted_at: null } }),
    ]);
    return { data, total };
  },

  async getById(id: string) {
    const campaign = await prisma.campaign.findFirst({
      where: { id, deleted_at: null },
    });
    if (!campaign) notFound(`Campaign '${id}' not found.`);
    return campaign as Campaign;
  },

  async create(input: CreateCampaignInput) {
    if (!input.name || input.name.trim().length === 0) {
      validationError('Campaign name is required.');
    }
    return withTransaction(async (tx: TxClient) => {
      const campaign = await tx.campaign.create({
        data: {
          name: input.name.trim(),
          description: input.description ?? null,
          ruleset_id: input.ruleset_id ?? 'DND_5E_2014_BASE',
        },
      });
      await campaignLogService.createWithTx(tx, {
        campaign_id: campaign.id,
        log_type: 'system',
        title: '战役创建',
        content: `Campaign '${campaign.name}' was created.`,
        visibility: 'dm_only',
      });
      return campaign;
    });
  },

  async update(id: string, input: UpdateCampaignInput) {
    await this.getById(id);
    return prisma.campaign.update({
      where: { id },
      data: {
        ...(input.name !== undefined && { name: input.name }),
        ...(input.description !== undefined && { description: input.description }),
        ...(input.status !== undefined && { status: input.status }),
        ...(input.dm_notes !== undefined && { dm_notes: input.dm_notes }),
      },
    });
  },

  async softDelete(id: string) {
    await this.getById(id);
    return prisma.campaign.update({
      where: { id },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
  },

  async archive(id: string) {
    await this.getById(id);
    return prisma.campaign.update({
      where: { id },
      data: { status: 'archived', archived_at: new Date() },
    });
  },

  async restore(id: string) {
    await this.getById(id);
    return prisma.campaign.update({
      where: { id },
      data: { status: 'active', archived_at: null },
    });
  },

  async getStats(id: string) {
    notImplemented('Campaign stats not yet implemented.');
  },
};
