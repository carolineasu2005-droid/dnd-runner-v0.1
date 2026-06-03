import { prisma } from '../db/prismaClient.js';
import { notFound, validationError } from '../lib/errors.js';

export interface CreateNpcInput {
  campaign_id: string;
  name: string;
  npc_type?: string;
  identity?: string;
  location_id?: string;
  attitude?: 'friendly' | 'neutral' | 'hostile' | 'unknown';
  alive_status?: 'alive' | 'dead' | 'unknown';
  player_known_info?: string;
  dm_secret?: string;
  notes?: string;
}

export interface UpdateNpcInput {
  name?: string;
  npc_type?: string;
  identity?: string;
  location_id?: string;
  attitude?: 'friendly' | 'neutral' | 'hostile' | 'unknown';
  alive_status?: 'alive' | 'dead' | 'unknown';
  player_known_info?: string;
  dm_secret?: string;
  notes?: string;
}

export const npcService = {
  async listByCampaign(campaignId: string, page = 1, pageSize = 50) {
    const where = { campaign_id: campaignId, deleted_at: null };
    const [data, total] = await Promise.all([
      prisma.npc.findMany({
        where,
        orderBy: { created_at: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.npc.count({ where }),
    ]);
    return { data, total };
  },

  async getById(id: string) {
    const npc = await prisma.npc.findFirst({
      where: { id, deleted_at: null },
    });
    if (!npc) notFound(`NPC '${id}' not found.`);
    return npc;
  },

  async create(input: CreateNpcInput) {
    if (!input.name || input.name.trim().length === 0) {
      validationError('NPC name is required.');
    }
    return prisma.npc.create({
      data: {
        campaign_id: input.campaign_id,
        name: input.name.trim(),
        npc_type: input.npc_type ?? null,
        identity: input.identity ?? null,
        location_id: input.location_id ?? null,
        attitude: input.attitude ?? 'unknown',
        alive_status: input.alive_status ?? 'alive',
        player_known_info: input.player_known_info ?? null,
        dm_secret: input.dm_secret ?? null,
        notes: input.notes ?? null,
      },
    });
  },

  async update(id: string, input: UpdateNpcInput) {
    await this.getById(id);
    return prisma.npc.update({
      where: { id },
      data: {
        ...(input.name !== undefined && { name: input.name }),
        ...(input.npc_type !== undefined && { npc_type: input.npc_type }),
        ...(input.identity !== undefined && { identity: input.identity }),
        ...(input.location_id !== undefined && { location_id: input.location_id }),
        ...(input.attitude !== undefined && { attitude: input.attitude }),
        ...(input.alive_status !== undefined && { alive_status: input.alive_status }),
        ...(input.player_known_info !== undefined && { player_known_info: input.player_known_info }),
        ...(input.dm_secret !== undefined && { dm_secret: input.dm_secret }),
        ...(input.notes !== undefined && { notes: input.notes }),
      },
    });
  },

  async softDelete(id: string) {
    await this.getById(id);
    return prisma.npc.update({
      where: { id },
      data: { deleted_at: new Date() },
    });
  },
};
