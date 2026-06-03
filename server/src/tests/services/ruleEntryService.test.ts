import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { ruleEntryService, RULE_ENTRY_NO_MATCH_MESSAGE } from '../../services/ruleEntryService.js';
import { prisma } from '../../db/prismaClient.js';

let testCampaignId: string;
let otherCampaignId: string;
let testRuleEntryId: string;
let globalRuleEntryId: string;

describe('ruleEntryService', () => {
  beforeAll(async () => {
    const campaign = await prisma.campaign.create({
      data: { name: 'TEST RuleEntry Campaign' },
    });
    testCampaignId = campaign.id;

    const otherCampaign = await prisma.campaign.create({
      data: { name: 'TEST Other Campaign For Rules' },
    });
    otherCampaignId = otherCampaign.id;

    // Create a campaign-specific rule entry
    const entry = await prisma.ruleEntry.create({
      data: {
        campaign_id: testCampaignId,
        title: 'Grappling Rules',
        category: 'combat',
        content: 'To grapple a target, make a Strength (Athletics) check contested by the target\'s Strength (Athletics) or Dexterity (Acrobatics) check.',
        content_summary: 'Strength (Athletics) vs Strength (Athletics) or Dexterity (Acrobatics)',
        source_type: 'srd',
        tags: 'grapple,combat,athletics,acrobatics',
      },
    });
    testRuleEntryId = entry.id;

    // Create a global rule entry (campaign_id = null)
    const globalEntry = await prisma.ruleEntry.create({
      data: {
        campaign_id: null,
        title: 'Death Saving Throw',
        category: 'combat',
        content: 'When you start your turn with 0 hit points, you make a Death Saving Throw. Roll a d20: 10+ is success, 19-20 is 2 successes, 1 is 2 failures.',
        content_summary: 'd20: 10+ success, 19-20 2 successes, 1 is 2 failures',
        source_type: 'srd',
        tags: 'death save,unconscious,stable',
      },
    });
    globalRuleEntryId = globalEntry.id;

    // Create a rule for otherCampaign (should NOT leak to testCampaign queries)
    await prisma.ruleEntry.create({
      data: {
        campaign_id: otherCampaignId,
        title: 'Other Campaign Secret Rule',
        category: 'homebrew',
        content: 'This should not appear in testCampaign queries.',
        source_type: 'homebrew',
      },
    });
  });

  afterAll(async () => {
    await prisma.campaign.updateMany({
      where: { name: { startsWith: 'TEST' }, deleted_at: null },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
    await prisma.$disconnect();
  });

  // ========== Query: Match ==========

  describe('query with match', () => {
    it('finds rule entries by keyword in title', async () => {
      const result = await ruleEntryService.query('Grappling');
      expect(result.matched).toBe(true);
      expect(result.entries.length).toBeGreaterThanOrEqual(1);
      expect(result.message).toContain('找到');
    });

    it('finds rule entries by keyword in content', async () => {
      const result = await ruleEntryService.query('Athletics');
      expect(result.matched).toBe(true);
      expect(result.entries.length).toBeGreaterThanOrEqual(1);
    });

    it('finds rule entries by keyword in tags', async () => {
      const result = await ruleEntryService.query('grapple');
      expect(result.matched).toBe(true);
      expect(result.entries.length).toBeGreaterThanOrEqual(1);
    });

    it('finds campaign-specific rule entries by keyword with campaign scope', async () => {
      const result = await ruleEntryService.query('Grappling', testCampaignId);
      expect(result.matched).toBe(true);
      expect(result.entries.length).toBeGreaterThanOrEqual(1);
    });

    it('finds global rule entries (campaign_id=null) when querying with campaign scope', async () => {
      const result = await ruleEntryService.query('Death Saving', testCampaignId);
      expect(result.matched).toBe(true);
      expect(result.entries.length).toBeGreaterThanOrEqual(1);
      expect(result.entries.some((e: { id: string }) => e.id === globalRuleEntryId)).toBe(true);
    });

    it('does NOT leak other campaign rules to current campaign scope', async () => {
      const result = await ruleEntryService.query('Secret Rule', testCampaignId);
      expect(result.matched).toBe(false);
      expect(result.message).toBe(RULE_ENTRY_NO_MATCH_MESSAGE);
      expect(result.entries).toHaveLength(0);
    });
  });

  // ========== Query: No Match ==========

  describe('query with no match', () => {
    it('returns fixed no-match message when keyword not found', async () => {
      const result = await ruleEntryService.query('xyznonexistentkeyword');
      expect(result.matched).toBe(false);
      expect(result.message).toBe(RULE_ENTRY_NO_MATCH_MESSAGE);
      expect(result.entries).toHaveLength(0);
    });

    it('returns no-match when keyword exists but not in campaign+global scope', async () => {
      const result = await ruleEntryService.query('Grappling', otherCampaignId);
      expect(result.matched).toBe(false);
      expect(result.message).toBe(RULE_ENTRY_NO_MATCH_MESSAGE);
      expect(result.entries).toHaveLength(0);
    });
  });

  // ========== Query: Empty Keyword (service layer) ==========

  describe('query with empty keyword', () => {
    it('returns please-enter-keyword for empty string', async () => {
      const result = await ruleEntryService.query('');
      expect(result.matched).toBe(false);
      expect(result.message).toBe('请输入搜索关键词。');
      expect(result.entries).toHaveLength(0);
    });

    it('returns please-enter-keyword for whitespace-only string', async () => {
      const result = await ruleEntryService.query('   ');
      expect(result.matched).toBe(false);
      expect(result.message).toBe('请输入搜索关键词。');
      expect(result.entries).toHaveLength(0);
    });

    it('returns please-enter-keyword for empty string with campaignId', async () => {
      const result = await ruleEntryService.query('', testCampaignId);
      expect(result.matched).toBe(false);
      expect(result.message).toBe('请输入搜索关键词。');
      expect(result.entries).toHaveLength(0);
    });
  });

  // ========== Standard list/get ==========

  describe('standard CRUD', () => {
    it('lists all rule entries', async () => {
      const result = await ruleEntryService.list();
      expect(result.data.length).toBeGreaterThanOrEqual(1);
      expect(result.total).toBeGreaterThanOrEqual(1);
    });

    it('gets rule entry by ID', async () => {
      const entry = await ruleEntryService.getById(testRuleEntryId);
      expect(entry.id).toBe(testRuleEntryId);
      expect(entry.title).toBe('Grappling Rules');
    });

    it('lists by campaign', async () => {
      const result = await ruleEntryService.listByCampaign(testCampaignId);
      expect(result.data.length).toBeGreaterThanOrEqual(1);
    });

    it('throws notFound for non-existent entry', async () => {
      await expect(ruleEntryService.getById('non-existent')).rejects.toThrow('not found');
    });
  });
});
