import { prisma } from '../db/prismaClient.js';
import { appConfig } from '../config/appConfig.js';
import { notFound } from '../lib/errors.js';
import * as fs from 'fs/promises';
import * as path from 'path';

const EXPORT_DIR = process.env.EXPORT_DIR || './data/exports';

export interface CampaignExportJson {
  appVersion: string;
  schemaVersion: string;
  exportedAt: string;
  exportType: string;
  sourceApp: string;
  campaign: unknown;
  sessions: unknown[];
  characters: unknown[];
  characterStats: unknown[];
  skillProficiencies: unknown[];
  savingThrowProficiencies: unknown[];
  npcs: unknown[];
  locations: unknown[];
  quests: unknown[];
  diceRolls: unknown[];
  campaignLogs: unknown[];
  aiDrafts: unknown[];
  ruleEntries: unknown[];
}

export const exportService = {
  async exportCampaign(campaignId: string): Promise<{ filePath: string; fileName: string }> {
    // Verify campaign exists and select fields (exclude dm_notes)
    const campaign = await prisma.campaign.findFirst({
      where: { id: campaignId, deleted_at: null },
      select: {
        id: true, name: true, description: true, status: true,
        ruleset_id: true, ruleset_name: true, ruleset_family: true,
        ruleset_version: true, srd_version: true, ruleset_note: true,
        current_session_id: true, current_location_id: true, current_game_time: true,
        schema_version: true,
        created_at: true, updated_at: true, archived_at: true, deleted_at: true,
      },
    });
    if (!campaign) notFound(`Campaign '${campaignId}' not found.`);

    // Fetch all related data in parallel
    const [
      sessions,
      characters,
      characterStats,
      skillProficiencies,
      savingThrowProficiencies,
      npcs,
      locations,
      quests,
      diceRolls,
      campaignLogs,
      aiDrafts,
      ruleEntries,
    ] = await Promise.all([
      prisma.session.findMany({ where: { campaign_id: campaignId } }),
      prisma.character.findMany({ where: { campaign_id: campaignId } }),
      prisma.characterStats.findMany({ where: { campaign_id: campaignId } }),
      prisma.skillProficiency.findMany({ where: { campaign_id: campaignId } }),
      prisma.savingThrowProficiency.findMany({ where: { campaign_id: campaignId } }),
      // NPCs: exclude dm_secret
      prisma.npc.findMany({
        where: { campaign_id: campaignId },
        select: {
          id: true, campaign_id: true, name: true, npc_type: true,
          identity: true, location_id: true, attitude: true, alive_status: true,
          player_known_info: true, notes: true, schema_version: true,
          created_at: true, updated_at: true, archived_at: true, deleted_at: true,
        },
      }),
      prisma.location.findMany({ where: { campaign_id: campaignId } }),
      prisma.quest.findMany({ where: { campaign_id: campaignId } }),
      prisma.diceRoll.findMany({ where: { campaign_id: campaignId } }),
      // CampaignLogs: all exported (full backup export for DM)
      prisma.campaignLog.findMany({ where: { campaign_id: campaignId } }),
      // AiDrafts: exclude context_snapshot (may contain DM context)
      prisma.aiDraft.findMany({
        where: { campaign_id: campaignId },
        select: {
          id: true, campaign_id: true, session_id: true, draft_type: true,
          draft_status: true, input_prompt: true,
          generated_content: true, edited_content: true, confirmed_content: true,
          raw_output: true, validated_output: true, target_module: true,
          target_type: true, target_id: true, rejection_reason: true,
          notes: true, schema_version: true,
          created_at: true, updated_at: true, confirmed_at: true,
          rejected_at: true, archived_at: true,
        },
      }),
      // RuleEntries: campaign-specific + global
      prisma.ruleEntry.findMany({
        where: { OR: [{ campaign_id: campaignId }, { campaign_id: null }] },
      }),
    ]);

    const exportedAt = new Date().toISOString();
    const appVersion = appConfig.appVersion;
    const schemaVersion = '0.1.0';

    // Build export object — flat structure with version fields at top level
    const exportData: CampaignExportJson = {
      appVersion,
      schemaVersion,
      exportedAt,
      exportType: 'campaign',
      sourceApp: 'dnd-runner-v0.1',
      campaign,
      sessions,
      characters,
      characterStats,
      skillProficiencies,
      savingThrowProficiencies,
      npcs,
      locations,
      quests,
      diceRolls,
      campaignLogs,
      aiDrafts,
      ruleEntries,
    };

    // Ensure export directory exists
    const resolvedDir = path.resolve(EXPORT_DIR);
    await fs.mkdir(resolvedDir, { recursive: true });

    // Write file — filename includes campaignId + ms timestamp to avoid collision
    const now = new Date();
    const tsMs = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}_${String(now.getMilliseconds()).padStart(3, '0')}`;
    const safeName = campaign!.name.replace(/[^a-zA-Z0-9_\u4e00-\u9fff]/g, '_').slice(0, 48);
    const campaignIdShort = campaignId.slice(0, 12);
    const fileName = `campaign_${safeName}_${campaignIdShort}_${tsMs}.json`;
    const filePath = path.join(resolvedDir, fileName);

    await fs.writeFile(filePath, JSON.stringify(exportData, null, 2), 'utf-8');

    return { filePath, fileName };
  },

  async listExports(): Promise<{ fileName: string; filePath: string; size: number; createdAt: string }[]> {
    const resolvedDir = path.resolve(EXPORT_DIR);
    try {
      await fs.access(resolvedDir);
    } catch {
      return [];
    }

    const files = await fs.readdir(resolvedDir);
    const jsonFiles = files.filter(f => f.endsWith('.json'));

    const result = await Promise.all(
      jsonFiles.map(async (f) => {
        const fp = path.join(resolvedDir, f);
        try {
          const stat = await fs.stat(fp);
          return {
            fileName: f,
            filePath: fp,
            size: stat.size,
            createdAt: stat.birthtime.toISOString(),
          };
        } catch {
          return null;
        }
      }),
    );

    return result.filter((r): r is NonNullable<typeof r> => r !== null)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async exportCharacter(_characterId: string) {
    return { filePath: '', fileName: '' };
  },
};
