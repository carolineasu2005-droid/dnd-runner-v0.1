import { prisma } from '../db/prismaClient.js';
import { notFound, validationError } from '../lib/errors.js';
import { withTransaction } from '../lib/transaction.js';
import type { TxClient } from '../lib/transaction.js';

export interface CreateCampaignLogInput {
  campaign_id: string;
  session_id?: string;
  log_type: 'manual' | 'system' | 'dice_roll' | 'dm_ruling' | 'hp_change' | 'condition_change'
    | 'npc_update' | 'location_update' | 'quest_update' | 'combat_start' | 'combat_turn'
    | 'combat_end' | 'reward' | 'ai_draft_confirm' | 'ai_draft_reject' | 'state_candidate_confirm'
    | 'state_candidate_apply' | 'backup' | 'import_export' | 'archive' | 'soft_delete' | 'rule_ruling';
  title?: string;
  content: string;
  related_type?: string;
  related_id?: string;
  object_snapshot?: string;
  visibility?: 'player_visible' | 'dm_only' | 'private_note';
  event_time?: string | Date;
}

export interface UpdateCampaignLogInput {
  title?: string;
  content?: string;
  object_snapshot?: string;
  visibility?: 'player_visible' | 'dm_only' | 'private_note';
}

export const campaignLogService = {
  async listByCampaign(campaignId: string, page = 1, pageSize = 50) {
    const where = { campaign_id: campaignId };
    const [data, total] = await Promise.all([
      prisma.campaignLog.findMany({
        where,
        orderBy: { event_time: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.campaignLog.count({ where }),
    ]);
    return { data, total };
  },

  async listBySession(sessionId: string, page = 1, pageSize = 50) {
    const where = { session_id: sessionId };
    const [data, total] = await Promise.all([
      prisma.campaignLog.findMany({
        where,
        orderBy: { event_time: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.campaignLog.count({ where }),
    ]);
    return { data, total };
  },

  async getById(id: string) {
    const log = await prisma.campaignLog.findUnique({ where: { id } });
    if (!log) notFound(`CampaignLog '${id}' not found.`);
    return log;
  },

  async createWithTx(tx: TxClient, input: CreateCampaignLogInput) {
    return tx.campaignLog.create({
      data: {
        campaign_id: input.campaign_id,
        session_id: input.session_id ?? null,
        log_type: input.log_type,
        title: input.title ?? null,
        content: input.content,
        related_type: input.related_type ?? null,
        related_id: input.related_id ?? null,
        object_snapshot: input.object_snapshot ?? null,
        visibility: input.visibility ?? 'dm_only',
        event_time: input.event_time ? new Date(input.event_time) : null,
      },
    });
  },

  async create(input: CreateCampaignLogInput) {
    return withTransaction(async (tx: TxClient) => {
      return this.createWithTx(tx, input);
    });
  },

  async update(id: string, input: UpdateCampaignLogInput) {
    const existing = await this.getById(id);

    // Build revision_history entry
    const prevRevision: Record<string, unknown> = {};
    if (input.title !== undefined && input.title !== existing.title) {
      prevRevision.title = existing.title;
    }
    if (input.content !== undefined && input.content !== existing.content) {
      prevRevision.content = existing.content;
    }
    if (input.object_snapshot !== undefined && input.object_snapshot !== existing.object_snapshot) {
      prevRevision.object_snapshot = existing.object_snapshot;
    }
    if (input.visibility !== undefined && input.visibility !== existing.visibility) {
      prevRevision.visibility = existing.visibility;
    }

    let revisionHistory: unknown[] = [];
    if (existing.revision_history) {
      try {
        revisionHistory = JSON.parse(existing.revision_history);
      } catch {
        revisionHistory = [];
      }
    }

    if (Object.keys(prevRevision).length > 0) {
      revisionHistory.push({
        ...prevRevision,
        updated_at: new Date().toISOString(),
      });
    }

    return prisma.campaignLog.update({
      where: { id },
      data: {
        ...(input.title !== undefined && { title: input.title }),
        ...(input.content !== undefined && { content: input.content }),
        ...(input.object_snapshot !== undefined && { object_snapshot: input.object_snapshot }),
        ...(input.visibility !== undefined && { visibility: input.visibility }),
        revision_history: revisionHistory.length > 0 ? JSON.stringify(revisionHistory) : existing.revision_history,
      },
    });
  },
};
