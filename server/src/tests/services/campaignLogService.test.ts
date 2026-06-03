import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { campaignLogService } from '../../services/campaignLogService.js';
import { prisma } from '../../db/prismaClient.js';

let testCampaignId: string;
let testSessionId: string;

describe('campaignLogService', () => {
  beforeAll(async () => {
    const campaign = await prisma.campaign.create({
      data: { name: 'TEST Log Campaign' },
    });
    testCampaignId = campaign.id;
    const session = await prisma.session.create({
      data: {
        campaign_id: testCampaignId,
        title: 'TEST Log Session',
        session_index: 1,
      },
    });
    testSessionId = session.id;
  });

  afterAll(async () => {
    await prisma.campaign.updateMany({
      where: { name: { startsWith: 'TEST' }, deleted_at: null },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
    await prisma.$disconnect();
  });

  describe('manual log creation', () => {
    it('creates a manual log', async () => {
      const log = await campaignLogService.create({
        campaign_id: testCampaignId,
        log_type: 'manual',
        title: 'Test manual log',
        content: 'This is a test manual log entry.',
        visibility: 'dm_only',
      });
      expect(log.id).toBeDefined();
      expect(log.log_type).toBe('manual');
      expect(log.title).toBe('Test manual log');
      expect(log.content).toBe('This is a test manual log entry.');
      expect(log.visibility).toBe('dm_only');
    });

    it('creates a manual log with player_visible visibility', async () => {
      const log = await campaignLogService.create({
        campaign_id: testCampaignId,
        log_type: 'manual',
        content: 'Player visible log',
        visibility: 'player_visible',
      });
      expect(log.visibility).toBe('player_visible');
    });

    it('creates a DM ruling log', async () => {
      const log = await campaignLogService.create({
        campaign_id: testCampaignId,
        log_type: 'dm_ruling',
        title: 'DM Ruling',
        content: 'The DC was 15, PC rolled 17, success.',
        visibility: 'player_visible',
      });
      expect(log.log_type).toBe('dm_ruling');
    });
  });

  describe('query logs', () => {
    it('lists logs by campaign', async () => {
      // Create a log first
      await campaignLogService.create({
        campaign_id: testCampaignId,
        log_type: 'manual',
        content: 'Query test log',
      });

      const result = await campaignLogService.listByCampaign(testCampaignId);
      expect(result.data.length).toBeGreaterThanOrEqual(1);
      expect(result.total).toBeGreaterThanOrEqual(1);
    });

    it('lists logs by session', async () => {
      await campaignLogService.create({
        campaign_id: testCampaignId,
        session_id: testSessionId,
        log_type: 'manual',
        content: 'Session-scoped log',
      });

      const result = await campaignLogService.listBySession(testSessionId);
      expect(result.data.length).toBeGreaterThanOrEqual(1);
      expect(result.data[0].session_id).toBe(testSessionId);
    });
  });

  describe('update and revision_history', () => {
    it('updates a log and appends revision_history', async () => {
      const log = await campaignLogService.create({
        campaign_id: testCampaignId,
        log_type: 'manual',
        title: 'Original title',
        content: 'Original content',
      });

      expect(log.revision_history).toBeNull();

      // Update
      const updated = await campaignLogService.update(log.id, {
        title: 'Updated title',
        content: 'Updated content',
      });

      expect(updated.title).toBe('Updated title');
      expect(updated.content).toBe('Updated content');

      // Check revision_history
      const history = JSON.parse(updated.revision_history!);
      expect(history).toHaveLength(1);
      expect(history[0].title).toBe('Original title');
      expect(history[0].content).toBe('Original content');
    });

    it('appends multiple revisions', async () => {
      const log = await campaignLogService.create({
        campaign_id: testCampaignId,
        log_type: 'manual',
        title: 'V1',
        content: 'Content v1',
      });

      // First revision
      const v2 = await campaignLogService.update(log.id, { title: 'V2' });
      expect(JSON.parse(v2.revision_history!)).toHaveLength(1);

      // Second revision
      const v3 = await campaignLogService.update(log.id, { title: 'V3' });
      expect(JSON.parse(v3.revision_history!)).toHaveLength(2);
      expect(JSON.parse(v3.revision_history!)[1].title).toBe('V2');
    });
  });
});
