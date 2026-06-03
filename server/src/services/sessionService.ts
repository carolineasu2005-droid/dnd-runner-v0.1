import type { Session } from '@prisma/client';
import { prisma } from '../db/prismaClient.js';
import { notFound, validationError } from '../lib/errors.js';
import { withTransaction } from '../lib/transaction.js';
import type { TxClient } from '../lib/transaction.js';
import { campaignLogService } from './campaignLogService.js';

export interface CreateSessionInput {
  campaign_id: string;
  title: string;
  session_index: number;
  status?: 'planned' | 'active' | 'ended';
}

export interface UpdateSessionInput {
  title?: string;
  status?: 'planned' | 'active' | 'ended';
  summary?: string;
  notes?: string;
}

export const sessionService = {
  async listByCampaign(campaignId: string, page = 1, pageSize = 50) {
    const where = { campaign_id: campaignId, deleted_at: null };
    const [data, total] = await Promise.all([
      prisma.session.findMany({
        where,
        orderBy: { session_index: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.session.count({ where }),
    ]);
    return { data, total };
  },

  async getById(id: string) {
    const session = await prisma.session.findFirst({
      where: { id, deleted_at: null },
    });
    if (!session) notFound(`Session '${id}' not found.`);
    return session as Session;
  },

  async create(input: CreateSessionInput) {
    if (!input.title || input.title.trim().length === 0) {
      validationError('Session title is required.');
    }
    return withTransaction(async (tx: TxClient) => {
      const session = await tx.session.create({
        data: {
          campaign_id: input.campaign_id,
          title: input.title.trim(),
          session_index: input.session_index,
          status: input.status ?? 'planned',
        },
      });
      await campaignLogService.createWithTx(tx, {
        campaign_id: input.campaign_id,
        log_type: 'system',
        title: 'Session 创建',
        content: `Session '${session.title}' was created.`,
        visibility: 'dm_only',
      });
      return session;
    });
  },

  async update(id: string, input: UpdateSessionInput) {
    await this.getById(id);
    return prisma.session.update({
      where: { id },
      data: {
        ...(input.title !== undefined && { title: input.title }),
        ...(input.status !== undefined && { status: input.status }),
        ...(input.summary !== undefined && { summary: input.summary }),
        ...(input.notes !== undefined && { notes: input.notes }),
      },
    });
  },

  async start(id: string) {
    await this.getById(id);
    return prisma.session.update({
      where: { id },
      data: { status: 'active', started_at: new Date() },
    });
  },

  async end(id: string) {
    await this.getById(id);
    return prisma.session.update({
      where: { id },
      data: { status: 'ended', ended_at: new Date() },
    });
  },

  async softDelete(id: string) {
    await this.getById(id);
    return prisma.session.update({
      where: { id },
      data: { deleted_at: new Date(), status: 'ended' },
    });
  },
};
