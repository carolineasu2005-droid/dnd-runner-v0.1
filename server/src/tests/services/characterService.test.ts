import { describe, it, expect, afterAll } from 'vitest';
import { characterService } from '../../services/characterService.js';
import { prisma } from '../../db/prismaClient.js';

let testCampaignId: string;

describe('characterService', () => {
  afterAll(async () => {
    // Cleanup: soft-delete test characters
    const testChars = await prisma.character.findMany({
      where: { name: { startsWith: 'TEST' }, deleted_at: null },
      select: { id: true },
    });
    for (const c of testChars) {
      await prisma.character.update({
        where: { id: c.id },
        data: { deleted_at: new Date(), status: 'deleted' },
      });
    }
  });

  it('creates a character with default stats', async () => {
    // Create a campaign first
    const campaign = await prisma.campaign.create({
      data: { name: 'TEST Char Service Campaign' },
    });
    testCampaignId = campaign.id;

    const char = await characterService.create({
      campaign_id: testCampaignId,
      name: 'TEST Fighter',
      class_name: 'Fighter',
      level: 3,
    });

    expect(char).toBeDefined();
    expect(char.name).toBe('TEST Fighter');
    expect(char.class_name).toBe('Fighter');
    expect(char.level).toBe(3);
    expect(char.stats).toBeDefined();
    expect(char.stats!.str_score).toBe(10);
    expect(char.stats!.max_hp).toBe(10);
  });

  it('updates a character', async () => {
    const chars = await characterService.listByCampaign(testCampaignId);
    const char = chars.data[0];

    const updated = await characterService.update(char.id, {
      name: 'TEST Fighter Updated',
      level: 4,
    });

    expect(updated.name).toBe('TEST Fighter Updated');
    expect(updated.level).toBe(4);
  });

  it('updates character stats with auto-calculated modifiers', async () => {
    const chars = await characterService.listByCampaign(testCampaignId);
    const char = chars.data[0];

    const stats = await characterService.updateStats(char.id, {
      str_score: 18,
      dex_score: 14,
      con_score: 16,
    });

    expect(stats.str_score).toBe(18);
    expect(stats.str_mod).toBe(4); // (18-10)/2 = 4
    expect(stats.dex_mod).toBe(2); // (14-10)/2 = 2
    expect(stats.con_mod).toBe(3); // (16-10)/2 = 3
  });

  it('soft-deletes a character', async () => {
    const chars = await characterService.listByCampaign(testCampaignId);
    const char = chars.data[0];

    await characterService.softDelete(char.id);

    // Verify it no longer appears in list
    const list = await characterService.listByCampaign(testCampaignId);
    const found = list.data.find((c: { id: string }) => c.id === char.id);
    expect(found).toBeUndefined();
  });

  it('rejects empty name on create', async () => {
    await expect(characterService.create({
      campaign_id: testCampaignId,
      name: '',
    })).rejects.toThrow();
  });

  // === DEFAULT STATS MOD FIX TESTS ===
  it('creates default character with all six scores = 10', async () => {
    const campaign = await prisma.campaign.create({
      data: { name: 'TEST Default Stats Campaign' },
    });
    const char = await characterService.create({
      campaign_id: campaign.id,
      name: 'TEST Default Stats Char',
    });
    expect(char.stats!.str_score).toBe(10);
    expect(char.stats!.dex_score).toBe(10);
    expect(char.stats!.con_score).toBe(10);
    expect(char.stats!.int_score).toBe(10);
    expect(char.stats!.wis_score).toBe(10);
    expect(char.stats!.cha_score).toBe(10);
    await prisma.character.update({
      where: { id: char.id },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
    await prisma.campaign.update({
      where: { id: campaign.id },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
  });

  it('creates default character with all six mods = 0', async () => {
    const campaign = await prisma.campaign.create({
      data: { name: 'TEST Default Mods Campaign' },
    });
    const char = await characterService.create({
      campaign_id: campaign.id,
      name: 'TEST Default Mods Char',
    });
    expect(char.stats!.str_mod).toBe(0);
    expect(char.stats!.dex_mod).toBe(0);
    expect(char.stats!.con_mod).toBe(0);
    expect(char.stats!.int_mod).toBe(0);
    expect(char.stats!.wis_mod).toBe(0);
    expect(char.stats!.cha_mod).toBe(0);
    await prisma.character.update({
      where: { id: char.id },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
    await prisma.campaign.update({
      where: { id: campaign.id },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
  });

  it('calculates str_mod=4 when str_score=18', async () => {
    const campaign = await prisma.campaign.create({
      data: { name: 'TEST Mod Calc Campaign' },
    });
    const char = await characterService.create({
      campaign_id: campaign.id,
      name: 'TEST Mod Calc Char',
    });
    const stats = await characterService.updateStats(char.id, { str_score: 18 });
    expect(stats.str_mod).toBe(4);
    await prisma.character.update({
      where: { id: char.id },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
    await prisma.campaign.update({
      where: { id: campaign.id },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
  });

  it('calculates dex_mod=-1 when dex_score=8', async () => {
    const campaign = await prisma.campaign.create({
      data: { name: 'TEST Mod Neg Campaign' },
    });
    const char = await characterService.create({
      campaign_id: campaign.id,
      name: 'TEST Mod Neg Char',
    });
    const stats = await characterService.updateStats(char.id, { dex_score: 8 });
    expect(stats.dex_mod).toBe(-1);
    await prisma.character.update({
      where: { id: char.id },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
    await prisma.campaign.update({
      where: { id: campaign.id },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
  });

  // === VALIDATION TESTS ===
  it('rejects level=0 on create', async () => {
    await expect(characterService.create({
      campaign_id: testCampaignId,
      name: 'TEST Level Zero',
      level: 0,
    })).rejects.toThrow();
  });

  it('rejects level=21 on create', async () => {
    await expect(characterService.create({
      campaign_id: testCampaignId,
      name: 'TEST Level High',
      level: 21,
    })).rejects.toThrow();
  });

  it('rejects str_score=0 on updateStats', async () => {
    const campaign = await prisma.campaign.create({
      data: { name: 'TEST Validate Stats Campaign' },
    });
    const char = await characterService.create({
      campaign_id: campaign.id,
      name: 'TEST Validate Stats Char',
    });
    await expect(characterService.updateStats(char.id, { str_score: 0 })).rejects.toThrow();
    await prisma.character.update({
      where: { id: char.id },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
    await prisma.campaign.update({
      where: { id: campaign.id },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
  });

  it('rejects str_score=31 on updateStats', async () => {
    const campaign = await prisma.campaign.create({
      data: { name: 'TEST Validate Stats2 Campaign' },
    });
    const char = await characterService.create({
      campaign_id: campaign.id,
      name: 'TEST Validate Stats2 Char',
    });
    await expect(characterService.updateStats(char.id, { str_score: 31 })).rejects.toThrow();
    await prisma.character.update({
      where: { id: char.id },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
    await prisma.campaign.update({
      where: { id: campaign.id },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
  });

  it('rejects current_hp=-1 on updateStats', async () => {
    const campaign = await prisma.campaign.create({
      data: { name: 'TEST Validate HP Campaign' },
    });
    const char = await characterService.create({
      campaign_id: campaign.id,
      name: 'TEST Validate HP Char',
    });
    await expect(characterService.updateStats(char.id, { current_hp: -1 })).rejects.toThrow();
    await prisma.character.update({
      where: { id: char.id },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
    await prisma.campaign.update({
      where: { id: campaign.id },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
  });

  it('rejects max_hp=0 on updateStats', async () => {
    const campaign = await prisma.campaign.create({
      data: { name: 'TEST Validate MaxHP Campaign' },
    });
    const char = await characterService.create({
      campaign_id: campaign.id,
      name: 'TEST Validate MaxHP Char',
    });
    await expect(characterService.updateStats(char.id, { max_hp: 0 })).rejects.toThrow();
    await prisma.character.update({
      where: { id: char.id },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
    await prisma.campaign.update({
      where: { id: campaign.id },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
  });

  it('rejects temporary_hp=-1 on updateStats', async () => {
    const campaign = await prisma.campaign.create({
      data: { name: 'TEST Validate TempHP Campaign' },
    });
    const char = await characterService.create({
      campaign_id: campaign.id,
      name: 'TEST Validate TempHP Char',
    });
    await expect(characterService.updateStats(char.id, { temporary_hp: -1 })).rejects.toThrow();
    await prisma.character.update({
      where: { id: char.id },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
    await prisma.campaign.update({
      where: { id: campaign.id },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
  });
});
