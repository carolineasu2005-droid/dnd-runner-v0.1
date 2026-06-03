import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { exportService } from '../../services/exportService.js';
import { prisma } from '../../db/prismaClient.js';
import * as fs from 'fs/promises';
import * as path from 'path';

let testCampaignId: string;
let globalRuleEntryId: string;

// Use a unique campaign name prefix that won't be caught by other test cleanup
const CAMPAIGN_PREFIX = 'EXPORT_TEST_';

// Use a temp exports directory for testing
const TEST_EXPORT_DIR = path.resolve('./data/test-exports');

describe('exportService', () => {
  beforeAll(async () => {
    // Clean up any previous test-exports
    await fs.rm(TEST_EXPORT_DIR, { recursive: true, force: true });
    await fs.mkdir(TEST_EXPORT_DIR, { recursive: true });
    process.env.EXPORT_DIR = TEST_EXPORT_DIR;

    // Clean any leftover test data first
    await prisma.campaign.updateMany({
      where: { name: { startsWith: CAMPAIGN_PREFIX }, deleted_at: null },
      data: { deleted_at: new Date(), status: 'deleted' },
    });

    // Create test campaign with full data
    const campaign = await prisma.campaign.create({
      data: {
        name: `${CAMPAIGN_PREFIX}Campaign`,
        description: 'For export testing',
        dm_notes: 'This is a DM secret note',
      },
    });
    testCampaignId = campaign.id;

    // Create a session
    await prisma.session.create({
      data: {
        campaign_id: testCampaignId,
        title: 'Test Session',
        session_index: 1,
      },
    });

    // Create a character
    const character = await prisma.character.create({
      data: {
        campaign_id: testCampaignId,
        name: 'Test Hero',
        class_name: 'Fighter',
        level: 3,
      },
    });

    // Create character stats
    await prisma.characterStats.create({
      data: {
        campaign_id: testCampaignId,
        character_id: character.id,
        str_score: 16, dex_score: 14, con_score: 14,
        int_score: 10, wis_score: 12, cha_score: 8,
        str_mod: 3, dex_mod: 2, con_mod: 2,
        int_mod: 0, wis_mod: 1, cha_mod: -1,
        proficiency_bonus: 2, armor_class: 16, initiative_mod: 2,
        speed: 30, max_hp: 28, current_hp: 28, temporary_hp: 0,
      },
    });

    // Create skill proficiency
    await prisma.skillProficiency.create({
      data: {
        campaign_id: testCampaignId,
        character_id: character.id,
        skill_key: 'athletics',
        ability_key: 'str',
        proficient: true,
      },
    });

    // Create saving throw proficiency
    await prisma.savingThrowProficiency.create({
      data: {
        campaign_id: testCampaignId,
        character_id: character.id,
        ability_key: 'str',
        proficient: true,
      },
    });

    // Create NPC with dm_secret
    await prisma.npc.create({
      data: {
        campaign_id: testCampaignId,
        name: 'Test NPC',
        npc_type: 'merchant',
        dm_secret: 'This is a secret',
        player_known_info: 'This is public info',
      },
    });

    // Create location
    await prisma.location.create({
      data: {
        campaign_id: testCampaignId,
        name: 'Test Town',
        location_type: 'town',
        description: 'A small town',
      },
    });

    // Create quest
    await prisma.quest.create({
      data: {
        campaign_id: testCampaignId,
        title: 'Test Quest',
        objective_text: 'Find the artifact',
      },
    });

    // Create dice roll
    await prisma.diceRoll.create({
      data: {
        campaign_id: testCampaignId,
        dice_expression: '1d20',
        roll_type: 'custom',
        advantage_state: 'normal',
        raw_rolls: JSON.stringify([10]),
        selected_roll: 10,
        total: 10,
      },
    });

    // Create campaign log (dm_only visibility)
    await prisma.campaignLog.create({
      data: {
        campaign_id: testCampaignId,
        log_type: 'manual',
        title: 'Test Log',
        content: 'Test log content',
        visibility: 'dm_only',
      },
    });

    // Create AI draft
    await prisma.aiDraft.create({
      data: {
        campaign_id: testCampaignId,
        draft_type: 'custom',
        draft_status: 'draft',
        input_prompt: 'Generate NPC',
        generated_content: 'Generated NPC content',
        context_snapshot: '{"secret":"this is DM context"}',
      },
    });

    // Create campaign-specific rule entry
    await prisma.ruleEntry.create({
      data: {
        campaign_id: testCampaignId,
        title: 'Test Rule',
        content: 'Test rule content',
        source_type: 'homebrew',
      },
    });

    // Create global rule entry (campaign_id = null)
    const globalEntry = await prisma.ruleEntry.create({
      data: {
        campaign_id: null,
        title: 'Global Test Rule',
        content: 'Global rule content',
        source_type: 'srd',
      },
    });
    globalRuleEntryId = globalEntry.id;
  });

  afterAll(async () => {
    // Clean up test campaign (soft delete)
    await prisma.campaign.updateMany({
      where: { name: { startsWith: CAMPAIGN_PREFIX }, deleted_at: null },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
    await prisma.$disconnect();

    // Clean up test export directory
    await fs.rm(TEST_EXPORT_DIR, { recursive: true, force: true });
  });

  // ========== Export success ==========

  describe('exportCampaign', () => {
    it('exports campaign successfully and writes file', async () => {
      const result = await exportService.exportCampaign(testCampaignId);
      expect(result.filePath).toBeDefined();
      expect(result.fileName).toBeDefined();
      expect(result.fileName).toContain(testCampaignId.slice(0, 12));

      // File actually exists
      await expect(fs.access(result.filePath)).resolves.toBeUndefined();

      // Read back and verify
      const content = await fs.readFile(result.filePath, 'utf-8');
      const data = JSON.parse(content);
      expect(data).toBeDefined();

      await fs.unlink(result.filePath);
    });

    it('includes top-level version fields in export JSON', async () => {
      const result = await exportService.exportCampaign(testCampaignId);
      const content = await fs.readFile(result.filePath, 'utf-8');
      const data = JSON.parse(content);

      expect(data.appVersion).toBe('0.1.0');
      expect(data.schemaVersion).toBe('0.1.0');
      expect(data.exportedAt).toBeDefined();
      expect(typeof data.exportedAt).toBe('string');
      expect(data.exportType).toBe('campaign');
      expect(data.sourceApp).toBe('dnd-runner-v0.1');

      await fs.unlink(result.filePath);
    });

    it('exports all required datasets', async () => {
      const result = await exportService.exportCampaign(testCampaignId);
      const content = await fs.readFile(result.filePath, 'utf-8');
      const data = JSON.parse(content);

      const datasets = [
        'campaign', 'sessions', 'characters', 'characterStats',
        'skillProficiencies', 'savingThrowProficiencies', 'npcs',
        'locations', 'quests', 'diceRolls', 'campaignLogs', 'aiDrafts', 'ruleEntries',
      ];
      for (const key of datasets) {
        expect(data).toHaveProperty(key);
      }

      // campaign is an object, not an array
      expect(typeof data.campaign).toBe('object');
      expect(data.campaign).not.toBeNull();

      // Data arrays exist (at least one item each where expected)
      expect(data.sessions.length).toBeGreaterThanOrEqual(1);
      expect(data.characters.length).toBeGreaterThanOrEqual(1);
      expect(data.characterStats.length).toBeGreaterThanOrEqual(1);
      expect(data.npcs.length).toBeGreaterThanOrEqual(1);
      expect(data.locations.length).toBeGreaterThanOrEqual(1);
      expect(data.quests.length).toBeGreaterThanOrEqual(1);
      expect(data.diceRolls.length).toBeGreaterThanOrEqual(1);
      expect(data.campaignLogs.length).toBeGreaterThanOrEqual(1);
      expect(data.aiDrafts.length).toBeGreaterThanOrEqual(1);
      expect(data.ruleEntries.length).toBeGreaterThanOrEqual(1);

      await fs.unlink(result.filePath);
    });

    it('excludes npcs.dm_secret from export', async () => {
      const result = await exportService.exportCampaign(testCampaignId);
      const content = await fs.readFile(result.filePath, 'utf-8');
      const data = JSON.parse(content);

      const npc = data.npcs[0];
      expect(npc.name).toBe('Test NPC');
      expect(npc.dm_secret).toBeUndefined();
      expect(npc.player_known_info).toBe('This is public info');

      await fs.unlink(result.filePath);
    });

    it('excludes campaign.dm_notes from export', async () => {
      const result = await exportService.exportCampaign(testCampaignId);
      const content = await fs.readFile(result.filePath, 'utf-8');
      const data = JSON.parse(content);

      expect(data.campaign.dm_notes).toBeUndefined();
      expect(data.campaign.name).toBe(`${CAMPAIGN_PREFIX}Campaign`);

      await fs.unlink(result.filePath);
    });

    it('excludes aiDrafts.context_snapshot from export', async () => {
      const result = await exportService.exportCampaign(testCampaignId);
      const content = await fs.readFile(result.filePath, 'utf-8');
      const data = JSON.parse(content);

      const draft = data.aiDrafts[0];
      expect(draft.input_prompt).toBe('Generate NPC');
      expect(draft.context_snapshot).toBeUndefined();

      await fs.unlink(result.filePath);
    });

    it('includes campaignLogs with dm_only visibility (backup export)', async () => {
      const result = await exportService.exportCampaign(testCampaignId);
      const content = await fs.readFile(result.filePath, 'utf-8');
      const data = JSON.parse(content);

      const dmOnlyLog = data.campaignLogs.find(
        (l: { visibility: string }) => l.visibility === 'dm_only',
      );
      expect(dmOnlyLog).toBeDefined();
      expect(dmOnlyLog.title).toBe('Test Log');

      await fs.unlink(result.filePath);
    });

    it('includes both campaign-specific and global rule entries', async () => {
      const result = await exportService.exportCampaign(testCampaignId);
      const content = await fs.readFile(result.filePath, 'utf-8');
      const data = JSON.parse(content);

      const campaignRules = data.ruleEntries.filter(
        (r: { campaign_id: string | null }) => r.campaign_id === testCampaignId,
      );
      const globalRules = data.ruleEntries.filter(
        (r: { campaign_id: string | null }) => r.campaign_id === null,
      );

      expect(campaignRules.length).toBeGreaterThanOrEqual(1);
      expect(globalRules.length).toBeGreaterThanOrEqual(1);
      expect(globalRules.some((r: { id: string }) => r.id === globalRuleEntryId)).toBe(true);

      await fs.unlink(result.filePath);
    });

    it('exports campaign name and metadata correctly', async () => {
      const result = await exportService.exportCampaign(testCampaignId);
      const content = await fs.readFile(result.filePath, 'utf-8');
      const data = JSON.parse(content);

      expect(data.campaign.name).toBe(`${CAMPAIGN_PREFIX}Campaign`);
      expect(data.appVersion).toBeDefined();
      expect(data.schemaVersion).toBeDefined();

      await fs.unlink(result.filePath);
    });

    it('returns error for non-existent campaign', async () => {
      await expect(
        exportService.exportCampaign('nonexistent-campaign-id'),
      ).rejects.toThrow('not found');
    });

    it('generates unique filenames for consecutive exports', async () => {
      const result1 = await exportService.exportCampaign(testCampaignId);
      // Small delay to get different ms timestamp
      await new Promise(r => setTimeout(r, 15));
      const result2 = await exportService.exportCampaign(testCampaignId);

      expect(result1.fileName).not.toBe(result2.fileName);
      expect(result1.filePath).not.toBe(result2.filePath);

      // Both files exist
      await expect(fs.access(result1.filePath)).resolves.toBeUndefined();
      await expect(fs.access(result2.filePath)).resolves.toBeUndefined();

      await fs.unlink(result1.filePath);
      await fs.unlink(result2.filePath);
    });
  });

  // ========== listExports ==========

  describe('listExports', () => {
    it('lists exported files', async () => {
      const result = await exportService.exportCampaign(testCampaignId);
      const list = await exportService.listExports();
      expect(list.length).toBeGreaterThanOrEqual(1);

      const found = list.find((f) => f.fileName === result.fileName);
      expect(found).toBeDefined();
      expect(found!.size).toBeGreaterThan(0);

      await fs.unlink(result.filePath);
    });
  });
});
