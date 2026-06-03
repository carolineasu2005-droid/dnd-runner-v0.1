import { prisma } from '../db/prismaClient.js';
import { notFound, validationError } from '../lib/errors.js';

export interface CreateLocationInput {
  campaign_id: string;
  name: string;
  location_type?: string;
  parent_location_id?: string;
  description?: string;
  current_status?: 'normal' | 'dangerous' | 'cleared' | 'destroyed' | 'hidden' | 'unknown' | 'changed' | 'archived' | 'deleted';
  danger_level?: string;
  is_known_to_players?: boolean;
  notes?: string;
}

export interface UpdateLocationInput {
  name?: string;
  location_type?: string;
  parent_location_id?: string;
  description?: string;
  current_status?: 'normal' | 'dangerous' | 'cleared' | 'destroyed' | 'hidden' | 'unknown' | 'changed' | 'archived' | 'deleted';
  danger_level?: string;
  is_known_to_players?: boolean;
  notes?: string;
}

export const locationService = {
  async listByCampaign(campaignId: string, page = 1, pageSize = 50) {
    const where = { campaign_id: campaignId, deleted_at: null };
    const [data, total] = await Promise.all([
      prisma.location.findMany({
        where,
        orderBy: { created_at: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.location.count({ where }),
    ]);
    return { data, total };
  },

  async getById(id: string) {
    const location = await prisma.location.findFirst({
      where: { id, deleted_at: null },
    });
    if (!location) notFound(`Location '${id}' not found.`);
    return location;
  },

  async create(input: CreateLocationInput) {
    if (!input.name || input.name.trim().length === 0) {
      validationError('Location name is required.');
    }
    return prisma.location.create({
      data: {
        campaign_id: input.campaign_id,
        name: input.name.trim(),
        location_type: input.location_type ?? null,
        parent_location_id: input.parent_location_id ?? null,
        description: input.description ?? null,
        current_status: input.current_status ?? 'normal',
        danger_level: input.danger_level ?? null,
        is_known_to_players: input.is_known_to_players ?? true,
        notes: input.notes ?? null,
      },
    });
  },

  async update(id: string, input: UpdateLocationInput) {
    await this.getById(id);
    return prisma.location.update({
      where: { id },
      data: {
        ...(input.name !== undefined && { name: input.name }),
        ...(input.location_type !== undefined && { location_type: input.location_type }),
        ...(input.parent_location_id !== undefined && { parent_location_id: input.parent_location_id }),
        ...(input.description !== undefined && { description: input.description }),
        ...(input.current_status !== undefined && { current_status: input.current_status }),
        ...(input.danger_level !== undefined && { danger_level: input.danger_level }),
        ...(input.is_known_to_players !== undefined && { is_known_to_players: input.is_known_to_players }),
        ...(input.notes !== undefined && { notes: input.notes }),
      },
    });
  },

  async softDelete(id: string) {
    await this.getById(id);
    return prisma.location.update({
      where: { id },
      data: { deleted_at: new Date() },
    });
  },
};
