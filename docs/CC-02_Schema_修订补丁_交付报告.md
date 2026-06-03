# CC-02 Schema 修订补丁 交付报告

## 1. 修订目标

针对顾问 AI 审查 CC-02 Prisma Schema v0.1.0 后发现的与冻结文档之间的不一致，进行定向修订。

修订范围：仅限 Prisma schema、migration、seed、schema tests 和交付报告。
不涉及：CRUD API、前端页面、AI 调用、导入导出、P2 功能。

## 2. 已修改内容

### Enum 修订

| 枚举 | 变更类型 | 说明 |
| --- | :-: | --- |
| RollType | 修改 | 移除 `attack_roll`, `damage_roll`, `other`。新增 `custom`, `attack`, `damage`, `concentration_save`, `tool_check`, `non_standard_action`。`skill_check` 保留。 |
| DmRulingResult | 扩展 | 新增 `success_with_cost`, `delayed_success`, `new_risk`, `requires_followup_check`, `custom_ruling`, `no_roll_needed`, `impossible`, `information_only`。保留 hit/miss/critical/fumble。 |
| DraftType | 修改 | `rule_explain` → `rule_explanation`。`state_change` → `state_change_candidate`。新增 `custom`。 |
| SourceType | 合并统一 | 原先的 RuleSourceType（official/srd/house_rule/temporary_ruling/custom）已删除，统一使用扩展后的 SourceType。`house_rule` → `homebrew`。移除 `custom`，新增 `srd`, `official`, `homebrew`, `ai_explanation`, `note`, `temporary`。 |
| RuleSourceType | 删除 | 合入 SourceType。 |
| RuleVerifiedStatus | 扩展 | 新增 `dm_confirmed`, `deprecated`, `conflict`。移除 `disputed`。 |
| LocationStatus | 修改 | 对齐为 `normal/dangerous/cleared/destroyed/hidden/unknown/changed/archived/deleted`。移除 `active/restricted/abandoned`。 |
| QuestStatus | 修改 | 对齐为 `not_started/active/completed/failed/on_hold/abandoned/archived/deleted`。移除默认 `active`，改为 `not_started`。 |
| ParticipantFaction | 新增 | 值为 `party/ally/enemy/neutral`。用于 EncounterCreature。 |

### Table / Field 修订

| 表 | 变更 |
| --- | --- |
| AiDraft | 新增字段：`input_prompt`, `generated_content`, `edited_content`, `confirmed_content`, `target_module`, `related_log_ids`(JSON), `source_rule_entry_ids`(JSON), `verification_status`, `rejection_reason`, `confirmed_by`, `archived_at` |
| StateChangeCandidate | 新增字段：`session_id`, `change_type`, `old_value_snapshot`(JSON), `new_value_candidate`(JSON), `final_value`(JSON), `rule_entry_id`, `confidence_note`, `confirmed_by`, `rejected_reason`, `schema_version`, `created_at`, `updated_at` |
| RuleEntry | 移除 `RuleSourceType` 引用改用 `SourceType`。新增字段：`content_summary`, `requires_dm_judgment`(Boolean), `tags`(String), `created_from`, `created_by`, `deleted_at`。默认 source_type 改为 `homebrew`。 |
| EncounterCreature | 新增字段：`condition_notes`, `source_note`, `faction`(ParticipantFaction) |
| SkillProficiency | 新增字段：`proficiency_state`, `half_proficiency`, `custom_bonus`, `temporary_bonus`, `source_note` |
| SavingThrowProficiency | 新增字段：`custom_bonus`, `temporary_bonus`, `source_note` |
| Quest | 默认 quest_status 从 `active` 改为 `not_started` |
| Location | 默认 current_status 从 `active` 改为 `normal` |

### 测试用例（21 个测试）

| 测试 | 说明 |
| --- | --- |
| DiceRoll 新 RollType 枚举 | 验证 custom/attack/damage/non_standard_action 可创建 |
| AiDraft 新字段 | 验证 rule_explanation 类型、generated_content、source_rule_entry_ids、related_log_ids |
| AiDraft state_change_candidate/custom 类型 | 验证新 DraftType 枚举值 |
| EncounterCreature 新字段 | 验证 condition_notes、source_note、faction |
| RuleEntry 新字段 | 验证 requires_dm_judgment、tags、created_from、created_by |
| RuleEntry temporary_ruling/ai_explanation | 验证新 SourceType 枚举 |
| RuleEntry dm_confirmed/conflict | 验证新 RuleVerifiedStatus 枚举 |
| StateChangeCandidate 新字段 | 验证 change_type、old_value_snapshot、new_value_candidate、confidence_note |
| SkillProficiency 新字段 | 验证 half_proficiency、custom_bonus、temporary_bonus、proficiency_state |
| SavingThrowProficiency 新字段 | 验证 custom_bonus、temporary_bonus |

保留原有 11 个 P0+P1 基本表测试全部通过。

## 3. 保留不变的设计

1. Schema v0.1.0 维持 P0 + P1 共 19 张表。
2. P2 表不创建。
3. `dice_rolls` 不添加普通 `updated_at`，核心骰子结果保持不可变。
4. `campaign_logs` 保留 `object_snapshot`、`revision_history`、`event_time`。
5. 正式 `npcs / locations / quests` 无 `canon_status`、`draft_status`、`pending`、`rejected` 等字段。
6. seed 不含 Defiance in Phlan 原文。
7. JSON 字段继续用 String 存储，service 层需 JSON.parse/stringify。
8. Campaign `current_session_id` / `current_location_id` 定义为 String? 而非 FK。
9. DiceRoll 唯一不可变设计。
10. 软删除字段（archived_at / deleted_at）在核心表中保留。

## 4. Migration 处理方式

采用 **重建初始 migration** 方式。

- 删除了旧 migration 目录 `prisma/migrations/20260603114507_init_schema_v0_1_0`
- 生成了新的初始 migration `prisma/migrations/20260603115746_init_schema_v0_1_0`
- 数据库已重置并重新应用 migration
- 原因：项目仍在 Alpha 初期，无真实数据，保持 schema v0.1.0 干净

## 5. Seed 修改说明

- 未使用被废弃的枚举值（attack_roll / damage_roll / rule_explain / house_rule / custom）
- 未内置 Defiance in Phlan 原文
- 保留通用示例：示例战役 → Session → 示例角色(战士) → 酒馆老板 NPC → 破晓酒馆 → 失踪的货物任务
- 使用 `quest_status: 'active'`（active 在新的 QuestStatus 中保留）

## 6. 测试命令

```bash
# 从项目根目录运行全部测试
pnpm test
```

## 7. 测试结果

```
$ npx vitest run

 ✓ src/tests/health.test.ts (1 test) 132ms
 ✓ src/tests/database/schema.test.ts (21 tests) 446ms

 Test Files  2 passed (2)
      Tests  22 passed (22)
   Duration  1.06s
```

全部 22 个测试通过（1 个 health check + 21 个 schema 测试）。

## 8. 是否越界

| 越界项 | 是否实现 |
| --- | :-: |
| CRUD API（CC-03 内容） | 否 |
| 前端页面 | 否 |
| 完整导入导出 | 否 |
| AI 调用 | 否 |
| P2 表 | 否 |

未发现越界实现。

## 9. 当前是否建议进入 CC-03

是。CC-02 schema 修订已完成，所有不一致已修正，22/22 测试通过，无越界实现。

## 10. 仍需顾问 AI 审查的问题

1. **SourceType 统一** — RuleSourceType 已删除合入 SourceType，确认是否满足后续所有使用场景（Character.source_type 原用 SourceType，现在 SourceType 包含 srd/official 等值，是否需要对 Character.source_type 做 service 层限制？）
2. **LocationStatus 对齐** — 已按文档要求对齐，确认 `changed` 和 `unknown` 值是否需要在后续阶段有对应的流转逻辑。
3. **AiDraft.verification_status** — 当前定义为 String? 而非独立枚举，是否需要升级为独立枚举以支持更严格的类型检查？
4. **EncounterCreature.faction** — 使用新的 `ParticipantFaction` 枚举，确认 CombatParticipant 是否也需要 faction 字段。
