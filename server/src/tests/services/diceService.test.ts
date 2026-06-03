import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { diceService, __setRng, __resetRng } from '../../services/diceService.js';
import { prisma } from '../../db/prismaClient.js';

let testCampaignId: string;
let testSessionId: string;
let otherCampaignId: string;

describe('diceService', () => {
  beforeAll(async () => {
    // Create a test campaign and session
    const campaign = await prisma.campaign.create({
      data: { name: 'TEST Dice Campaign' },
    });
    testCampaignId = campaign.id;
    const session = await prisma.session.create({
      data: {
        campaign_id: testCampaignId,
        title: 'TEST Dice Session',
        session_index: 1,
      },
    });
    testSessionId = session.id;

    // Create a second campaign for cross-campaign tests
    const otherCampaign = await prisma.campaign.create({
      data: { name: 'TEST Other Campaign' },
    });
    otherCampaignId = otherCampaign.id;
  });

  afterAll(async () => {
    // Cleanup: soft-delete test data
    await prisma.campaign.updateMany({
      where: { name: { startsWith: 'TEST' }, deleted_at: null },
      data: { deleted_at: new Date(), status: 'deleted' },
    });
    // Disconnect to release DB
    await prisma.$disconnect();
  });

  // ========== Dice Parser ==========

  describe('dice parser', () => {
    it('parses d20 (bare die)', async () => {
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: 'd20',
      });
      expect(roll.dice_expression).toBe('d20');
      expect(roll.raw_rolls).toHaveLength(1);
      expect(roll.raw_rolls[0]).toBeGreaterThanOrEqual(1);
      expect(roll.raw_rolls[0]).toBeLessThanOrEqual(20);
    });

    it('parses 1d20+5', async () => {
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20+5',
      });
      expect(roll.dice_expression).toBe('1d20+5');
      expect(roll.total).toBeGreaterThanOrEqual(6); // 1+5
      expect(roll.total).toBeLessThanOrEqual(25); // 20+5
    });

    it('parses 2d6+3', async () => {
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '2d6+3',
      });
      expect(roll.dice_expression).toBe('2d6+3');
      expect(roll.raw_rolls).toHaveLength(2);
      expect(roll.total).toBeGreaterThanOrEqual(5); // 2+3
      expect(roll.total).toBeLessThanOrEqual(15); // 12+3
    });

    it('parses 1d20-2', async () => {
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20-2',
      });
      expect(roll.dice_expression).toBe('1d20-2');
      expect(roll.total).toBeGreaterThanOrEqual(-1); // 1-2
    });

    it('rejects invalid expression "abc"', async () => {
      await expect(diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: 'abc',
      })).rejects.toThrow();
    });

    it('rejects unsupported die "1d3"', async () => {
      await expect(diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d3',
      })).rejects.toThrow('Unsupported dice');
    });

    it('rejects compound expression "1d20+1d6"', async () => {
      await expect(diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20+1d6',
      })).rejects.toThrow('Invalid dice expression');
    });

    it('rejects excessively large dice count', async () => {
      await expect(diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '999999d20',
      })).rejects.toThrow('Dice count must be between 1 and 100');
    });

    it('rejects excessive modifier', async () => {
      await expect(diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20+999999',
      })).rejects.toThrow('Modifier must be between');
    });

    it('rejects empty expression', async () => {
      await expect(diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '',
      })).rejects.toThrow('dice_expression is required');
    });
  });

  // ========== Advantage / Disadvantage ==========

  describe('advantage / disadvantage', () => {
    it('normal d20 rolls exactly once', async () => {
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20',
        advantage_state: 'normal',
      });
      expect(roll.raw_rolls).toHaveLength(1);
      expect(roll.dropped_rolls).toEqual([]);
    });

    it('advantage d20 rolls twice and takes the higher value', async () => {
      // Run multiple times to verify the pattern
      for (let i = 0; i < 10; i++) {
        const roll = await diceService.roll({
          campaign_id: testCampaignId,
          dice_expression: '1d20',
          advantage_state: 'advantage',
        });
        expect(roll.raw_rolls).toHaveLength(2);
        expect(roll.dropped_rolls).toHaveLength(1);
        expect(roll.selected_roll).toBe(Math.max(roll.raw_rolls[0], roll.raw_rolls[1]));
        expect(roll.dropped_rolls[0]).toBe(Math.min(roll.raw_rolls[0], roll.raw_rolls[1]));
      }
    });

    it('disadvantage d20 rolls twice and takes the lower value', async () => {
      for (let i = 0; i < 10; i++) {
        const roll = await diceService.roll({
          campaign_id: testCampaignId,
          dice_expression: '1d20',
          advantage_state: 'disadvantage',
        });
        expect(roll.raw_rolls).toHaveLength(2);
        expect(roll.dropped_rolls).toHaveLength(1);
        expect(roll.selected_roll).toBe(Math.min(roll.raw_rolls[0], roll.raw_rolls[1]));
        expect(roll.dropped_rolls[0]).toBe(Math.max(roll.raw_rolls[0], roll.raw_rolls[1]));
      }
    });

    it('advantage on non-d20 rolls is rejected with validationError', async () => {
      await expect(diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '2d6',
        advantage_state: 'advantage',
      })).rejects.toThrow('Advantage/disadvantage is only supported for single d20 rolls');
    });

    it('advantage_state="abc" is rejected with validationError', async () => {
      await expect(diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20',
        advantage_state: 'abc' as never,
      })).rejects.toThrow('Invalid advantage_state');
    });

    it('advantage_state omits defaults to normal', async () => {
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20',
      });
      expect(roll.raw_rolls).toHaveLength(1);
    });
  });

  // ========== Critical Hit (deterministic via injectable RNG) ==========

  describe('critical hit (deterministic RNG)', () => {
    beforeEach(() => {
      __resetRng();
    });

    it('marks is_critical=true when injected RNG rolls 20 on attack', async () => {
      __setRng(() => 20); // Always roll 20
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20',
        roll_type: 'attack',
      });
      expect(roll.is_critical).toBe(true);
      expect(roll.total).toBe(20);
    });

    it('marks is_critical=false when injected RNG does not roll 20 on attack', async () => {
      __setRng(() => 10); // Always roll 10
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20',
        roll_type: 'attack',
      });
      expect(roll.is_critical).toBe(false);
      expect(roll.total).toBe(10);
    });

    it('is_critical=false for multi-die attack even with max value', async () => {
      __setRng(() => 6); // Always roll 6
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '2d6',
        roll_type: 'attack',
      });
      // 2d6: max 12, but is_critical is only for d20
      expect(roll.is_critical).toBe(false);
    });

    it('roll resets to real Math.random after test', async () => {
      __resetRng();
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20',
      });
      // Real RNG: values should be between 1-20
      expect(roll.raw_rolls[0]).toBeGreaterThanOrEqual(1);
      expect(roll.raw_rolls[0]).toBeLessThanOrEqual(20);
    });
  });

  // ========== DiceRoll Field Persistence ==========

  describe('DiceRoll field persistence', () => {
    it('saves raw_rolls', async () => {
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '2d6',
      });
      expect(roll.raw_rolls).toHaveLength(2);
      expect(roll.raw_rolls[0]).toBeGreaterThanOrEqual(1);
      expect(roll.raw_rolls[1]).toBeLessThanOrEqual(6);
    });

    it('saves selected_roll', async () => {
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20',
      });
      expect(roll.selected_roll).toBeGreaterThanOrEqual(1);
      expect(roll.selected_roll).toBeLessThanOrEqual(20);
    });

    it('saves dropped_rolls for advantage', async () => {
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20',
        advantage_state: 'advantage',
      });
      expect(roll.dropped_rolls).toHaveLength(1);
      expect(roll.dropped_rolls[0]).toBeGreaterThanOrEqual(1);
      expect(roll.dropped_rolls[0]).toBeLessThanOrEqual(20);
    });

    it('saves modifier_breakdown', async () => {
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20+5',
      });
      const mb = roll.modifier_breakdown as { expression: string; total: number; parts: { label: string; value: number }[] };
      expect(mb.expression).toBe('1d20+5');
      expect(mb.parts.length).toBeGreaterThanOrEqual(2);
      expect(mb.parts.some((p: { label: string }) => p.label.includes('调整值'))).toBe(true);
    });

    it('saves total', async () => {
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20',
      });
      expect(roll.total).toBeGreaterThanOrEqual(1);
      expect(roll.total).toBeLessThanOrEqual(20);
    });

    it('saves damage_type on damage rolls', async () => {
      // First create an attack roll as parent
      const attackRoll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20+5',
        roll_type: 'attack',
      });

      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d8+3',
        roll_type: 'damage',
        damage_type: 'piercing',
        parent_roll_id: attackRoll.id,
      });
      expect(roll.damage_type).toBe('piercing');
    });

    it('saves ability_key and skill_key for skill_check', async () => {
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20',
        roll_type: 'skill_check',
        ability_key: 'dex',
        skill_key: 'stealth',
      });
      expect(roll.ability_key).toBe('dex');
      expect(roll.skill_key).toBe('stealth');
    });

    it('saves saving_throw_ability for saving_throw', async () => {
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20',
        roll_type: 'saving_throw',
        saving_throw_ability: 'con',
      });
      expect(roll.saving_throw_ability).toBe('con');
    });
  });

  // ========== parent_roll_id ==========

  describe('parent_roll_id', () => {
    it('rejects non-existent parent_roll_id', async () => {
      await expect(diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20',
        roll_type: 'damage',
        parent_roll_id: 'non-existent-id',
      })).rejects.toThrow('not found');
    });

    it('allows damage roll with parent_roll_id pointing to an attack roll (same campaign)', async () => {
      const attackRoll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20+5',
        roll_type: 'attack',
      });

      const damageRoll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d8+3',
        roll_type: 'damage',
        parent_roll_id: attackRoll.id,
      });
      expect(damageRoll.parent_roll_id).toBe(attackRoll.id);
    });

    it('rejects damage roll whose parent_roll_id points to a non-attack roll', async () => {
      const customRoll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20',
        roll_type: 'custom',
      });

      await expect(diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d8+3',
        roll_type: 'damage',
        parent_roll_id: customRoll.id,
      })).rejects.toThrow('can only have a parent_roll_id pointing to an attack roll');
    });

    it('rejects parent_roll_id on non-damage rolls', async () => {
      await expect(diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20',
        roll_type: 'custom',
        parent_roll_id: 'some-id',
      })).rejects.toThrow('parent_roll_id is only allowed for damage rolls');
    });

    it('rejects cross-campaign parent_roll_id', async () => {
      // Create attack roll in otherCampaignId
      const attackRoll = await diceService.roll({
        campaign_id: otherCampaignId,
        dice_expression: '1d20+5',
        roll_type: 'attack',
      });

      // Try to reference it from testCampaignId
      await expect(diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d8+3',
        roll_type: 'damage',
        parent_roll_id: attackRoll.id,
      })).rejects.toThrow('must belong to the same campaign');
    });
  });

  // ========== CampaignLog auto-creation ==========

  describe('CampaignLog auto-creation', () => {
    it('creates a CampaignLog on every dice roll', async () => {
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20',
      });

      const log = await prisma.campaignLog.findFirst({
        where: { related_id: roll.id },
      });
      expect(log).toBeDefined();
      expect(log!.log_type).toBe('dice_roll');
    });

    it('auto-created log has related_type=dice_roll and related_id pointing to the roll', async () => {
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20',
      });

      const log = await prisma.campaignLog.findFirst({
        where: { related_id: roll.id },
      });
      expect(log).toBeDefined();
      expect(log!.related_type).toBe('dice_roll');
      expect(log!.related_id).toBe(roll.id);
    });

    it('auto-created log object_snapshot contains raw_rolls, total, roll_type', async () => {
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '2d6+3',
        roll_type: 'damage',
      });

      const log = await prisma.campaignLog.findFirst({
        where: { related_id: roll.id },
      });
      expect(log).toBeDefined();
      const snapshot = JSON.parse(log!.object_snapshot!);
      expect(snapshot.raw_rolls).toBeDefined();
      expect(snapshot.total).toBe(roll.total);
      expect(snapshot.roll_type).toBe('damage');
    });

    it('auto-created log with session_id is set correctly', async () => {
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        session_id: testSessionId,
        dice_expression: '1d20',
      });

      const log = await prisma.campaignLog.findFirst({
        where: { related_id: roll.id },
      });
      expect(log).toBeDefined();
      expect(log!.session_id).toBe(testSessionId);
    });
  });

  // ========== Proficiency Bonus ==========

  describe('proficiency bonus', () => {
    it('creates character with default proficiency_bonus=2', async () => {
      const campaign = await prisma.campaign.create({
        data: { name: 'TEST Prof Bonus Campaign' },
      });
      const { characterService } = await import('../../services/characterService.js');
      const char = await characterService.create({
        campaign_id: campaign.id,
        name: 'TEST Prof Char',
        class_name: 'Fighter',
        level: 1,
      });
      expect(char.stats!.proficiency_bonus).toBe(2);

      await prisma.character.update({
        where: { id: char.id },
        data: { deleted_at: new Date(), status: 'deleted' },
      });
      await prisma.campaign.update({
        where: { id: campaign.id },
        data: { deleted_at: new Date(), status: 'deleted' },
      });
    });

    it('updates proficiency_bonus via updateStats', async () => {
      const campaign = await prisma.campaign.create({
        data: { name: 'TEST Prof Update Campaign' },
      });
      const { characterService } = await import('../../services/characterService.js');
      const char = await characterService.create({
        campaign_id: campaign.id,
        name: 'TEST Prof Update Char',
        level: 5,
      });

      const stats = await characterService.updateStats(char.id, { proficiency_bonus: 3 });
      expect(stats.proficiency_bonus).toBe(3);

      await prisma.character.update({
        where: { id: char.id },
        data: { deleted_at: new Date(), status: 'deleted' },
      });
      await prisma.campaign.update({
        where: { id: campaign.id },
        data: { deleted_at: new Date(), status: 'deleted' },
      });
    });
  });

  // ========== DM Ruling ==========

  describe('DM ruling', () => {
    it('applies DM ruling without modifying core immutable fields', async () => {
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20',
      });

      const originalTotal = roll.total;
      const updated = await diceService.applyDmRuling(roll.id, {
        dm_ruling_result: 'success',
        dm_ruling_note: 'DM ruled this as a success',
      });

      expect(updated.total).toBe(originalTotal);
      expect(updated.dm_ruling_result).toBe('success');
      expect(updated.dm_ruling_note).toBe('DM ruled this as a success');
      expect(updated.dm_ruling_at).toBeDefined();
    });

    it('creates CampaignLog when DM ruling is applied', async () => {
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20',
      });

      await diceService.applyDmRuling(roll.id, {
        dm_ruling_result: 'failure',
      });

      const log = await prisma.campaignLog.findFirst({
        where: { related_id: roll.id, log_type: 'dm_ruling' },
        orderBy: { created_at: 'desc' },
      });
      expect(log).toBeDefined();
      expect(log!.log_type).toBe('dm_ruling');
      expect(log!.related_id).toBe(roll.id);
    });

    it('rejects DM ruling on non-existent roll', async () => {
      await expect(diceService.applyDmRuling('non-existent-id', {
        dm_ruling_result: 'success',
      })).rejects.toThrow('not found');
    });

    it('rejects invalid dm_ruling_result enum value', async () => {
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20',
      });

      await expect(diceService.applyDmRuling(roll.id, {
        dm_ruling_result: 'abc',
      })).rejects.toThrow('Invalid dm_ruling_result');
    });

    it('rejects empty DM ruling (no result, no note)', async () => {
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20',
      });

      await expect(diceService.applyDmRuling(roll.id, {
        dm_ruling_result: '',
        dm_ruling_note: '',
      })).rejects.toThrow('DM ruling requires at least');
    });

    it('accepts DM ruling with only dm_ruling_note (no result)', async () => {
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20',
      });

      const updated = await diceService.applyDmRuling(roll.id, {
        dm_ruling_note: 'DM override note only',
      });

      expect(updated.dm_ruling_note).toBe('DM override note only');
      expect(updated.dm_ruling_result).toBeNull();
    });

    it('preserves DiceRoll core fields after DM ruling', async () => {
      __setRng(() => 15);
      const roll = await diceService.roll({
        campaign_id: testCampaignId,
        dice_expression: '1d20+3',
      });
      __resetRng();

      const updated = await diceService.applyDmRuling(roll.id, {
        dm_ruling_result: 'success',
      });

      // Core fields unchanged
      expect(updated.total).toBe(roll.total);
      // Verify by re-fetching (raw_rolls is JSON string from DB)
      const refetched = await diceService.getById(roll.id);
      expect(refetched.selected_roll).toBe(roll.selected_roll);
      expect(JSON.parse(refetched.raw_rolls as string)).toEqual(roll.raw_rolls);
      expect(refetched.dm_ruling_result).toBe('success');
    });
  });
});
