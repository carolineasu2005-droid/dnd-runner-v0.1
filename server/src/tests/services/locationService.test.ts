import { describe, it, expect, afterAll } from 'vitest';
import { locationService } from '../../services/locationService.js';
import { prisma } from '../../db/prismaClient.js';

let testCampaignId: string;

describe('locationService', () => {
  afterAll(async () => {
    const testLocs = await prisma.location.findMany({
      where: { name: { startsWith: 'TEST' }, deleted_at: null },
      select: { id: true },
    });
    for (const l of testLocs) {
      await prisma.location.update({
        where: { id: l.id },
        data: { deleted_at: new Date() },
      });
    }
  });

  it('creates a location', async () => {
    const campaign = await prisma.campaign.create({
      data: { name: 'TEST Loc Service Campaign' },
    });
    testCampaignId = campaign.id;

    const loc = await locationService.create({
      campaign_id: testCampaignId,
      name: 'TEST Tavern',
      location_type: 'building',
      description: 'A cozy tavern',
    });

    expect(loc).toBeDefined();
    expect(loc.name).toBe('TEST Tavern');
    expect(loc.location_type).toBe('building');
    expect(loc.description).toBe('A cozy tavern');
  });

  it('updates a location', async () => {
    const list = await locationService.listByCampaign(testCampaignId);
    const loc = list.data[0];

    const updated = await locationService.update(loc.id, {
      name: 'TEST Inn',
      current_status: 'dangerous',
    });

    expect(updated.name).toBe('TEST Inn');
    expect(updated.current_status).toBe('dangerous');
  });

  it('soft-deletes a location', async () => {
    const list = await locationService.listByCampaign(testCampaignId);
    const loc = list.data[0];

    await locationService.softDelete(loc.id);

    const list2 = await locationService.listByCampaign(testCampaignId);
    expect(list2.data.find((l: { id: string }) => l.id === loc.id)).toBeUndefined();
  });

  it('rejects empty name on create', async () => {
    await expect(locationService.create({
      campaign_id: testCampaignId,
      name: '',
    })).rejects.toThrow();
  });
});
