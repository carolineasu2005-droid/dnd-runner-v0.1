import { describe, it, expect, afterAll } from 'vitest';
import { sessionService } from '../../services/sessionService.js';
import { prisma } from '../../db/prismaClient.js';

let testCampaignId: string;

describe('sessionService', () => {
  afterAll(async () => {
    const testSessions = await prisma.session.findMany({
      where: { title: { startsWith: 'TEST' }, deleted_at: null },
      select: { id: true },
    });
    for (const s of testSessions) {
      await prisma.session.update({
        where: { id: s.id },
        data: { deleted_at: new Date() },
      });
    }
    await prisma.$disconnect();
  });

  it('creates a session', async () => {
    const campaign = await prisma.campaign.create({
      data: { name: 'TEST Session Service Campaign' },
    });
    testCampaignId = campaign.id;

    const session = await sessionService.create({
      campaign_id: testCampaignId,
      title: 'TEST Session 1',
      session_index: 1,
    });

    expect(session).toBeDefined();
    expect(session.title).toBe('TEST Session 1');
    expect(session.session_index).toBe(1);
    expect(session.status).toBe('planned');
  });

  it('lists sessions by campaign', async () => {
    const result = await sessionService.listByCampaign(testCampaignId);
    expect(result.data.length).toBeGreaterThanOrEqual(1);
    expect(result.total).toBeGreaterThanOrEqual(1);
  });

  it('gets session by ID', async () => {
    const list = await sessionService.listByCampaign(testCampaignId);
    const session = list.data[0];

    const found = await sessionService.getById(session.id);
    expect(found.id).toBe(session.id);
    expect(found.title).toBe(session.title);
  });

  it('starts a session', async () => {
    const list = await sessionService.listByCampaign(testCampaignId);
    const session = list.data[0];

    const started = await sessionService.start(session.id);
    expect(started.status).toBe('active');
    expect(started.started_at).not.toBeNull();
  });

  it('ends a session', async () => {
    const list = await sessionService.listByCampaign(testCampaignId);
    // Get the started session
    const session = list.data.find((s: { status: string }) => s.status === 'active') || list.data[0];
    // Start if not already
    const active = session.status === 'active' ? session : await sessionService.start(session.id);

    const ended = await sessionService.end(active.id);
    expect(ended.status).toBe('ended');
    expect(ended.ended_at).not.toBeNull();
  });

  it('updates a session', async () => {
    const campaign2 = await prisma.campaign.create({
      data: { name: 'TEST Session Update Campaign' },
    });
    const session = await sessionService.create({
      campaign_id: campaign2.id,
      title: 'TEST To Update',
      session_index: 1,
    });

    const updated = await sessionService.update(session.id, {
      title: 'TEST Updated',
      summary: 'A great session',
    });

    expect(updated.title).toBe('TEST Updated');
    expect(updated.summary).toBe('A great session');

    await prisma.session.update({
      where: { id: session.id },
      data: { deleted_at: new Date() },
    });
    await prisma.campaign.update({
      where: { id: campaign2.id },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
  });

  it('rejects empty title on create', async () => {
    await expect(sessionService.create({
      campaign_id: testCampaignId,
      title: '',
      session_index: 99,
    })).rejects.toThrow();
  });

  it('soft-deletes a session', async () => {
    const list = await sessionService.listByCampaign(testCampaignId);
    const session = list.data[0];

    await sessionService.softDelete(session.id);

    const list2 = await sessionService.listByCampaign(testCampaignId);
    expect(list2.data.find((s: { id: string }) => s.id === session.id)).toBeUndefined();
  });
});
