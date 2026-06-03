import { prisma } from '../db/prismaClient.js';
import { notFound, validationError } from '../lib/errors.js';

export interface CreateQuestInput {
  campaign_id: string;
  title: string;
  quest_status?: 'not_started' | 'active' | 'completed' | 'failed' | 'on_hold' | 'abandoned' | 'archived' | 'deleted';
  objective_text?: string;
  giver_npc_id?: string;
  location_id?: string;
  reward_text?: string;
  notes?: string;
}

export interface UpdateQuestInput {
  title?: string;
  quest_status?: 'not_started' | 'active' | 'completed' | 'failed' | 'on_hold' | 'abandoned' | 'archived' | 'deleted';
  objective_text?: string;
  giver_npc_id?: string;
  location_id?: string;
  reward_text?: string;
  notes?: string;
}

export const questService = {
  async listByCampaign(campaignId: string, page = 1, pageSize = 50) {
    const where = { campaign_id: campaignId, deleted_at: null };
    const [data, total] = await Promise.all([
      prisma.quest.findMany({
        where,
        orderBy: { created_at: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.quest.count({ where }),
    ]);
    return { data, total };
  },

  async getById(id: string) {
    const quest = await prisma.quest.findFirst({
      where: { id, deleted_at: null },
    });
    if (!quest) notFound(`Quest '${id}' not found.`);
    return quest;
  },

  async create(input: CreateQuestInput) {
    if (!input.title || input.title.trim().length === 0) {
      validationError('Quest title is required.');
    }
    return prisma.quest.create({
      data: {
        campaign_id: input.campaign_id,
        title: input.title.trim(),
        quest_status: input.quest_status ?? 'not_started',
        objective_text: input.objective_text ?? null,
        giver_npc_id: input.giver_npc_id ?? null,
        location_id: input.location_id ?? null,
        reward_text: input.reward_text ?? null,
        notes: input.notes ?? null,
      },
    });
  },

  async update(id: string, input: UpdateQuestInput) {
    await this.getById(id);
    return prisma.quest.update({
      where: { id },
      data: {
        ...(input.title !== undefined && { title: input.title }),
        ...(input.quest_status !== undefined && { quest_status: input.quest_status }),
        ...(input.objective_text !== undefined && { objective_text: input.objective_text }),
        ...(input.giver_npc_id !== undefined && { giver_npc_id: input.giver_npc_id }),
        ...(input.location_id !== undefined && { location_id: input.location_id }),
        ...(input.reward_text !== undefined && { reward_text: input.reward_text }),
        ...(input.notes !== undefined && { notes: input.notes }),
      },
    });
  },

  async softDelete(id: string) {
    await this.getById(id);
    return prisma.quest.update({
      where: { id },
      data: { deleted_at: new Date() },
    });
  },
};
