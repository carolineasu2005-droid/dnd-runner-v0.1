import { describe, it, expect, afterAll } from 'vitest';
import { questService } from '../../services/questService.js';
import { prisma } from '../../db/prismaClient.js';

let testCampaignId: string;

describe('questService', () => {
  afterAll(async () => {
    const testQuests = await prisma.quest.findMany({
      where: { title: { startsWith: 'TEST' }, deleted_at: null },
      select: { id: true },
    });
    for (const q of testQuests) {
      await prisma.quest.update({
        where: { id: q.id },
        data: { deleted_at: new Date() },
      });
    }
  });

  it('creates a quest', async () => {
    const campaign = await prisma.campaign.create({
      data: { name: 'TEST Quest Service Campaign' },
    });
    testCampaignId = campaign.id;

    const quest = await questService.create({
      campaign_id: testCampaignId,
      title: 'TEST Find the Artifact',
      objective_text: 'Retrieve the lost artifact',
    });

    expect(quest).toBeDefined();
    expect(quest.title).toBe('TEST Find the Artifact');
    expect(quest.objective_text).toBe('Retrieve the lost artifact');
    expect(quest.quest_status).toBe('not_started');
  });

  it('updates a quest', async () => {
    const list = await questService.listByCampaign(testCampaignId);
    const quest = list.data[0];

    const updated = await questService.update(quest.id, {
      title: 'TEST Find the Relic',
      quest_status: 'active',
    });

    expect(updated.title).toBe('TEST Find the Relic');
    expect(updated.quest_status).toBe('active');
  });

  it('soft-deletes a quest', async () => {
    const list = await questService.listByCampaign(testCampaignId);
    const quest = list.data[0];

    await questService.softDelete(quest.id);

    const list2 = await questService.listByCampaign(testCampaignId);
    expect(list2.data.find((q: { id: string }) => q.id === quest.id)).toBeUndefined();
  });

  it('rejects empty title on create', async () => {
    await expect(questService.create({
      campaign_id: testCampaignId,
      title: '',
    })).rejects.toThrow();
  });
});
