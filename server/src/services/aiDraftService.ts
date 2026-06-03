import { prisma } from '../db/prismaClient.js';
import { notFound, validationError } from '../lib/errors.js';
import { withTransaction } from '../lib/transaction.js';
import type { TxClient } from '../lib/transaction.js';
import { campaignLogService } from './campaignLogService.js';

// ---------- Types ----------

const VALID_DRAFT_TYPES = [
  'npc', 'location', 'quest_hook', 'session_summary',
  'state_change_candidate', 'rule_explanation', 'log_rewrite',
  'next_session_prep', 'custom',
] as const;

const VALID_DRAFT_STATUSES = ['draft', 'pending', 'confirmed', 'rejected', 'archived'] as const;

export interface CreateMockAiDraftInput {
  session_id?: string;
  draft_type?: string;
  input_prompt?: string;
  generated_content?: string;
  target_module?: string;
  target_type?: string;
  notes?: string;
}

export interface UpdateAiDraftInput {
  edited_content?: string;
  notes?: string;
}

// ---------- Service ----------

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

  // Create a mock AI draft (no real AI call)
  async createMock(campaignId: string, input: CreateMockAiDraftInput) {
    if (!campaignId) validationError('campaign_id is required.');

    const draftType = input.draft_type || 'custom';
    if (!(VALID_DRAFT_TYPES as readonly string[]).includes(draftType)) {
      validationError(`Invalid draft_type: "${draftType}". Valid: ${VALID_DRAFT_TYPES.join(', ')}`);
    }

    const mockContent = input.generated_content || `[Mock AI Draft] ${draftType}: 这是一个模拟的 AI 草稿，用于测试 AI Draft 流程。`;

    return withTransaction(async (tx: TxClient) => {
      const draft = await tx.aiDraft.create({
        data: {
          campaign_id: campaignId,
          session_id: input.session_id ?? null,
          draft_type: draftType as never,
          draft_status: 'draft',
          input_prompt: input.input_prompt ?? null,
          generated_content: mockContent,
          edited_content: null,
          confirmed_content: null,
          raw_output: null,
          target_module: input.target_module ?? null,
          target_type: input.target_type ?? null,
          notes: input.notes ?? null,
        },
      });

      return draft;
    });
  },

  // Edit draft (only in draft/pending status)
  async update(id: string, input: UpdateAiDraftInput) {
    const draft = await this.getById(id);

    if (draft.draft_status !== 'draft' && draft.draft_status !== 'pending') {
      validationError(`Cannot edit draft in status "${draft.draft_status}". Only "draft" or "pending" drafts can be edited.`);
    }

    return prisma.aiDraft.update({
      where: { id },
      data: {
        ...(input.edited_content !== undefined && { edited_content: input.edited_content }),
        ...(input.notes !== undefined && { notes: input.notes }),
      },
    });
  },

  // Confirm draft — writes CampaignLog but does NOT write to formal tables
  async confirm(id: string) {
    const draft = await this.getById(id);

    if (draft.draft_status === 'confirmed') {
      validationError(`AiDraft '${id}' is already confirmed.`);
    }
    if (draft.draft_status === 'rejected') {
      validationError('A rejected draft cannot be confirmed.');
    }
    if (draft.draft_status === 'archived') {
      validationError('An archived draft cannot be confirmed.');
    }

    return withTransaction(async (tx: TxClient) => {
      const updated = await tx.aiDraft.update({
        where: { id },
        data: {
          draft_status: 'confirmed',
          confirmed_content: draft.edited_content || draft.generated_content,
          confirmed_at: new Date(),
        },
      });

      // Write CampaignLog for confirmation
      await campaignLogService.createWithTx(tx, {
        campaign_id: draft.campaign_id,
        session_id: draft.session_id ?? undefined,
        log_type: 'ai_draft_confirm',
        title: `AI 草稿确认: ${draft.draft_type}`,
        content: `AI 草稿(id=${id}, type=${draft.draft_type}) 已被确认。\n${draft.input_prompt ? `提示: ${draft.input_prompt}` : ''}`,
        related_type: 'ai_draft',
        related_id: id,
        object_snapshot: JSON.stringify({
          draft_type: draft.draft_type,
          generated_content: draft.generated_content,
          edited_content: draft.edited_content,
          confirmed_content: draft.edited_content || draft.generated_content,
        }),
        visibility: 'dm_only',
        event_time: new Date(),
      });

      return updated;
    });
  },

  // Reject draft — writes CampaignLog, cannot be referenced by formal objects
  async reject(id: string, reason?: string) {
    const draft = await this.getById(id);

    if (draft.draft_status === 'rejected') {
      validationError(`AiDraft '${id}' is already rejected.`);
    }
    if (draft.draft_status === 'archived') {
      validationError('An archived draft cannot be rejected.');
    }
    if (draft.draft_status === 'confirmed') {
      validationError('A confirmed draft cannot be rejected. Archive it instead.');
    }

    return withTransaction(async (tx: TxClient) => {
      const updated = await tx.aiDraft.update({
        where: { id },
        data: {
          draft_status: 'rejected',
          rejection_reason: reason ?? null,
          rejected_at: new Date(),
        },
      });

      // Write CampaignLog for rejection
      await campaignLogService.createWithTx(tx, {
        campaign_id: draft.campaign_id,
        session_id: draft.session_id ?? undefined,
        log_type: 'ai_draft_reject',
        title: `AI 草稿拒绝: ${draft.draft_type}`,
        content: `AI 草稿(id=${id}, type=${draft.draft_type}) 已被拒绝。\n${reason ? `原因: ${reason}` : ''}`,
        related_type: 'ai_draft',
        related_id: id,
        object_snapshot: JSON.stringify({
          draft_type: draft.draft_type,
          generated_content: draft.generated_content,
          rejection_reason: reason || null,
        }),
        visibility: 'dm_only',
        event_time: new Date(),
      });

      return updated;
    });
  },

  // Archive draft
  async archive(id: string) {
    const draft = await this.getById(id);

    if (draft.draft_status === 'archived') {
      validationError(`AiDraft '${id}' is already archived.`);
    }

    return prisma.aiDraft.update({
      where: { id },
      data: {
        draft_status: 'archived',
        archived_at: new Date(),
      },
    });
  },
};
