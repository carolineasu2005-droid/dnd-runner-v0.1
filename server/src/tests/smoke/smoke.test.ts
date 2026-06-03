import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { prisma } from '../../db/prismaClient.js';
import { campaignService } from '../../services/campaignService.js';
import { sessionService } from '../../services/sessionService.js';
import { characterService } from '../../services/characterService.js';
import { npcService } from '../../services/npcService.js';
import { locationService } from '../../services/locationService.js';
import { questService } from '../../services/questService.js';
import { diceService } from '../../services/diceService.js';
import { campaignLogService } from '../../services/campaignLogService.js';
import { aiDraftService } from '../../services/aiDraftService.js';
import { backupService } from '../../services/backupService.js';
import { exportService } from '../../services/exportService.js';
import * as fs from 'fs/promises';
import * as path from 'path';

const SMOKE_EXPORT_DIR = path.resolve('./data/smoke-test-exports');
const SMOKE_BACKUP_DIR = path.resolve('./data/smoke-test-backups');

// Store original env
const origExportDir = process.env.EXPORT_DIR;
const origBackupDir = process.env.BACKUP_DIR;

describe('Alpha Smoke Test', () => {
  let campaignId: string;
  let sessionId: string;

  beforeAll(async () => {
    process.env.EXPORT_DIR = SMOKE_EXPORT_DIR;
    process.env.BACKUP_DIR = SMOKE_BACKUP_DIR;
  });

  afterAll(async () => {
    // Restore env
    if (origExportDir) process.env.EXPORT_DIR = origExportDir;
    else delete process.env.EXPORT_DIR;
    if (origBackupDir) process.env.BACKUP_DIR = origBackupDir;
    else delete process.env.BACKUP_DIR;

    await fs.rm(SMOKE_EXPORT_DIR, { recursive: true, force: true }).catch(() => {});
    await fs.rm(SMOKE_BACKUP_DIR, { recursive: true, force: true }).catch(() => {});
    await prisma.$disconnect();
  });

  it('1. creates a Campaign', async () => {
    const campaign = await campaignService.create({ name: 'SMOKE Test Campaign' });
    expect(campaign).toBeDefined();
    expect(campaign.id).toBeDefined();
    expect(campaign.name).toBe('SMOKE Test Campaign');
    campaignId = campaign.id;
  });

  it('2. creates a Session under the campaign', async () => {
    const session = await sessionService.create({
      campaign_id: campaignId,
      title: 'SMOKE Session 1',
      session_index: 1,
    });
    expect(session).toBeDefined();
    expect(session.campaign_id).toBe(campaignId);
    expect(session.title).toBe('SMOKE Session 1');
    sessionId = session.id;
  });

  it('3. creates a Character with stats', async () => {
    const char = await characterService.create({
      campaign_id: campaignId,
      name: 'SMOKE Fighter',
      class_name: 'Fighter',
      level: 3,
      race_or_species: 'Human',
    });
    expect(char).toBeDefined();
    expect(char.name).toBe('SMOKE Fighter');
    expect(char.stats).toBeDefined();
    expect(char.stats!.str_score).toBe(10);
    expect(char.stats!.proficiency_bonus).toBe(2);
  });

  it('4. creates an NPC', async () => {
    const npc = await npcService.create({
      campaign_id: campaignId,
      name: 'SMOKE Merchant',
      npc_type: 'merchant',
      attitude: 'friendly',
    });
    expect(npc).toBeDefined();
    expect(npc.name).toBe('SMOKE Merchant');
    expect(npc.attitude).toBe('friendly');
  });

  it('5. creates a Location', async () => {
    const loc = await locationService.create({
      campaign_id: campaignId,
      name: 'SMOKE Town Square',
      location_type: 'landmark',
      description: 'The central square',
    });
    expect(loc).toBeDefined();
    expect(loc.name).toBe('SMOKE Town Square');
    expect(loc.location_type).toBe('landmark');
  });

  it('6. creates a Quest', async () => {
    const quest = await questService.create({
      campaign_id: campaignId,
      title: 'SMOKE Find the Gem',
      objective_text: 'Retrieve the lost gem',
    });
    expect(quest).toBeDefined();
    expect(quest.title).toBe('SMOKE Find the Gem');
    expect(quest.quest_status).toBe('not_started');
  });

  it('7. rolls 1d20+5', async () => {
    const roll = await diceService.roll({
      campaign_id: campaignId,
      session_id: sessionId,
      dice_expression: '1d20+5',
      roll_type: 'ability_check',
    });
    expect(roll).toBeDefined();
    expect(roll.dice_expression).toBe('1d20+5');
    expect(roll.total).toBeGreaterThanOrEqual(6);  // min 1+5
    expect(roll.total).toBeLessThanOrEqual(25);    // max 20+5
    expect(roll.raw_rolls).toHaveLength(1);
  });

  it('8. roll creates CampaignLog', async () => {
    const roll = await diceService.roll({
      campaign_id: campaignId,
      session_id: sessionId,
      dice_expression: '1d20',
      roll_type: 'skill_check',
      ability_key: 'dex',
      skill_key: 'stealth',
    });

    const logs = await campaignLogService.listByCampaign(campaignId);
    const diceLog = logs.data.find((l) => l.related_id === roll.id);
    expect(diceLog).toBeDefined();
    expect(diceLog!.log_type).toBe('dice_roll');
    expect(diceLog!.related_type).toBe('dice_roll');
  });

  it('9. creates a manual CampaignLog', async () => {
    const log = await campaignLogService.create({
      campaign_id: campaignId,
      log_type: 'manual',
      title: 'SMOKE Manual Log',
      content: 'DM note: this happened',
      visibility: 'dm_only',
    });
    expect(log).toBeDefined();
    expect(log.log_type).toBe('manual');
    expect(log.visibility).toBe('dm_only');
  });

  it('10. creates a mock AI Draft', async () => {
    const draft = await aiDraftService.createMock(campaignId, {
      draft_type: 'custom',
      input_prompt: 'SMOKE test prompt',
      generated_content: 'SMOKE generated content',
    });
    expect(draft).toBeDefined();
    expect(draft.draft_status).toBe('draft');
    expect(draft.input_prompt).toBe('SMOKE test prompt');
  });

  it('11. rejects an AI Draft', async () => {
    const draft = await aiDraftService.createMock(campaignId, {
      draft_type: 'custom',
      input_prompt: 'SMOKE reject test',
    });

    const rejected = await aiDraftService.reject(draft.id, 'SMOKE rejection reason');
    expect(rejected.draft_status).toBe('rejected');
    expect(rejected.rejection_reason).toBe('SMOKE rejection reason');
  });

  it('12. exports JSON', async () => {
    const result = await exportService.exportCampaign(campaignId);
    expect(result.filePath).toBeDefined();
    expect(result.fileName).toContain(campaignId.slice(0, 12));
    expect(result.fileName).toMatch(/\.json$/);

    // File written to disk
    await expect(fs.access(result.filePath)).resolves.toBeUndefined();

    // Validate JSON structure
    const content = await fs.readFile(result.filePath, 'utf-8');
    const data = JSON.parse(content);
    expect(data.appVersion).toBe('0.1.0');
    expect(data.schemaVersion).toBe('0.1.0');
    expect(data.campaign.id).toBe(campaignId);
    expect(data.campaignLogs.length).toBeGreaterThanOrEqual(1);

    await fs.unlink(result.filePath).catch(() => {});
  });

  it('13. creates a manual backup', async () => {
    const backup = await backupService.createBackup(campaignId, 'SMOKE test backup');
    expect(backup).toBeDefined();
    expect(backup.status).toBe('completed');
    expect(backup.file_size_bytes).toBeGreaterThan(0);

    // File exists
    await expect(fs.access(backup.file_path)).resolves.toBeUndefined();

    // Metadata in DB
    const fromDb = await prisma.backup.findUnique({ where: { id: backup.id } });
    expect(fromDb).not.toBeNull();
    expect(fromDb!.reason).toBe('SMOKE test backup');
  });

  it('14. verifies data persists (campaign still exists)', async () => {
    const campaign = await prisma.campaign.findUnique({ where: { id: campaignId } });
    expect(campaign).not.toBeNull();
    expect(campaign!.name).toBe('SMOKE Test Campaign');
    expect(campaign!.deleted_at).toBeNull();

    // Sessions still exist
    const sessions = await prisma.session.findMany({
      where: { campaign_id: campaignId, deleted_at: null },
    });
    expect(sessions.length).toBeGreaterThanOrEqual(1);

    // Characters still exist
    const chars = await prisma.character.findMany({
      where: { campaign_id: campaignId, deleted_at: null },
    });
    expect(chars.length).toBeGreaterThanOrEqual(1);

    // NPCs still exist
    const npcs = await prisma.npc.findMany({
      where: { campaign_id: campaignId, deleted_at: null },
    });
    expect(npcs.length).toBeGreaterThanOrEqual(1);
  });
});
