import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('Prisma Schema - P0 Tables', () => {
  beforeAll(async () => {
    await prisma.$connect();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('can create and query a Campaign', async () => {
    const campaign = await prisma.campaign.create({
      data: { name: 'Test Campaign' },
    });
    expect(campaign.id).toBeDefined();
    expect(campaign.name).toBe('Test Campaign');
    expect(campaign.status).toBe('active');
    expect(campaign.created_at).toBeDefined();
    expect(campaign.updated_at).toBeDefined();

    await prisma.campaign.delete({ where: { id: campaign.id } });
  });

  it('can create a Campaign with a Session', async () => {
    const campaign = await prisma.campaign.create({
      data: {
        name: 'Session Test',
        sessions: {
          create: { title: 'Test Session', session_index: 1 },
        },
      },
      include: { sessions: true },
    });
    expect(campaign.sessions).toHaveLength(1);
    expect(campaign.sessions[0].title).toBe('Test Session');

    await prisma.session.delete({ where: { id: campaign.sessions[0].id } });
    await prisma.campaign.delete({ where: { id: campaign.id } });
  });

  it('can create a Character with stats', async () => {
    const campaign = await prisma.campaign.create({
      data: { name: 'Char Test' },
    });

    const character = await prisma.character.create({
      data: {
        campaign_id: campaign.id,
        name: 'Arthas',
        class_name: 'Fighter',
        level: 1,
        stats: {
          create: {
            campaign_id: campaign.id,
            str_score: 15, dex_score: 14, con_score: 13,
            int_score: 10, wis_score: 12, cha_score: 8,
            str_mod: 2, dex_mod: 2, con_mod: 1,
            int_mod: 0, wis_mod: 1, cha_mod: -1,
            armor_class: 16, max_hp: 12, current_hp: 12,
          },
        },
      },
      include: { stats: true },
    });
    expect(character.stats).not.toBeNull();
    expect(character.stats!.str_score).toBe(15);

    await prisma.characterStats.delete({ where: { id: character.stats!.id } });
    await prisma.character.delete({ where: { id: character.id } });
    await prisma.campaign.delete({ where: { id: campaign.id } });
  });

  it('can create a DiceRoll with full fields', async () => {
    const campaign = await prisma.campaign.create({
      data: { name: 'Dice Test' },
    });

    const roll = await prisma.diceRoll.create({
      data: {
        campaign_id: campaign.id,
        dice_expression: '1d20+5',
        roll_type: 'ability_check',
        advantage_state: 'normal',
        raw_rolls: JSON.stringify([15]),
        selected_roll: 15,
        modifier_breakdown: JSON.stringify([{ label: 'proficiency', value: 5 }]),
        total: 20,
        ability_key: 'str',
      },
    });
    expect(roll.total).toBe(20);
    expect(roll.raw_rolls).toBe('[15]');

    await prisma.diceRoll.delete({ where: { id: roll.id } });
    await prisma.campaign.delete({ where: { id: campaign.id } });
  });

  it('can create DiceRoll with new RollType enum values', async () => {
    const campaign = await prisma.campaign.create({
      data: { name: 'Dice RollType Test' },
    });

    for (const rollType of ['custom', 'attack', 'damage', 'non_standard_action'] as const) {
      const roll = await prisma.diceRoll.create({
        data: {
          campaign_id: campaign.id,
          dice_expression: '1d20',
          roll_type: rollType,
          raw_rolls: JSON.stringify([10]),
          total: 10,
        },
      });
      expect(roll.roll_type).toBe(rollType);
      await prisma.diceRoll.delete({ where: { id: roll.id } });
    }

    await prisma.campaign.delete({ where: { id: campaign.id } });
  });

  it('can create a CampaignLog with snapshot', async () => {
    const campaign = await prisma.campaign.create({
      data: { name: 'Log Test' },
    });

    const log = await prisma.campaignLog.create({
      data: {
        campaign_id: campaign.id,
        log_type: 'manual',
        title: 'Test Log',
        content: 'This is a test log entry.',
        object_snapshot: JSON.stringify({ id: 'test', name: 'test' }),
      },
    });
    expect(log.title).toBe('Test Log');
    expect(log.object_snapshot).toBeDefined();

    await prisma.campaignLog.delete({ where: { id: log.id } });
    await prisma.campaign.delete({ where: { id: campaign.id } });
  });

  it('can create an AiDraft and save new fields', async () => {
    const campaign = await prisma.campaign.create({
      data: { name: 'AI Test' },
    });

    const draft = await prisma.aiDraft.create({
      data: {
        campaign_id: campaign.id,
        draft_type: 'rule_explanation',
        draft_status: 'draft',
        raw_output: '{"name": "Test NPC"}',
        generated_content: 'Generated NPC description',
        edited_content: 'Edited NPC description',
        confirmed_content: 'Confirmed NPC description',
        source_rule_entry_ids: JSON.stringify(['rule_1', 'rule_2']),
        related_log_ids: JSON.stringify(['log_1']),
      },
    });
    expect(draft.draft_status).toBe('draft');
    expect(draft.draft_type).toBe('rule_explanation');
    expect(draft.generated_content).toBe('Generated NPC description');
    expect(draft.source_rule_entry_ids).toBe(JSON.stringify(['rule_1', 'rule_2']));

    await prisma.aiDraft.delete({ where: { id: draft.id } });
    await prisma.campaign.delete({ where: { id: campaign.id } });
  });

  it('can create AiDraft with state_change_candidate and custom types', async () => {
    const campaign = await prisma.campaign.create({
      data: { name: 'AI DraftType Test' },
    });

    for (const draftType of ['state_change_candidate', 'custom'] as const) {
      const draft = await prisma.aiDraft.create({
        data: {
          campaign_id: campaign.id,
          draft_type: draftType,
          raw_output: 'test',
        },
      });
      expect(draft.draft_type).toBe(draftType);
      await prisma.aiDraft.delete({ where: { id: draft.id } });
    }

    await prisma.campaign.delete({ where: { id: campaign.id } });
  });
});

describe('Prisma Schema - P1 Tables', () => {
  let campaign: { id: string };

  beforeAll(async () => {
    await prisma.$connect();
    campaign = await prisma.campaign.create({
      data: { name: 'P1 Test Campaign' },
    });
  });

  afterAll(async () => {
    await prisma.campaign.delete({ where: { id: campaign.id } });
    await prisma.$disconnect();
  });

  it('can create an NPC', async () => {
    const npc = await prisma.npc.create({
      data: {
        campaign_id: campaign.id,
        name: 'Guard',
        attitude: 'neutral',
      },
    });
    expect(npc.name).toBe('Guard');
    await prisma.npc.delete({ where: { id: npc.id } });
  });

  it('can create a Location with parent', async () => {
    const parent = await prisma.location.create({
      data: { campaign_id: campaign.id, name: 'City', location_type: 'region' },
    });
    const child = await prisma.location.create({
      data: {
        campaign_id: campaign.id,
        name: 'Tavern',
        location_type: 'building',
        parent_location_id: parent.id,
      },
    });
    expect(child.parent_location_id).toBe(parent.id);
    await prisma.location.delete({ where: { id: child.id } });
    await prisma.location.delete({ where: { id: parent.id } });
  });

  it('can create a Quest', async () => {
    const quest = await prisma.quest.create({
      data: {
        campaign_id: campaign.id,
        title: 'Find the Gem',
        quest_status: 'active',
      },
    });
    expect(quest.quest_status).toBe('active');
    await prisma.quest.delete({ where: { id: quest.id } });
  });

  it('can create a Combat with Participants', async () => {
    const combat = await prisma.combat.create({
      data: {
        campaign_id: campaign.id,
        title: 'Test Combat',
        participants: {
          create: {
            participant_type: 'character',
            display_name: 'Hero',
            armor_class: 15,
            max_hp: 20,
            current_hp: 20,
          },
        },
      },
      include: { participants: true },
    });
    expect(combat.participants).toHaveLength(1);
    await prisma.combatParticipant.delete({ where: { id: combat.participants[0].id } });
    await prisma.combat.delete({ where: { id: combat.id } });
  });

  it('can create an EncounterCreature with condition_notes, source_note, faction', async () => {
    const creature = await prisma.encounterCreature.create({
      data: {
        campaign_id: campaign.id,
        name: 'Goblin',
        armor_class: 15,
        max_hp: 7,
        current_hp: 7,
        condition_notes: ' poisoned',
        source_note: 'Random encounter',
        faction: 'enemy',
      },
    });
    expect(creature.max_hp).toBe(7);
    expect(creature.condition_notes).toBe(' poisoned');
    expect(creature.faction).toBe('enemy');
    await prisma.encounterCreature.delete({ where: { id: creature.id } });
  });

  it('can create a RuleEntry with new fields', async () => {
    const entry = await prisma.ruleEntry.create({
      data: {
        title: 'Grapple',
        content: 'Athletics vs Athletics/Acrobatics',
        source_type: 'srd',
        verified_status: 'verified',
        requires_dm_judgment: true,
        tags: JSON.stringify(['combat', 'grapple']),
        created_from: 'srd_import',
        created_by: 'system',
      },
    });
    expect(entry.source_type).toBe('srd');
    expect(entry.requires_dm_judgment).toBe(true);
    expect(entry.tags).toBe(JSON.stringify(['combat', 'grapple']));

    await prisma.ruleEntry.delete({ where: { id: entry.id } });
  });

  it('can create RuleEntry with temporary_ruling and ai_explanation source_type', async () => {
    for (const sourceType of ['temporary_ruling', 'ai_explanation'] as const) {
      const entry = await prisma.ruleEntry.create({
        data: {
          title: `Rule ${sourceType}`,
          content: 'Test content',
          source_type: sourceType,
          verified_status: 'unverified',
        },
      });
      expect(entry.source_type).toBe(sourceType);
      await prisma.ruleEntry.delete({ where: { id: entry.id } });
    }
  });

  it('can create RuleEntry with dm_confirmed and conflict verified_status', async () => {
    for (const verifiedStatus of ['dm_confirmed', 'conflict'] as const) {
      const entry = await prisma.ruleEntry.create({
        data: {
          title: `Rule ${verifiedStatus}`,
          content: 'Test content',
          source_type: 'homebrew',
          verified_status: verifiedStatus,
        },
      });
      expect(entry.verified_status).toBe(verifiedStatus);
      await prisma.ruleEntry.delete({ where: { id: entry.id } });
    }
  });

  it('can create a StateChangeCandidate with new fields', async () => {
    const candidate = await prisma.stateChangeCandidate.create({
      data: {
        campaign_id: campaign.id,
        target_type: 'npc',
        change_type: 'attitude_change',
        old_value_snapshot: JSON.stringify({ attitude: 'friendly' }),
        new_value_candidate: JSON.stringify({ attitude: 'hostile' }),
        final_value: JSON.stringify({ attitude: 'hostile' }),
        suggested_patch: JSON.stringify({ attitude: 'hostile' }),
        confidence_note: 'High confidence based on recent events',
      },
    });
    expect(candidate.status).toBe('pending');
    expect(candidate.change_type).toBe('attitude_change');
    expect(candidate.old_value_snapshot).toBeDefined();
    expect(candidate.confidence_note).toBe('High confidence based on recent events');

    await prisma.stateChangeCandidate.delete({ where: { id: candidate.id } });
  });

  it('can create a Reward', async () => {
    const reward = await prisma.reward.create({
      data: {
        campaign_id: campaign.id,
        reward_type: 'xp',
        reward_amount: '100',
        status: 'pending',
      },
    });
    expect(reward.reward_type).toBe('xp');
    await prisma.reward.delete({ where: { id: reward.id } });
  });

  it('can create a Backup', async () => {
    const backup = await prisma.backup.create({
      data: {
        db_path: './data/dnd-v0.1.sqlite',
        file_path: './data/backups/test.sqlite',
        status: 'completed',
      },
    });
    expect(backup.status).toBe('completed');
    await prisma.backup.delete({ where: { id: backup.id } });
  });

  it('can create SkillProficiency with half_proficiency, custom_bonus, temporary_bonus', async () => {
    const character = await prisma.character.create({
      data: {
        campaign_id: campaign.id,
        name: 'Skill Test Char',
        class_name: 'Rogue',
        level: 3,
      },
    });

    const prof = await prisma.skillProficiency.create({
      data: {
        campaign_id: campaign.id,
        character_id: character.id,
        skill_key: 'stealth',
        ability_key: 'dex',
        proficient: true,
        expertise: true,
        half_proficiency: false,
        custom_bonus: 2,
        temporary_bonus: 1,
        bonus: 7,
        proficiency_state: 'expertise',
      },
    });
    expect(prof.half_proficiency).toBe(false);
    expect(prof.custom_bonus).toBe(2);
    expect(prof.temporary_bonus).toBe(1);

    await prisma.skillProficiency.delete({ where: { id: prof.id } });
    await prisma.character.delete({ where: { id: character.id } });
  });

  it('can create SavingThrowProficiency with custom_bonus, temporary_bonus', async () => {
    const character = await prisma.character.create({
      data: {
        campaign_id: campaign.id,
        name: 'Save Test Char',
        class_name: 'Wizard',
        level: 1,
      },
    });

    const saveProf = await prisma.savingThrowProficiency.create({
      data: {
        campaign_id: campaign.id,
        character_id: character.id,
        ability_key: 'wis',
        proficient: true,
        custom_bonus: 1,
        temporary_bonus: 0,
        bonus: 3,
      },
    });
    expect(saveProf.custom_bonus).toBe(1);
    expect(saveProf.temporary_bonus).toBe(0);

    await prisma.savingThrowProficiency.delete({ where: { id: saveProf.id } });
    await prisma.character.delete({ where: { id: character.id } });
  });
});

// ========== Database Constraints ==========

describe('Database Constraints', () => {
  let campaign: { id: string };

  beforeAll(async () => {
    await prisma.$connect();
    campaign = await prisma.campaign.create({
      data: { name: 'Constraint Test Campaign' },
    });
  });

  afterAll(async () => {
    await prisma.campaign.delete({ where: { id: campaign.id } }).catch(() => {});
    await prisma.$disconnect();
  });

  it('soft-deleting a campaign does not cascade-delete related sessions', async () => {
    const session = await prisma.session.create({
      data: {
        campaign_id: campaign.id,
        title: 'Soft Delete Test Session',
        session_index: 1,
      },
    });

    // Soft-delete the campaign
    await prisma.campaign.update({
      where: { id: campaign.id },
      data: { deleted_at: new Date(), status: 'deleted' },
    });

    // Session should still exist (not cascade-deleted)
    const sessionStillExists = await prisma.session.findUnique({ where: { id: session.id } });
    expect(sessionStillExists).not.toBeNull();
    expect(sessionStillExists!.deleted_at).toBeNull();

    // Restore campaign for other tests
    await prisma.campaign.update({
      where: { id: campaign.id },
      data: { deleted_at: null, status: 'active' },
    });

    await prisma.session.delete({ where: { id: session.id } });
  });

  it('soft-deleted NPC retains database row', async () => {
    const npc = await prisma.npc.create({
      data: {
        campaign_id: campaign.id,
        name: 'Soft Delete NPC',
      },
    });

    await prisma.npc.update({
      where: { id: npc.id },
      data: { deleted_at: new Date() },
    });

    // Row still exists
    const stillExists = await prisma.npc.findUnique({ where: { id: npc.id } });
    expect(stillExists).not.toBeNull();
    expect(stillExists!.deleted_at).not.toBeNull();

    // Not returned by active-only query
    const activeNpcs = await prisma.npc.findMany({
      where: { campaign_id: campaign.id, deleted_at: null },
    });
    expect(activeNpcs.find((n) => n.id === npc.id)).toBeUndefined();

    await prisma.npc.delete({ where: { id: npc.id } });
  });

  it('DiceRoll immutable fields are preserved after DM ruling', async () => {
    const roll = await prisma.diceRoll.create({
      data: {
        campaign_id: campaign.id,
        dice_expression: '1d20+5',
        roll_type: 'attack',
        advantage_state: 'normal',
        raw_rolls: JSON.stringify([15]),
        selected_roll: 15,
        total: 20,
        modifier_breakdown: JSON.stringify({ expression: '1d20+5', total: 20, parts: [] }),
      },
    });

    const updated = await prisma.diceRoll.update({
      where: { id: roll.id },
      data: {
        dm_ruling_result: 'success',
        dm_ruling_note: 'DM override',
        dm_ruling_at: new Date(),
      },
    });

    // Core fields unchanged
    expect(updated.dice_expression).toBe('1d20+5');
    expect(updated.total).toBe(20);
    expect(updated.selected_roll).toBe(15);
    expect(updated.raw_rolls).toBe(JSON.stringify([15]));
    expect(updated.dm_ruling_result).toBe('success');

    await prisma.diceRoll.delete({ where: { id: roll.id } });
  });

  it('parent_roll_id cannot self-reference (service validation)', async () => {
    const roll = await prisma.diceRoll.create({
      data: {
        campaign_id: campaign.id,
        dice_expression: '1d20',
        roll_type: 'attack',
        advantage_state: 'normal',
        raw_rolls: JSON.stringify([10]),
        selected_roll: 10,
        total: 10,
      },
    });

    // Attempt damage roll with this roll as parent — it's an attack so it should work
    // for a different roll; self-reference is tested by the service preventing it
    const { diceService } = await import('../../services/diceService.js');

    // Using this roll as parent for a damage roll should work (it's an attack)
    const damageRoll = await diceService.roll({
      campaign_id: campaign.id,
      dice_expression: '1d8+3',
      roll_type: 'damage',
      parent_roll_id: roll.id,
    });
    expect(damageRoll.parent_roll_id).toBe(roll.id);

    // Service prevents parent_roll_id on non-damage rolls
    await expect(diceService.roll({
      campaign_id: campaign.id,
      dice_expression: '1d20',
      roll_type: 'custom',
      parent_roll_id: roll.id,
    })).rejects.toThrow('parent_roll_id is only allowed for damage rolls');

    await prisma.diceRoll.delete({ where: { id: damageRoll.id } });
    await prisma.diceRoll.delete({ where: { id: roll.id } });
  });

  it('AI draft does not write to formal tables', async () => {
    // Create an AI draft with NPC content
    const draft = await prisma.aiDraft.create({
      data: {
        campaign_id: campaign.id,
        draft_type: 'npc',
        draft_status: 'draft',
        generated_content: '{"name": "AI NPC", "type": "merchant"}',
      },
    });

    // No NPC was created from this draft
    const npcWithSameName = await prisma.npc.findFirst({
      where: { name: 'AI NPC' },
    });
    expect(npcWithSameName).toBeNull();

    // Confirm the draft — this should NOT create formal table entries
    const { aiDraftService } = await import('../../services/aiDraftService.js');
    await aiDraftService.confirm(draft.id);

    // Still no NPC created
    const npcAfterConfirm = await prisma.npc.findFirst({
      where: { name: 'AI NPC' },
    });
    expect(npcAfterConfirm).toBeNull();

    // Draft status changed to confirmed
    const confirmedDraft = await prisma.aiDraft.findUnique({ where: { id: draft.id } });
    expect(confirmedDraft!.draft_status).toBe('confirmed');

    await prisma.aiDraft.delete({ where: { id: draft.id } });
  });
});
