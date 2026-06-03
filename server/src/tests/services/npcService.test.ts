import { describe, it, expect, afterAll } from 'vitest';
import { npcService } from '../../services/npcService.js';
import { prisma } from '../../db/prismaClient.js';

let testCampaignId: string;

describe('npcService', () => {
  afterAll(async () => {
    const testNpcs = await prisma.npc.findMany({
      where: { name: { startsWith: 'TEST' }, deleted_at: null },
      select: { id: true },
    });
    for (const n of testNpcs) {
      await prisma.npc.update({
        where: { id: n.id },
        data: { deleted_at: new Date() },
      });
    }
  });

  it('creates an NPC', async () => {
    const campaign = await prisma.campaign.create({
      data: { name: 'TEST NPC Service Campaign' },
    });
    testCampaignId = campaign.id;

    const npc = await npcService.create({
      campaign_id: testCampaignId,
      name: 'TEST Vendor',
      npc_type: 'merchant',
      attitude: 'friendly',
    });

    expect(npc).toBeDefined();
    expect(npc.name).toBe('TEST Vendor');
    expect(npc.npc_type).toBe('merchant');
    expect(npc.attitude).toBe('friendly');
  });

  it('updates an NPC', async () => {
    const list = await npcService.listByCampaign(testCampaignId);
    const npc = list.data[0];

    const updated = await npcService.update(npc.id, {
      name: 'TEST Vendor Updated',
      attitude: 'neutral',
    });

    expect(updated.name).toBe('TEST Vendor Updated');
    expect(updated.attitude).toBe('neutral');
  });

  it('soft-deletes an NPC', async () => {
    const list = await npcService.listByCampaign(testCampaignId);
    const npc = list.data[0];

    await npcService.softDelete(npc.id);

    const list2 = await npcService.listByCampaign(testCampaignId);
    expect(list2.data.find((n: { id: string }) => n.id === npc.id)).toBeUndefined();
  });

  it('rejects empty name on create', async () => {
    await expect(npcService.create({
      campaign_id: testCampaignId,
      name: '',
    })).rejects.toThrow();
  });
});
