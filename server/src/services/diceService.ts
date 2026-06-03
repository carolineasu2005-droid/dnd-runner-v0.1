import { prisma } from '../db/prismaClient.js';
import { validationError, notFound } from '../lib/errors.js';
import { withTransaction } from '../lib/transaction.js';
import type { TxClient } from '../lib/transaction.js';
import { campaignLogService } from './campaignLogService.js';

// ---------- Types ----------

const VALID_SIDES = [4, 6, 8, 10, 12, 20, 100] as const;
const VALID_ROLL_TYPES = [
  'custom', 'ability_check', 'skill_check', 'saving_throw',
  'initiative', 'attack', 'damage',
] as const;

const VALID_ADVANTAGE_STATES = ['normal', 'advantage', 'disadvantage'] as const;

// DmRulingResult enum from Prisma schema
const VALID_DM_RULING_RESULTS = [
  'success', 'failure', 'partial_success', 'success_with_cost',
  'delayed_success', 'new_risk', 'invalid', 'requires_followup_check',
  'custom_ruling', 'no_roll_needed', 'impossible', 'information_only',
  'hit', 'miss', 'critical', 'fumble', 'override', 'unknown',
] as const;

const MAX_EXPRESSION_LENGTH = 50;
const MAX_MODIFIER_ABS = 9999;

export interface RollInput {
  campaign_id: string;
  session_id?: string;
  dice_expression: string;
  roll_type?: string;
  advantage_state?: 'normal' | 'advantage' | 'disadvantage';
  ability_key?: string;
  skill_key?: string;
  saving_throw_ability?: string;
  damage_type?: string;
  parent_roll_id?: string;
  actor_type?: string;
  actor_id?: string;
  target_type?: string;
  target_id?: string;
  dc?: number;
  target_ac?: number;
  reason?: string;
}

export interface RollInputWithCampaign extends RollInput {
  campaign_id: string;
}

// ---------- Dice Parsing ----------

interface ParsedDice {
  count: number;
  sides: number;
  modifier: number;
  expression: string;
}

function parseDiceExpression(expr: string): ParsedDice {
  if (!expr || expr.trim().length === 0) {
    validationError('Dice expression cannot be empty.');
  }
  const trimmed = expr.trim().toLowerCase();
  if (trimmed.length > MAX_EXPRESSION_LENGTH) {
    validationError(`Dice expression too long (max ${MAX_EXPRESSION_LENGTH} characters).`);
  }
  const match = trimmed.match(/^(\d*)d(\d+)([+-]\d+)?$/);
  if (!match) {
    validationError(`Invalid dice expression: "${expr}". Expected format like "1d20", "2d6+3".`);
  }
  const count = match[1] === '' ? 1 : parseInt(match[1], 10);
  const sides = parseInt(match[2], 10);
  const modifier = match[3] ? parseInt(match[3], 10) : 0;

  if (Math.abs(modifier) > MAX_MODIFIER_ABS) {
    validationError(`Modifier must be between -${MAX_MODIFIER_ABS} and +${MAX_MODIFIER_ABS}.`);
  }

  if (!(VALID_SIDES as readonly number[]).includes(sides)) {
    validationError(`Unsupported dice: d${sides}. Supported: d4, d6, d8, d10, d12, d20, d100.`);
  }
  if (count < 1 || count > 100) {
    validationError('Dice count must be between 1 and 100.');
  }

  return { count, sides, modifier, expression: trimmed };
}

// RNG strategy — injectable for tests
export type RngFn = (sides: number) => number;

let currentRng: RngFn = (sides: number) => Math.floor(Math.random() * sides) + 1;

export function __setRng(fn: RngFn): void {
  currentRng = fn;
}

export function __resetRng(): void {
  currentRng = (sides: number) => Math.floor(Math.random() * sides) + 1;
}

function rollDie(sides: number): number {
  return currentRng(sides);
}

interface RollResult {
  rawRolls: number[];
  selectedRoll: number;
  droppedRolls: number[];
  modifierBreakdown: { expression: string; total: number; parts: { label: string; value: number }[] };
  total: number;
  isCritical: boolean;
}

function executeRoll(parsed: ParsedDice, advantageState: 'normal' | 'advantage' | 'disadvantage'): RollResult {
  const { count, sides, modifier } = parsed;

  let rawRolls: number[];
  let selectedRoll: number;
  let droppedRolls: number[];

  // Advantage/disadvantage only applies to single d20
  if (advantageState !== 'normal' && !(count === 1 && sides === 20)) {
    validationError('Advantage/disadvantage is only supported for single d20 rolls (e.g., "1d20", "1d20+5").');
  }
  if (count === 1 && sides === 20 && advantageState !== 'normal') {
    const roll1 = rollDie(sides);
    const roll2 = rollDie(sides);
    rawRolls = [roll1, roll2];
    if (advantageState === 'advantage') {
      selectedRoll = Math.max(roll1, roll2);
      droppedRolls = [Math.min(roll1, roll2)];
    } else {
      selectedRoll = Math.min(roll1, roll2);
      droppedRolls = [Math.max(roll1, roll2)];
    }
  } else {
    rawRolls = Array.from({ length: count }, () => rollDie(sides));
    selectedRoll = rawRolls.reduce((a, b) => a + b, 0);
    droppedRolls = [];
  }

  const parts: { label: string; value: number }[] = [];
  if (count > 1) {
    parts.push({ label: `骰面总和(${rawRolls.join('+')})`, value: rawRolls.reduce((a, b) => a + b, 0) });
  } else {
    parts.push({ label: `骰面`, value: rawRolls[0] });
  }
  if (modifier !== 0) {
    parts.push({ label: `调整值`, value: modifier });
  }

  const baseTotal = count === 1 && sides === 20 && advantageState !== 'normal'
    ? selectedRoll
    : rawRolls.reduce((a, b) => a + b, 0);

  const total = baseTotal + modifier;

  // Critical: raw natural 20 on a single d20 (before advantage selection)
  const isCritical = sides === 20 && count === 1 && (advantageState === 'normal' ? rawRolls[0] === 20 : Math.max(...rawRolls) === 20);

  return {
    rawRolls,
    selectedRoll,
    droppedRolls,
    modifierBreakdown: {
      expression: `${parsed.expression}${advantageState !== 'normal' ? ` (${advantageState})` : ''}`,
      total,
      parts,
    },
    total,
    isCritical,
  };
}

// ---------- Validation Helpers ----------

function validateAdvantageState(state: unknown): 'normal' | 'advantage' | 'disadvantage' {
  if (state === undefined || state === null) return 'normal';
  if (!(VALID_ADVANTAGE_STATES as readonly string[]).includes(state as string)) {
    validationError(`Invalid advantage_state: "${state}". Must be "normal", "advantage", or "disadvantage".`);
  }
  return state as 'normal' | 'advantage' | 'disadvantage';
}

function validateDmRulingResult(result: unknown): string | null {
  if (result === undefined || result === null || result === '') return null;
  if (!(VALID_DM_RULING_RESULTS as readonly string[]).includes(result as string)) {
    const validList = VALID_DM_RULING_RESULTS.join(', ');
    validationError(`Invalid dm_ruling_result: "${result}". Valid values: ${validList}.`);
  }
  return result as string;
}

function validateDmRulingInput(input: { dm_ruling_result?: string; dm_ruling_note?: string }): void {
  if ((!input.dm_ruling_result || input.dm_ruling_result === '') && (!input.dm_ruling_note || input.dm_ruling_note === '')) {
    validationError('DM ruling requires at least dm_ruling_result or dm_ruling_note.');
  }
}

// ---------- Service ----------

export const diceService = {
  async roll(input: RollInputWithCampaign) {
    // Validate campaign_id
    if (!input.campaign_id) validationError('campaign_id is required.');
    if (!input.dice_expression) validationError('dice_expression is required.');

    // Validate roll_type
    if (input.roll_type && !(VALID_ROLL_TYPES as readonly string[]).includes(input.roll_type)) {
      validationError(`Invalid roll_type: "${input.roll_type}". Valid: ${VALID_ROLL_TYPES.join(', ')}`);
    }

    const parsed = parseDiceExpression(input.dice_expression);

    // Validate advantage_state
    const advantageState = validateAdvantageState(input.advantage_state);

    // Validate parent_roll_id: only damage rolls can have a parent
    if (input.parent_roll_id) {
      if (input.roll_type !== 'damage') {
        validationError('parent_roll_id is only allowed for damage rolls.');
      }
      const parent = await prisma.diceRoll.findUnique({ where: { id: input.parent_roll_id } });
      if (!parent) {
        notFound(`Parent dice roll '${input.parent_roll_id}' not found.`);
      }
      // parent must be an attack roll
      if (parent.roll_type !== 'attack') {
        validationError('A damage roll can only have a parent_roll_id pointing to an attack roll.');
      }
      // parent must belong to the same campaign
      if (parent.campaign_id !== input.campaign_id) {
        validationError('parent_roll_id must belong to the same campaign.');
      }
    }

    const result = executeRoll(parsed, advantageState);

    // Use transaction to ensure DiceRoll + CampaignLog are atomic
    return withTransaction(async (tx: TxClient) => {
      const diceRoll = await tx.diceRoll.create({
        data: {
          campaign_id: input.campaign_id,
          session_id: input.session_id ?? null,
          dice_expression: input.dice_expression,
          roll_type: (input.roll_type as never) || 'custom',
          advantage_state: advantageState as never,
          raw_rolls: JSON.stringify(result.rawRolls),
          selected_roll: result.selectedRoll,
          dropped_rolls: result.droppedRolls.length > 0 ? JSON.stringify(result.droppedRolls) : null,
          modifier_breakdown: JSON.stringify(result.modifierBreakdown),
          total: result.total,
          ability_key: input.ability_key ?? null,
          skill_key: input.skill_key ?? null,
          saving_throw_ability: input.saving_throw_ability ?? null,
          damage_type: input.damage_type ?? null,
          is_critical: result.isCritical,
          parent_roll_id: input.parent_roll_id ?? null,
          actor_type: input.actor_type ?? null,
          actor_id: input.actor_id ?? null,
          target_type: input.target_type ?? null,
          target_id: input.target_id ?? null,
          dc: input.dc ?? null,
          target_ac: input.target_ac ?? null,
          reason: input.reason ?? null,
        },
      });

      // Auto-create CampaignLog — through campaignLogService (same transaction)
      await campaignLogService.createWithTx(tx, {
        campaign_id: input.campaign_id,
        session_id: input.session_id ?? null,
        log_type: 'dice_roll',
        title: `骰子投掷: ${input.dice_expression}`,
        content: formatRollContent(result, input, parsed, advantageState),
        related_type: 'dice_roll',
        related_id: diceRoll.id,
        object_snapshot: JSON.stringify({
          dice_expression: input.dice_expression,
          roll_type: input.roll_type || 'custom',
          advantage_state: advantageState,
          raw_rolls: result.rawRolls,
          selected_roll: result.selectedRoll,
          total: result.total,
          is_critical: result.isCritical,
        }),
        visibility: 'player_visible',
        event_time: new Date(),
      });

      return {
        ...diceRoll,
        raw_rolls: result.rawRolls,
        dropped_rolls: result.droppedRolls,
        modifier_breakdown: result.modifierBreakdown,
      };
    });
  },

  async getById(id: string) {
    const roll = await prisma.diceRoll.findUnique({ where: { id } });
    if (!roll) notFound(`Dice roll '${id}' not found.`);
    return roll;
  },

  async listByCampaign(campaignId: string, page = 1, pageSize = 50) {
    const where = { campaign_id: campaignId };
    const [data, total] = await Promise.all([
      prisma.diceRoll.findMany({
        where,
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.diceRoll.count({ where }),
    ]);
    return { data, total };
  },

  async listBySession(sessionId: string, page = 1, pageSize = 50) {
    const where = { session_id: sessionId };
    const [data, total] = await Promise.all([
      prisma.diceRoll.findMany({
        where,
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.diceRoll.count({ where }),
    ]);
    return { data, total };
  },

  async applyDmRuling(id: string, input: { dm_ruling_result?: string; dm_ruling_note?: string }) {
    const roll = await prisma.diceRoll.findUnique({ where: { id } });
    if (!roll) notFound(`Dice roll '${id}' not found.`);

    // Validate dm_ruling_result against enum
    const validatedResult = validateDmRulingResult(input.dm_ruling_result);
    // Validate that at least one field is provided
    validateDmRulingInput({ dm_ruling_result: validatedResult ?? undefined, dm_ruling_note: input.dm_ruling_note });

    // Use transaction to ensure DiceRoll update + CampaignLog are atomic
    return withTransaction(async (tx: TxClient) => {
      const updated = await tx.diceRoll.update({
        where: { id },
        data: {
          dm_ruling_result: validatedResult as never ?? null,
          dm_ruling_note: input.dm_ruling_note ?? null,
          dm_ruling_at: new Date(),
        },
      });

      // Write CampaignLog through campaignLogService (same transaction)
      await campaignLogService.createWithTx(tx, {
        campaign_id: roll.campaign_id,
        session_id: roll.session_id,
        log_type: 'dm_ruling',
        title: `DM 裁定: ${roll.dice_expression}`,
        content: `DM 裁定结果: ${validatedResult || '未指定'}\n${input.dm_ruling_note ? `备注: ${input.dm_ruling_note}` : ''}`,
        related_type: 'dice_roll',
        related_id: id,
        object_snapshot: JSON.stringify({
          dm_ruling_result: validatedResult,
          dm_ruling_note: input.dm_ruling_note,
          original_total: roll.total,
          dice_expression: roll.dice_expression,
        }),
        visibility: 'player_visible',
        event_time: new Date(),
      });

      return updated;
    });
  },

  // DiceRoll immutable fields: raw_rolls, selected_roll, modifier_breakdown, total
  // No update/delete is exposed to enforce immutability after creation.
};

// ---------- Helpers ----------

function formatRollContent(
  result: RollResult,
  input: RollInput,
  parsed: ParsedDice,
  advantageState: string,
): string {
  const lines: string[] = [];
  lines.push(`表达式: ${input.dice_expression}`);
  if (advantageState !== 'normal') {
    lines.push(`状态: ${advantageState === 'advantage' ? '优势' : '劣势'}`);
  }
  lines.push(`原始骰面: [${result.rawRolls.join(', ')}]`);
  if (result.droppedRolls.length > 0) {
    lines.push(`丢弃: [${result.droppedRolls.join(', ')}]`);
  }
  lines.push(`选定值: ${result.selectedRoll}`);
  if (parsed.modifier !== 0) {
    lines.push(`调整值: ${parsed.modifier > 0 ? '+' : ''}${parsed.modifier}`);
  }
  lines.push(`总计: ${result.total}`);
  if (result.isCritical) lines.push('自然 20！');
  if (input.reason) lines.push(`原因: ${input.reason}`);
  return lines.join('\n');
}
