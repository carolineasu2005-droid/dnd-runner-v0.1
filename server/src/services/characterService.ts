import { prisma } from '../db/prismaClient.js';
import { notFound, validationError } from '../lib/errors.js';

function calcMod(score: number): number {
  return Math.floor((score - 10) / 2);
}

function validateStatScore(value: number, label: string): void {
  if (!Number.isInteger(value) || value < 1 || value > 30) {
    validationError(`${label} must be an integer between 1 and 30.`);
  }
}

function validateCharacterBase(input: { name?: string; level?: number }): void {
  if (input.name !== undefined) {
    if (input.name.trim().length === 0) {
      validationError('Character name cannot be empty.');
    }
  }
  if (input.level !== undefined) {
    if (!Number.isInteger(input.level) || input.level < 1 || input.level > 20) {
      validationError('Level must be an integer between 1 and 20.');
    }
  }
}

function validateStatsInput(input: Record<string, unknown>): void {
  // Validate stat scores (1-30)
  const scoreFields = ['str_score', 'dex_score', 'con_score', 'int_score', 'wis_score', 'cha_score'] as const;
  for (const field of scoreFields) {
    if (input[field] !== undefined) {
      validateStatScore(input[field] as number, field);
    }
  }
  // Validate HP fields
  if (input.max_hp !== undefined) {
    const v = input.max_hp as number;
    if (!Number.isInteger(v) || v < 1) {
      validationError('max_hp must be an integer >= 1.');
    }
  }
  if (input.current_hp !== undefined) {
    const v = input.current_hp as number;
    if (!Number.isInteger(v) || v < 0) {
      validationError('current_hp must be an integer >= 0.');
    }
  }
  if (input.temporary_hp !== undefined) {
    const v = input.temporary_hp as number;
    if (!Number.isInteger(v) || v < 0) {
      validationError('temporary_hp must be an integer >= 0.');
    }
  }
  if (input.armor_class !== undefined) {
    const v = input.armor_class as number;
    if (!Number.isInteger(v) || v < 0) {
      validationError('armor_class must be an integer >= 0.');
    }
  }
  if (input.speed !== undefined) {
    const v = input.speed as number;
    if (!Number.isInteger(v) || v < 0) {
      validationError('speed must be an integer >= 0.');
    }
  }
}

export interface CreateCharacterInput {
  campaign_id: string;
  name: string;
  player_name?: string;
  race_or_species?: string;
  class_name?: string;
  subclass_name?: string;
  level?: number;
  background?: string;
  alignment?: string;
  inventory_text?: string;
  spells_text?: string;
  feature_notes?: string;
  notes?: string;
}

export interface UpdateCharacterInput {
  name?: string;
  player_name?: string;
  race_or_species?: string;
  class_name?: string;
  subclass_name?: string;
  level?: number;
  background?: string;
  alignment?: string;
  inventory_text?: string;
  spells_text?: string;
  feature_notes?: string;
  notes?: string;
}

export interface UpdateStatsInput {
  str_score?: number;
  dex_score?: number;
  con_score?: number;
  int_score?: number;
  wis_score?: number;
  cha_score?: number;
  proficiency_bonus?: number;
  armor_class?: number;
  initiative_mod?: number;
  speed?: number;
  max_hp?: number;
  current_hp?: number;
  temporary_hp?: number;
  hit_dice?: string;
  is_dead?: boolean;
  is_stable?: boolean;
  conditions?: string;
  spell_save_dc?: number;
  spell_attack_bonus?: number;
}

const DEFAULT_STATS = {
  str_score: 10, dex_score: 10, con_score: 10, int_score: 10, wis_score: 10, cha_score: 10,
  str_mod: 0, dex_mod: 0, con_mod: 0, int_mod: 0, wis_mod: 0, cha_mod: 0,
  proficiency_bonus: 2, armor_class: 10, initiative_mod: 0, speed: 30,
  max_hp: 10, current_hp: 10, temporary_hp: 0,
  is_dead: false, is_stable: true,
};

export const characterService = {
  async listByCampaign(campaignId: string, page = 1, pageSize = 50) {
    const where = { campaign_id: campaignId, deleted_at: null };
    const [data, total] = await Promise.all([
      prisma.character.findMany({
        where,
        include: { stats: true },
        orderBy: { created_at: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.character.count({ where }),
    ]);
    return { data, total };
  },

  async getById(id: string) {
    const character = await prisma.character.findFirst({
      where: { id, deleted_at: null },
      include: { stats: true, skillProficiencies: true, savingThrowProficiencies: true },
    });
    if (!character) notFound(`Character '${id}' not found.`);
    return character;
  },

  async create(input: CreateCharacterInput) {
    if (!input.name || input.name.trim().length === 0) {
      validationError('Character name is required.');
    }
    validateCharacterBase({ name: input.name, level: input.level });
    return prisma.character.create({
      data: {
        campaign_id: input.campaign_id,
        name: input.name.trim(),
        player_name: input.player_name ?? null,
        race_or_species: input.race_or_species ?? null,
        class_name: input.class_name ?? null,
        subclass_name: input.subclass_name ?? null,
        level: input.level ?? 1,
        background: input.background ?? null,
        alignment: input.alignment ?? null,
        inventory_text: input.inventory_text ?? null,
        spells_text: input.spells_text ?? null,
        feature_notes: input.feature_notes ?? null,
        notes: input.notes ?? null,
        stats: {
          create: { ...DEFAULT_STATS, campaign_id: input.campaign_id },
        },
      },
      include: { stats: true },
    });
  },

  async update(id: string, input: UpdateCharacterInput) {
    await this.getById(id);
    validateCharacterBase({ name: input.name, level: input.level });
    return prisma.character.update({
      where: { id },
      data: {
        ...(input.name !== undefined && { name: input.name.trim() }),
        ...(input.player_name !== undefined && { player_name: input.player_name }),
        ...(input.race_or_species !== undefined && { race_or_species: input.race_or_species }),
        ...(input.class_name !== undefined && { class_name: input.class_name }),
        ...(input.subclass_name !== undefined && { subclass_name: input.subclass_name }),
        ...(input.level !== undefined && { level: input.level }),
        ...(input.background !== undefined && { background: input.background }),
        ...(input.alignment !== undefined && { alignment: input.alignment }),
        ...(input.inventory_text !== undefined && { inventory_text: input.inventory_text }),
        ...(input.spells_text !== undefined && { spells_text: input.spells_text }),
        ...(input.feature_notes !== undefined && { feature_notes: input.feature_notes }),
        ...(input.notes !== undefined && { notes: input.notes }),
      },
      include: { stats: true },
    });
  },

  async updateStats(id: string, input: UpdateStatsInput) {
    await this.getById(id);
    validateStatsInput(input as unknown as Record<string, unknown>);
    const updateData: Record<string, unknown> = {};
    if (input.str_score !== undefined) { updateData.str_score = input.str_score; updateData.str_mod = calcMod(input.str_score); }
    if (input.dex_score !== undefined) { updateData.dex_score = input.dex_score; updateData.dex_mod = calcMod(input.dex_score); }
    if (input.con_score !== undefined) { updateData.con_score = input.con_score; updateData.con_mod = calcMod(input.con_score); }
    if (input.int_score !== undefined) { updateData.int_score = input.int_score; updateData.int_mod = calcMod(input.int_score); }
    if (input.wis_score !== undefined) { updateData.wis_score = input.wis_score; updateData.wis_mod = calcMod(input.wis_score); }
    if (input.cha_score !== undefined) { updateData.cha_score = input.cha_score; updateData.cha_mod = calcMod(input.cha_score); }
    if (input.proficiency_bonus !== undefined) updateData.proficiency_bonus = input.proficiency_bonus;
    if (input.armor_class !== undefined) updateData.armor_class = input.armor_class;
    if (input.initiative_mod !== undefined) updateData.initiative_mod = input.initiative_mod;
    if (input.speed !== undefined) updateData.speed = input.speed;
    if (input.max_hp !== undefined) updateData.max_hp = input.max_hp;
    if (input.current_hp !== undefined) updateData.current_hp = input.current_hp;
    if (input.temporary_hp !== undefined) updateData.temporary_hp = input.temporary_hp;
    if (input.hit_dice !== undefined) updateData.hit_dice = input.hit_dice;
    if (input.is_dead !== undefined) updateData.is_dead = input.is_dead;
    if (input.is_stable !== undefined) updateData.is_stable = input.is_stable;
    if (input.conditions !== undefined) updateData.conditions = input.conditions;
    if (input.spell_save_dc !== undefined) updateData.spell_save_dc = input.spell_save_dc;
    if (input.spell_attack_bonus !== undefined) updateData.spell_attack_bonus = input.spell_attack_bonus;

    return prisma.characterStats.update({
      where: { character_id: id },
      data: updateData,
    });
  },

  async softDelete(id: string) {
    await this.getById(id);
    return prisma.character.update({
      where: { id },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
  },
};
