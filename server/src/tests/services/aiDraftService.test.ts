import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { aiDraftService } from '../../services/aiDraftService.js';
import { prisma } from '../../db/prismaClient.js';

let testCampaignId: string;
let testSessionId: string;

describe('aiDraftService', () => {
  beforeAll(async () => {
    const campaign = await prisma.campaign.create({
      data: { name: 'TEST AI Draft Campaign' },
    });
    testCampaignId = campaign.id;
    const session = await prisma.session.create({
      data: {
        campaign_id: testCampaignId,
        title: 'TEST AI Draft Session',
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

  // ========== Create Mock ==========

  describe('createMock', () => {
    it('creates a mock AI draft with default values', async () => {
      const draft = await aiDraftService.createMock(testCampaignId, {});
      expect(draft.id).toBeDefined();
      expect(draft.campaign_id).toBe(testCampaignId);
      expect(draft.draft_type).toBe('custom');
      expect(draft.draft_status).toBe('draft');
      expect(draft.generated_content).toContain('[Mock AI Draft]');
    });

    it('creates a mock AI draft with custom type and content', async () => {
      const draft = await aiDraftService.createMock(testCampaignId, {
        draft_type: 'npc',
        input_prompt: 'Create a blacksmith NPC',
        generated_content: 'A gruff dwarf blacksmith named Bronzebeard.',
        session_id: testSessionId,
        target_module: 'npcs',
        target_type: 'npc',
        notes: 'Test note',
      });
      expect(draft.draft_type).toBe('npc');
      expect(draft.input_prompt).toBe('Create a blacksmith NPC');
      expect(draft.generated_content).toBe('A gruff dwarf blacksmith named Bronzebeard.');
      expect(draft.session_id).toBe(testSessionId);
      expect(draft.target_module).toBe('npcs');
      expect(draft.target_type).toBe('npc');
      expect(draft.notes).toBe('Test note');
      expect(draft.draft_status).toBe('draft');
    });

    it('rejects invalid draft_type', async () => {
      await expect(aiDraftService.createMock(testCampaignId, {
        draft_type: 'invalid_type',
      })).rejects.toThrow('Invalid draft_type');
    });
  });

  // ========== Get By Id ==========

  describe('getById', () => {
    it('returns a draft by ID', async () => {
      const draft = await aiDraftService.createMock(testCampaignId, {});
      const found = await aiDraftService.getById(draft.id);
      expect(found.id).toBe(draft.id);
      expect(found.generated_content).toBe(draft.generated_content);
    });

    it('throws notFound for non-existent draft', async () => {
      await expect(aiDraftService.getById('non-existent-id')).rejects.toThrow('not found');
    });
  });

  // ========== List By Campaign ==========

  describe('listByCampaign', () => {
    it('lists drafts by campaign', async () => {
      const result = await aiDraftService.listByCampaign(testCampaignId);
      expect(result.data.length).toBeGreaterThanOrEqual(1);
      expect(result.total).toBeGreaterThanOrEqual(1);
    });
  });

  // ========== Update ==========

  describe('update', () => {
    it('updates edited_content and notes on a draft', async () => {
      const draft = await aiDraftService.createMock(testCampaignId, {});
      const updated = await aiDraftService.update(draft.id, {
        edited_content: 'Edited version of the draft',
        notes: 'Updated notes',
      });
      expect(updated.edited_content).toBe('Edited version of the draft');
      expect(updated.notes).toBe('Updated notes');
    });

    it('rejects update on confirmed draft', async () => {
      const draft = await aiDraftService.createMock(testCampaignId, {});
      await aiDraftService.confirm(draft.id);
      await expect(aiDraftService.update(draft.id, {
        edited_content: 'Should fail',
      })).rejects.toThrow('Cannot edit draft');
    });

    it('rejects update on rejected draft', async () => {
      const draft = await aiDraftService.createMock(testCampaignId, {});
      await aiDraftService.reject(draft.id, 'Not useful');
      await expect(aiDraftService.update(draft.id, {
        edited_content: 'Should fail',
      })).rejects.toThrow('Cannot edit draft');
    });

    it('rejects update on archived draft', async () => {
      const draft = await aiDraftService.createMock(testCampaignId, {});
      await aiDraftService.archive(draft.id);
      await expect(aiDraftService.update(draft.id, {
        edited_content: 'Should fail',
      })).rejects.toThrow('Cannot edit draft');
    });
  });

  // ========== Confirm ==========

  describe('confirm', () => {
    it('confirms a draft and sets confirmed_content', async () => {
      const draft = await aiDraftService.createMock(testCampaignId, {
        generated_content: 'Original content',
      });
      // Edit first to set edited_content
      await aiDraftService.update(draft.id, { edited_content: 'Edited content' });
      const confirmed = await aiDraftService.confirm(draft.id);
      expect(confirmed.draft_status).toBe('confirmed');
      // confirmed_content should be edited_content (preferred over generated_content)
      expect(confirmed.confirmed_content).toBe('Edited content');
      expect(confirmed.confirmed_at).toBeDefined();
    });

    it('uses generated_content when edited_content is null', async () => {
      const draft = await aiDraftService.createMock(testCampaignId, {
        generated_content: 'Only original',
      });
      const confirmed = await aiDraftService.confirm(draft.id);
      expect(confirmed.confirmed_content).toBe('Only original');
    });

    it('writes CampaignLog on confirm', async () => {
      const draft = await aiDraftService.createMock(testCampaignId, {});
      await aiDraftService.confirm(draft.id);

      const log = await prisma.campaignLog.findFirst({
        where: { related_id: draft.id, log_type: 'ai_draft_confirm' },
      });
      expect(log).toBeDefined();
      expect(log!.log_type).toBe('ai_draft_confirm');
      expect(log!.related_id).toBe(draft.id);
    });

    it('rejects double confirm', async () => {
      const draft = await aiDraftService.createMock(testCampaignId, {});
      await aiDraftService.confirm(draft.id);
      await expect(aiDraftService.confirm(draft.id)).rejects.toThrow('already confirmed');
    });

    it('rejects confirm on rejected draft', async () => {
      const draft = await aiDraftService.createMock(testCampaignId, {});
      await aiDraftService.reject(draft.id, 'No good');
      await expect(aiDraftService.confirm(draft.id)).rejects.toThrow('rejected draft cannot be confirmed');
    });

    it('rejects confirm on archived draft', async () => {
      const draft = await aiDraftService.createMock(testCampaignId, {});
      await aiDraftService.archive(draft.id);
      await expect(aiDraftService.confirm(draft.id)).rejects.toThrow('archived draft cannot be confirmed');
    });
  });

  // ========== Reject ==========

  describe('reject', () => {
    it('rejects a draft with reason', async () => {
      const draft = await aiDraftService.createMock(testCampaignId, {});
      const rejected = await aiDraftService.reject(draft.id, 'Not relevant');
      expect(rejected.draft_status).toBe('rejected');
      expect(rejected.rejection_reason).toBe('Not relevant');
      expect(rejected.rejected_at).toBeDefined();
    });

    it('rejects a draft without reason', async () => {
      const draft = await aiDraftService.createMock(testCampaignId, {});
      const rejected = await aiDraftService.reject(draft.id);
      expect(rejected.draft_status).toBe('rejected');
      expect(rejected.rejection_reason).toBeNull();
    });

    it('writes CampaignLog on reject', async () => {
      const draft = await aiDraftService.createMock(testCampaignId, {});
      await aiDraftService.reject(draft.id, 'Test reason');

      const log = await prisma.campaignLog.findFirst({
        where: { related_id: draft.id, log_type: 'ai_draft_reject' },
      });
      expect(log).toBeDefined();
      expect(log!.log_type).toBe('ai_draft_reject');
      expect(log!.related_id).toBe(draft.id);
    });

    it('rejects double reject', async () => {
      const draft = await aiDraftService.createMock(testCampaignId, {});
      await aiDraftService.reject(draft.id);
      await expect(aiDraftService.reject(draft.id)).rejects.toThrow('already rejected');
    });

    it('rejects reject on confirmed draft', async () => {
      const draft = await aiDraftService.createMock(testCampaignId, {});
      await aiDraftService.confirm(draft.id);
      await expect(aiDraftService.reject(draft.id)).rejects.toThrow('confirmed draft cannot be rejected');
    });

    it('rejects reject on archived draft', async () => {
      const draft = await aiDraftService.createMock(testCampaignId, {});
      await aiDraftService.archive(draft.id);
      await expect(aiDraftService.reject(draft.id)).rejects.toThrow('archived draft cannot be rejected');
    });
  });

  // ========== Archive ==========

  describe('archive', () => {
    it('archives a draft', async () => {
      const draft = await aiDraftService.createMock(testCampaignId, {});
      const archived = await aiDraftService.archive(draft.id);
      expect(archived.draft_status).toBe('archived');
      expect(archived.archived_at).toBeDefined();
    });

    it('rejects double archive', async () => {
      const draft = await aiDraftService.createMock(testCampaignId, {});
      await aiDraftService.archive(draft.id);
      await expect(aiDraftService.archive(draft.id)).rejects.toThrow('already archived');
    });

    it('allows archiving a confirmed draft', async () => {
      const draft = await aiDraftService.createMock(testCampaignId, {});
      await aiDraftService.confirm(draft.id);
      const archived = await aiDraftService.archive(draft.id);
      expect(archived.draft_status).toBe('archived');
    });

    it('allows archiving a rejected draft', async () => {
      const draft = await aiDraftService.createMock(testCampaignId, {});
      await aiDraftService.reject(draft.id, 'Bad');
      const archived = await aiDraftService.archive(draft.id);
      expect(archived.draft_status).toBe('archived');
    });
  });
});
