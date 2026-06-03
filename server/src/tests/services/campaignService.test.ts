import { describe, it, expect, afterAll } from 'vitest';
import { campaignService } from '../../services/campaignService.js';
import { campaignLogService } from '../../services/campaignLogService.js';
import { prisma } from '../../db/prismaClient.js';

describe('campaignService', () => {
  afterAll(async () => {
    // Soft-delete test campaigns
    const testCampaigns = await prisma.campaign.findMany({
      where: { name: { startsWith: 'TEST' }, deleted_at: null },
      select: { id: true },
    });
    for (const c of testCampaigns) {
      await prisma.campaign.update({
        where: { id: c.id },
        data: { deleted_at: new Date(), status: 'deleted' },
      });
    }
  });

  it('does NOT have hardDelete method', () => {
    expect((campaignService as Record<string, unknown>).hardDelete).toBeUndefined();
  });

  it('create() creates a campaign and its initial CampaignLog', async () => {
    const campaign = await campaignService.create({ name: 'TEST Campaign Log Test' });
    expect(campaign).toBeDefined();
    expect(campaign.name).toBe('TEST Campaign Log Test');
    expect(campaign.id).toBeDefined();

    // Verify CampaignLog was created
    const logs = await campaignLogService.listByCampaign(campaign.id);
    expect(logs.data.length).toBeGreaterThanOrEqual(1);
    expect(logs.data[0].log_type).toBe('system');
    expect(logs.data[0].title).toBe('战役创建');
  });

  it('campaignLogService has createWithTx helper', () => {
    expect((campaignLogService as Record<string, unknown>).createWithTx).toBeTypeOf('function');
  });
});
