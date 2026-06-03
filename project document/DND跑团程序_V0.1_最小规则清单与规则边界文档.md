# DND跑团程序 V0.1 最小规则清单与规则边界文档

文档版本：V0.1 规则档案版  
输出角色：规则档案 AI  
适用阶段：进入数据管理 AI 前的规则边界冻结  
项目所有者：Richard  
日期：2026-06-03  

---

## 一、规则档案总判断

### 1. 是否足以进入数据模型阶段

**结论：允许进入数据管理 AI 阶段。**

当前《DND跑团程序 V0.1 PRD》与《PRD 修订补丁 v0.1.1》已经足以支持数据管理 AI 开始建模，原因是：

1. 项目定位已经明确为 Richard 自用的本地 DND 跑团辅助中控台。
2. V0.1 明确不做完整 AI DM、多人在线、完整 VTT、完整规则引擎、完整角色构筑器、完整法术库、完整怪物库。
3. P0 / P1 / P2 / P3 分层已经明确。
4. Session 已被修订为 P0 最小实体。
5. Encounter Creature 已拆分为：
   - P1：手动录入基础实体。
   - P2：快捷模板库、怪物图鉴、批量添加。
6. AI 规则解释已经被限制为必须基于 RuleEntry。
7. CampaignLog 已明确为关键跑团事实记录，不是普通 UI 操作流水账。
8. 非标准行动 / 快速裁定入口已进入 P1，且必须保留 DM 裁定权。

因此，不需要退回产品经理重写 PRD。

### 2. 是否存在规则风险

**存在风险，但可以通过本规则边界文档控制，不构成打回理由。**

主要风险包括：

| 风险 | 严重性 | 判断 |
|---|---:|---|
| 2014 / 2024 规则混用 | 高 | 必须通过 `ruleset_id` 阻断混合自动计算 |
| AI 编造官方规则 | 高 | 必须强制 AI 先检索 RuleEntry |
| RuleEntry 无来源 | 高 | source_type / source_reference 必填或按类型强约束 |
| 状态只记录但用户误以为自动生效 | 中高 | UI 必须显示“仅记录，不自动执行完整效果” |
| 攻击命中被系统强制判断 | 高 | 系统只能提示，DM 必须确认 |
| 伤害扣血无确认 | 高 | HP 变化必须进入确认流程 |
| Encounter Creature 被误当成怪物库 | 中高 | P1 仅手动临时单位，不是完整怪物图鉴 |
| 法术位记录扩张成完整法术系统 | 中高 | V0.1 只记资源，不自动执行法术效果 |
| Defiance 剧本文本被错误内置 | 高 | 只能用于测试结构与摘要，不内置原文 |

### 3. 是否需要产品经理修改

**不需要退回产品经理重写。**

只需携带以下规则修订意见进入数据管理 AI 阶段：

1. 所有规则相关核心实体必须具备 `ruleset_id`。
2. 所有规则条目必须具备 `source_type` 与 `source_reference`。
3. 所有 AI 规则解释必须进入 AIDraft，不得直接写入正式规则库。
4. 所有自动计算结果必须允许 DM override，并记录 override 来源。
5. 攻击命中、伤害扣血、状态变化、死亡豁免、非标准行动结果必须保留 DM 确认。
6. Encounter Creature 只做手动基础实体，不做完整怪物库。
7. 法术位只做资源记录，不做完整法术自动化。

---

## 二、默认规则基线

### 1. V0.1 默认规则基线

**建议 V0.1 默认采用：**

```text
ruleset_id: DND_5E_2014_BASE
ruleset_family: DND_5E
ruleset_version: 2014
srd_basis: SRD_5.1
mode: assisted_not_autonomous
```

### 2. 是否建议采用 DND 5e 2014 / SRD 5.1

**建议采用 DND 5e 2014 / SRD 5.1 作为 V0.1 默认结构。**

理由：

1. Defiance in Phlan 是 2014 年 Adventurers League 早期 5e 冒险，测试语境更接近 2014 版 5e。
2. V0.1 不做完整规则库，优先需要稳定的数据结构，而不是追逐新版差异。
3. 2014 版 5e 的角色卡字段、技能、豁免、AC、HP、攻击、伤害、状态等结构足以支撑 V0.1。
4. SRD 5.1 可作为开放规则结构基础，但不能把非 SRD 官方书内容无来源内置为规则库。

### 3. 是否预留 2024 / SRD 5.2.1 字段

**建议预留，但 V0.1 不启用混合自动计算。**

预留字段：

```text
ruleset_id
ruleset_family
ruleset_version
srd_version
ruleset_compatibility_note
source_type
source_reference
```

### 4. 为什么禁止 2014 与 2024 规则混合自动计算

禁止原因：

1. 术语变化会影响数据结构，例如 race / species、background、feat、origin 等概念在 2014 与 2024 中位置不同。
2. 职业、专长、法术、怪物、动作与状态文字可能发生规则差异。
3. 自动计算一旦混用，会让角色卡、法术位、攻击、豁免、状态处理来源不清。
4. V0.1 的目标是可靠跑团辅助，不是多版本规则引擎。
5. 混合规则可以作为手动房规记录，但不能作为系统自动计算依据。

### 5. 核心实体规则字段要求

| 实体 | 必须字段 | 说明 |
|---|---|---|
| Campaign | `ruleset_id`, `ruleset_name`, `ruleset_version`, `srd_version`, `ruleset_note` | 战役根级规则基线；默认 `DND_5E_2014_BASE` |
| RuleEntry | `ruleset_id`, `source_type`, `source_reference`, `verified_status` | 规则条目必须可追溯 |
| Character | `ruleset_id`, `source_type`, `source_reference`, `manual_override_note` | 角色来源可能是手动、导入、房规、预生成 |
| DiceRoll | `ruleset_id`, `roll_type`, `source_type`, `source_reference`, `dm_ruling_id` | 投骰不一定有规则条目，但必须能追溯用途与裁定 |
| EncounterCreature | `ruleset_id`, `source_type`, `source_note` | P1 手动实体，不能伪装为完整官方怪物 |
| AIDraft | `ruleset_id`, `source_rule_entry_ids`, `draft_type`, `verification_status` | AI 规则解释必须记录检索依据 |
| CampaignLog | `ruleset_id`, `session_id`, `source_type`, `related_rule_entry_id` | 关键裁定日志要能追溯规则依据 |

---

## 三、V0.1 最小规则清单

### 1. 六项属性

必须支持：

```text
STR: Strength / 力量
DEX: Dexterity / 敏捷
CON: Constitution / 体质
INT: Intelligence / 智力
WIS: Wisdom / 感知
CHA: Charisma / 魅力
```

字段建议：

```text
str_score, dex_score, con_score, int_score, wis_score, cha_score
str_mod, dex_mod, con_mod, int_mod, wis_mod, cha_mod
```

### 2. 属性调整值

公式：

```text
modifier = floor((score - 10) / 2)
```

自动化：可自动化。  
DM 确认：不需要，但允许手动 override 并记录原因。  
V0.1 阶段：Alpha 必须支持。

### 3. 熟练加值

按总等级计算：

| 角色等级 | 熟练加值 |
|---:|---:|
| 1–4 | +2 |
| 5–8 | +3 |
| 9–12 | +4 |
| 13–16 | +5 |
| 17–20 | +6 |

字段建议：

```text
level
proficiency_bonus
proficiency_bonus_override
proficiency_bonus_override_reason
proficiency_bonus_source
```

规则判断：

1. 默认按等级自动计算。
2. 允许手动覆盖。
3. 覆盖时必须记录来源与原因。
4. 多职业完整规则 V0.1 不处理，只使用总等级或手动覆盖。

### 4. 技能检定

V0.1 必须支持技能名称、关联属性、熟练状态、专精、半熟练、自定义加值、临时加值。

字段建议：

```text
skill_name
ability_key
proficiency_state: none / proficient / expertise / half_proficiency / custom
ability_modifier
proficiency_bonus_applied
custom_bonus
temporary_bonus
final_modifier
advantage_state
manual_override
manual_override_reason
```

计算建议：

```text
final_modifier = ability_modifier + proficiency_component + custom_bonus + temporary_bonus
```

其中：

```text
none: 0
proficient: proficiency_bonus
expertise: proficiency_bonus * 2
half_proficiency: floor(proficiency_bonus / 2)
custom: user_defined
```

注意：半熟练与专精来源复杂，V0.1 只记录结果来源，不自动判断职业能力。

### 5. 豁免检定

必须支持六项豁免：STR / DEX / CON / INT / WIS / CHA。

字段建议：

```text
saving_throw_ability
is_proficient
ability_modifier
proficiency_bonus_applied
custom_bonus
temporary_bonus
final_modifier
advantage_state
dc
result_status
manual_override
manual_override_reason
```

自动化：计算加值可自动；成功失败需要 DM 确认。

### 6. 骰子系统

必须字段：

```text
dice_expression
roll_type
raw_rolls
modifier_breakdown
total
advantage_state
actor_type
actor_id
target_type
target_id
reason
dc
system_hint_result
dm_ruling
manual_note
session_id
campaign_id
ruleset_id
created_at
```

规则边界：

1. 骰点必须由程序随机数生成，AI 不得口头编骰点。
2. 优势 / 劣势只适用于 d20 类检定、攻击、豁免等场景。
3. 多个优势不叠加；优势与劣势同时存在时抵消为普通。
4. 是否成功由 DM 确认，不由系统强制。

### 7. 攻击检定

字段建议：

```text
attacker_type
attacker_id
target_type
target_id
d20_roll
attack_bonus
target_ac
system_hit_hint: hit / miss / critical_hint / fumble_hint / unknown
dm_hit_result: hit / miss / critical / fumble / override
advantage_state
reason
session_id
combat_id
campaign_log_id
```

规则边界：

1. 系统可以提示命中 / 未命中。
2. 系统不能强制结算。
3. DM 必须最终确认。
4. 暴击、大失败只做提示，具体处理由 DM 决定。

### 8. 伤害骰

字段建议：

```text
damage_expression
damage_type
raw_rolls
fixed_modifier
total_damage
is_critical
critical_handling_note
apply_damage_candidate
confirmed_by_dm
hp_change_id
```

规则边界：

1. 伤害骰可自动掷。
2. 是否暴击翻倍伤害骰，V0.1 可提示，不强制。
3. 是否扣血必须 DM 确认。
4. 抗性、免疫、易伤 V0.1 只记录提示，不自动执行。

### 9. HP / 临时 HP

字段建议：

```text
max_hp
current_hp
temporary_hp
damage_amount
healing_amount
old_current_hp
new_current_hp
old_temporary_hp
new_temporary_hp
change_reason
confirmed_by_dm
zero_hp_note
unconscious_note
death_note
```

规则边界：

1. `current_hp` 不得低于 0。
2. `temporary_hp` 单独记录，不并入 current_hp。
3. 临时 HP 不当作治疗。
4. 0 HP 后的昏迷、稳定、死亡等状态 V0.1 只做记录和死亡豁免计数，不做完整自动裁判。

### 10. AC

V0.1 裁决：**Alpha 可只做手动字段；Beta / Final 预留来源字段，但不强制完整自动计算。**

字段建议：

```text
armor_class
base_ac_formula
armor_ac
shield_bonus
dex_modifier_limit
magic_bonus
temporary_bonus
manual_override
manual_override_reason
final_ac
```

不自动计算内容：

1. 不自动判断护甲熟练。
2. 不自动判断职业特性 AC 公式。
3. 不自动叠加复杂魔法效果。
4. 不自动处理多种 AC 公式择一。

### 11. 先攻

字段建议：

```text
initiative_bonus
initiative_roll
initiative_total
initiative_order
manual_order_override
combat_id
round_number
turn_index
```

自动化：

1. `d20 + initiative_bonus` 可自动。
2. 先攻排序可自动。
3. 顺序必须允许手动调整。

### 12. 状态 Conditions

V0.1 至少支持以下状态标签：

```text
blinded
restrained
poisoned
prone
unconscious
charmed
frightened
stunned
invisible
concentrating
custom
```

字段建议：

```text
condition_name
condition_key
source_type
source_id
source_note
start_round
start_turn
duration_text
remaining_rounds
effect_summary
auto_effect_enabled: false by default
requires_dm_judgment
manual_end_allowed
notes
```

规则边界：

1. V0.1 只记录状态，不自动执行完整状态效果。
2. 状态效果可在 RuleEntry 中保存摘要。
3. UI 必须明确显示“状态完整效果未自动执行”。
4. 状态添加 / 移除必须 DM 确认并写入 CampaignLog。

### 13. 死亡豁免

字段建议：

```text
death_save_success_count
death_save_failure_count
last_death_save_roll
last_death_save_result
is_stable
is_dead
manual_override
manual_override_reason
```

自动化裁决：半自动。

1. 可自动记录成功 / 失败计数。
2. 可提示 3 成功稳定、3 失败死亡。
3. 暴击、自然 1 等特殊处理可提示，但 DM 确认优先。
4. 最终稳定 / 死亡状态必须 DM 确认。

### 14. 休息

字段建议：

```text
rest_type: short / long
rest_started_at
rest_ended_at
resources_before
resources_after_candidate
confirmed_by_dm
notes
```

V0.1 裁决：

1. 只做记录 / 提示。
2. 不自动完整恢复职业资源。
3. HP、法术位、特殊能力恢复只生成候选，Richard 确认后写入。

### 15. 专注

字段建议：

```text
is_concentrating
concentration_source
concentration_started_at
concentration_save_required
concentration_save_dc
last_concentration_save_id
concentration_broken
confirmed_by_dm
notes
```

V0.1 裁决：

1. 只做提醒和记录。
2. 受到伤害是否触发专注豁免可提示。
3. 是否中断专注必须 DM 确认。
4. 不自动处理所有法术专注规则。

### 16. 法术位记录

字段建议：

```text
spellcasting_ability
spell_save_dc
spell_attack_bonus
spell_slots_total_by_level
spell_slots_used_by_level
spell_slots_remaining_by_level
prepared_spells_text
known_spells_text
spell_notes
```

V0.1 裁决：

1. 记录施法属性、法术豁免 DC、法术攻击加值。
2. 记录法术位总数与消耗。
3. 不做完整法术库。
4. 不做完整法术效果自动化。
5. 不自动判断目标、范围、持续、专注、抗性、豁免半伤。

### 17. Encounter Creature / 遭遇单位

字段建议：

```text
id
campaign_id
session_id
combat_id
name
armor_class
max_hp
current_hp
temporary_hp
attack_bonus
damage_expression
damage_type
condition_notes
source_type
source_note
faction
notes
created_at
updated_at
```

V0.1 裁决：

1. P1 必须支持手动录入基础实体。
2. 不做完整怪物库。
3. 不做怪物 CR / XP 自动计算。
4. 不做完整怪物特性、动作、反应、传奇动作自动化。
5. 来源必须标记为 manual / scenario_summary / temporary / imported，不能伪装成官方怪物库。

---

## 四、每条规则的程序字段建议

| 规则名称 | 规则类别 | 所需字段 | 计算公式 | 需要 ruleset_id | 需要 source_type | 自动化 | 需要 DM 确认 | 阶段 | 备注 |
|---|---|---|---|---:|---:|---|---:|---|---|
| 六项属性 | Character | 六项 score、六项 mod | 无 | 是 | 是 | 半自动 | 否 | Alpha | 输入校验必须有 |
| 属性调整值 | Calculation | score、modifier | `floor((score-10)/2)` | 是 | 否 | 可自动化 | 否 | Alpha | 可重算 |
| 熟练加值 | Calculation | level、proficiency_bonus、override | 等级区间 | 是 | 是 | 可自动化 | 覆盖时需要 | Alpha | 覆盖必须记录来源 |
| 技能检定 | Check | skill、ability、proficiency_state、bonus、roll | d20 + final_modifier | 是 | 是 | 可自动计算 | 成败需要 | Alpha | 不自动锁死 DC |
| 豁免检定 | Save | ability、proficient、bonus、roll、dc | d20 + final_modifier | 是 | 是 | 可自动计算 | 成败需要 | Alpha | 状态后果需确认 |
| 骰子表达式 | Dice | expression、raw_rolls、modifier、total | 表达式解析 | 是 | 否 | 可自动化 | 否 | Alpha | AI 不得生成骰点 |
| 优势 / 劣势 | Dice | advantage_state、raw_rolls、selected_roll | 取高 / 取低 / 抵消 | 是 | 否 | 可自动化 | 否 | Alpha | 不叠加 |
| 攻击检定 | Combat | attacker、target、d20、attack_bonus、target_ac | d20 + attack_bonus | 是 | 是 | 半自动 | 是 | Alpha/Beta | 系统只提示命中 |
| 伤害骰 | Combat | expression、damage_type、total、critical | 表达式解析 | 是 | 是 | 半自动 | 是 | Alpha/Beta | 扣血需确认 |
| HP / 临时 HP | Combat/Character | max/current/temp、delta、reason | 加减与上下限 | 是 | 是 | 半自动 | 是 | Alpha/Beta | 临时 HP 独立 |
| AC | Character/Combat | armor_class、formula、override | V0.1 默认手动 | 是 | 是 | 暂不完整自动 | 是 | Alpha/Beta | 预留来源字段 |
| 先攻 | Combat | initiative_bonus、roll、total、order | d20 + bonus | 是 | 否 | 可自动化 | 调整时需要 | Beta | 顺序可手动改 |
| 状态 Conditions | Combat/Character | condition_key、source、duration、notes | 无 | 是 | 是 | 只记录 | 是 | Beta | 不自动执行完整效果 |
| 死亡豁免 | Combat/Character | success_count、failure_count、roll | 计数 | 是 | 是 | 半自动 | 是 | Beta | 最终生死需确认 |
| 短休 / 长休 | Resource | rest_type、before、after_candidate | V0.1 不完整计算 | 是 | 是 | 只提示/记录 | 是 | Beta/Final | 不自动恢复全部资源 |
| 专注 | Spell/Condition | is_concentrating、source、save_dc、result | 提示 DC | 是 | 是 | 只提示/记录 | 是 | Beta/Final | 中断需 DM 确认 |
| 法术位 | SpellResource | ability、dc、attack_bonus、slots | 消耗/剩余 | 是 | 是 | 半自动资源记录 | 是 | Beta/Final | 不做法术效果自动化 |
| Encounter Creature | Combat | name、AC、HP、attack_bonus、damage、source_note | 无 | 是 | 是 | 半自动 | 是 | Beta/Final | P1 手动实体 |
| RuleEntry | RuleData | title、category、summary、source、verified | 无 | 是 | 是 | 查询可自动 | 保存需确认 | Beta/Final | AI 不得建 official/SRD |
| 非标准行动 | Ruling | action_text、suggested_check、ruling_result | 无 | 是 | 是 | 只辅助 | 是 | Beta/Final | P1 快速裁定 |

---

## 五、自动化边界

### 1. V0.1 可自动化

这些规则可以由程序直接计算或执行：

```text
属性调整值计算
熟练加值按等级计算
技能最终加值计算
豁免最终加值计算
骰子表达式解析
骰子随机结果生成
优势 / 劣势取高 / 取低
优势与劣势抵消
先攻投骰
先攻初始排序
法术位已用 / 剩余数量计算
HP 数字预览
CampaignLog 自动写入投骰记录
```

限制：可自动化不等于可自动裁定。凡涉及“是否成功”“是否命中”“是否扣血”“是否产生剧情后果”，都必须进入 DM 确认。

### 2. V0.1 半自动化，需要 DM 确认

```text
攻击命中提示
伤害扣血
HP 修改
状态添加 / 移除
死亡豁免结果
专注是否中断
短休 / 长休资源恢复候选
战斗结束结果
奖励发放
任务状态变化
NPC 生死 / 态度变化
非标准行动裁定结果
```

系统行为：

1. 程序生成候选结果。
2. Richard / DM 查看。
3. Richard / DM 选择确认、修改、拒绝。
4. 只有确认后才写入正式状态与 CampaignLog。

### 3. V0.1 只提示或记录，不自动执行

```text
状态完整效果
掩护
光照与可见性
潜行与发现
专注中断完整规则
休息资源恢复完整规则
法术目标是否合法
法术范围 / 区域 / 半伤
职业能力触发
怪物特殊能力
抗性 / 免疫 / 易伤
反应 / 机会攻击
复杂环境互动
```

UI 必须标注：

```text
该规则在 V0.1 中仅记录或提示，不自动执行完整效果，请由 DM 裁定。
```

### 4. V0.1 不处理，延后

```text
完整法术库
完整怪物库
完整物品库
完整职业能力自动触发
完整角色构筑器
自动升级系统
完整地图测距
完整 VTT
完整规则裁判
完整 AI DM
多版本规则自动兼容
完整 SRD 5.2.1 规则模式
```

---

## 六、RuleEntry 规则条目模型建议

### 1. RuleEntry 最小字段

| 字段 | 类型建议 | 必填 | 裁决 |
|---|---|---:|---|
| id | string/uuid | 是 | 唯一 ID |
| campaign_id | string/uuid/null | 否 | **裁决：可空**。通用规则可空；战役房规 / 临时裁定必须绑定 campaign_id |
| ruleset_id | string | 是 | 默认 `DND_5E_2014_BASE` |
| title | string | 是 | 规则标题 |
| category | enum/string | 是 | ability_check / skill / save / combat / condition / rest / spell / equipment / ruling / homebrew / note |
| content_summary | text | 是 | 摘要，不直接大段复制非授权全文 |
| source_type | enum | 是 | 见下方枚举 |
| source_reference | string/null | 条件必填 | official/SRD 必填；homebrew/temporary_ruling 需写来源说明 |
| verified_status | enum | 是 | 见下方枚举 |
| requires_dm_judgment | boolean | 是 | 默认 true，除纯计算规则外 |
| tags | string[] | 否 | 搜索用 |
| created_from | enum/string | 是 | manual / import / ai_draft / dm_ruling / system_seed |
| created_by | string | 是 | Richard / system / ai / imported |
| notes | text | 否 | DM 备注 |
| created_at | datetime | 是 | 系统生成 |
| updated_at | datetime | 是 | 系统更新 |
| archived_at | datetime/null | 否 | 归档 |
| deleted_at | datetime/null | 否 | 软删除 |

### 2. source_type 枚举

```text
SRD
official
homebrew
temporary_ruling
ai_explanation
note
```

字段含义：

| source_type | 含义 | V0.1 约束 |
|---|---|---|
| SRD | 来自 SRD 开放规则内容 | 只能由 Richard 手动确认或导入已核验来源创建 |
| official | 来自官方书 / 官方冒险 / 官方资料 | 不建议内置全文；需 source_reference |
| homebrew | Richard 房规或自定义内容 | 必须标记 campaign_id 或全局适用范围 |
| temporary_ruling | 当场临时裁定 | 必须绑定 campaign_id，建议绑定 session_id / log_id |
| ai_explanation | AI 基于已有 RuleEntry 的解释 | 必须 unverified，不能伪装官方规则 |
| note | 普通规则笔记 | 不作为自动裁定依据 |

### 3. verified_status 枚举

```text
verified
unverified
dm_confirmed
deprecated
conflict
```

字段含义：

| verified_status | 含义 | 可否用于 AI 解释 |
|---|---|---:|
| verified | 已核验来源 | 可以 |
| unverified | 未核验 | 可以显示，但 AI 必须提示未核验 |
| dm_confirmed | Richard / DM 确认的房规或临时裁定 | 可以，但必须标记为 DM 裁定 |
| deprecated | 已废弃 | 默认不用于解释，除非搜索历史 |
| conflict | 与其他规则冲突 | 只能提示冲突，不得自动裁定 |

### 4. AI 能否创建 official 类型 RuleEntry

**不能。**

AI 不允许自动创建 `source_type=official` 的 RuleEntry。AI 可以创建 `AIDraft`，由 Richard 核验来源后手动保存为 official 或 note。

### 5. AI 能否创建 SRD 类型 RuleEntry

**不能自动创建。**

AI 可以根据已存在的 SRD RuleEntry 做解释，但不得自行声称某条规则是 SRD。SRD 类型必须由 Richard 手动录入、导入可信规则包或通过人工核验后确认。

### 6. AI 规则解释如何进入 AIDraft

流程：

```text
Richard 提问
→ 系统检索 RuleEntry
→ 命中 RuleEntry
→ 将命中条目的 title / content_summary / source_type / source_reference / ruleset_id 输入 AI
→ AI 生成解释
→ 写入 AIDraft
   draft_type = rule_explanation
   status = pending
   source_rule_entry_ids = [...]
   verified_status = unverified
→ Richard 采纳 / 修改 / 拒绝
```

### 7. Richard 保存临时裁定如何写入 RuleEntry

流程：

```text
非标准行动 / 规则查不到 / 规则冲突
→ Richard 作出 DM 裁定
→ 写入 CampaignLog: type = ruling
→ 可选择“保存为临时裁定”
→ 创建 RuleEntry:
   source_type = temporary_ruling
   verified_status = dm_confirmed
   campaign_id = 当前战役
   session_id 可通过 related_log_id 间接关联
   source_reference = CampaignLog ID / Session ID
   requires_dm_judgment = true
```

### 8. 查询不到规则时 UI 提示

必须固定提示：

```text
当前规则库未找到明确规则依据，请由 DM 临时裁定。
```

允许补充按钮：

```text
创建临时裁定
记录为 CampaignLog
保存为 RuleEntry
取消
```

不允许：

1. AI 凭记忆补写规则。
2. AI 声称“官方规则是……”。
3. AI 自动写入 RuleEntry。
4. UI 默认生成规则结论。

---

## 七、AI 规则解释防幻觉要求

规则档案部门对 AI 架构部门的硬约束如下：

1. AI 规则解释必须先检索 RuleEntry。
2. RuleEntry 有结果时，AI 只能基于检索结果解释。
3. AI 输出必须显示使用了哪些 RuleEntry。
4. AI 输出必须显示每条依据的 `source_type`、`source_reference`、`ruleset_id`。
5. RuleEntry 无结果时，AI 不得补写规则。
6. RuleEntry 无结果时，只能提示：

```text
当前规则库未找到明确规则依据，请由 DM 临时裁定。
```

7. AI 规则解释默认进入 AIDraft：

```text
draft_type = rule_explanation
status = pending
```

8. AI 规则解释不能自动进入正式规则库。
9. AI 不能自动创建 `official` / `SRD` 类型规则条目。
10. AI 不能自动裁定玩家行动是否合法。
11. AI 不能自动修改角色 HP、状态、任务状态、NPC 状态或地点状态。
12. AI 不能把 Defiance in Phlan 的剧本文本原文写入内置规则库或冒险库。

AI 输出格式建议：

```text
规则依据：RuleEntry#xxx / source_type / source_reference / ruleset_id
解释摘要：……
自动化建议：可自动化 / 半自动 / 手动裁定
不确定性：……
需要 DM 裁定：是 / 否
```

---

## 八、非标准行动 / 快速裁定规则边界

### 1. 可以只记录，不投骰的非标准行动

适用情形：行动风险低、无显著对抗、不会改变重要状态，或 DM 认为结果显然成立。

示例类型：

```text
普通交谈
询问已知信息
描述角色外观或姿态
整理物品但不产生资源变化
观察显而易见的环境信息
移动到无风险位置
提出计划
向 NPC 表明态度但不试图强迫结果
```

写入方式：可作为 story / note / npc / quest 类型 CampaignLog，若不影响世界状态，可只记日志，不生成状态变更候选。

### 2. 建议触发属性检定的非标准行动

适用情形：行动主要依赖基础身体或心智能力，而非明确技能训练。

| 行动类型 | 建议检定 |
|---|---|
| 推、拉、举、破坏普通障碍 | STR 检定 |
| 快速躲避环境危险 | DEX 检定 |
| 忍受毒气、疲劳、恶臭、痛苦 | CON 检定 |
| 回忆非专业知识、推理结构 | INT 检定 |
| 直觉性发现异常 | WIS 检定 |
| 临场表现气势、压场 | CHA 检定 |

### 3. 建议触发技能检定的非标准行动

| 行动类型 | 建议技能 |
|---|---|
| 说谎、伪装身份、误导交易对象 | Deception / 欺瞒 |
| 偷放、偷取、隐藏小物件 | Sleight of Hand / 巧手 |
| 发现隐藏敌人、陷阱迹象 | Perception / 察觉 |
| 搜索机关、暗门、线索 | Investigation / 调查 |
| 潜入、绕过守卫、隐藏 | Stealth / 隐匿 |
| 追踪、荒野辨识 | Survival / 求生 |
| 辨识自然生物或自然异常 | Nature / 自然 |
| 识别魔法、符文、奥术装置 | Arcana / 奥秘 |
| 识别宗教、墓葬、不死生物仪式 | Religion / 宗教 |
| 说服、谈判、安抚 | Persuasion / 游说 |
| 威胁、震慑、逼供 | Intimidation / 威吓 |
| 判断谎言或动机 | Insight / 洞悉 |
| 徒手攀爬、挣脱束缚 | Athletics / 运动 |
| 平衡、翻越、杂技动作 | Acrobatics / 特技 |

### 4. 建议触发豁免的非标准行动

适用情形：角色不是主动尝试完成任务，而是在抵抗危险、法术、陷阱、毒素、环境或状态。

| 危险类型 | 建议豁免 |
|---|---|
| 毒素、疾病、恶臭、气体、体力损耗 | CON save |
| 爆炸、陷阱、落石、喷射物 | DEX save |
| 被推倒、束缚、强制移动 | STR save |
| 幻觉、精神影响、恐惧、魅惑 | WIS save |
| 心灵冲击、思维扰乱 | INT save |
| 意志压迫、放逐、人格冲击 | CHA save |

V0.1 不自动判断触发何种豁免，只提供建议选项。

### 5. 必须由 DM 裁定，不能自动化的非标准行动

```text
创造性使用法术
规则文本不明确的行动
幻术是否骗过 NPC
潜行是否可能
目标是否有视线 / 遮蔽
社交结果是否改变 NPC 态度
环境互动是否可行
一项行动是否需要消耗动作 / 附赠动作 / 反应
角色是否有足够信息作出判断
失败后果是否严重
房规与官方规则冲突
玩家提出系统没有预设的新行动
```

### 6. 裁定结果枚举是否合理

当前枚举合理，建议保留：

```text
success
failure
partial_success
success_with_cost
delayed_success
new_risk
invalid
requires_followup_check
custom_ruling
```

中文显示：

```text
成功
失败
部分成功
有代价成功
延迟成功
产生新风险
无效
需要追加检定
自定义裁定
```

### 7. 建议补充的裁定结果

建议补充 3 个枚举：

```text
no_roll_needed       # 无需投骰
impossible           # 不可能
information_only     # 只获得信息，不改变状态
```

理由：

1. “无效”偏像操作失败，不等于规则上无需投骰。
2. “不可能”比“失败”更清楚，避免玩家误以为只是骰低。
3. “只获得信息”适合调查 / 察觉 / 知识类行动。

### 8. 非标准行动如何写入 CampaignLog

建议日志字段：

```text
log_type = ruling / check / story / combat
action_text
actor_id
scene_context
suggested_check_type
actual_roll_id
ruling_result
ruling_summary
dm_notes
related_objects
state_change_candidate_ids
session_id
ruleset_id
```

写入原则：

1. 如果只是普通描述，不影响状态，可记 story / note。
2. 如果发生检定，必须关联 DiceRoll。
3. 如果发生裁定，必须记录 ruling_result 与 DM 说明。
4. 如果影响角色、NPC、地点、任务、奖励、状态，生成状态变更候选。
5. 不要把未确认候选直接写入正式状态。

### 9. 非标准行动如何生成状态变更候选

流程：

```text
非标准行动记录
→ 如涉及潜在状态变化，创建 AIDraft 或 StateChangeCandidate
→ candidate.status = pending
→ 包含目标对象、旧状态、新状态建议、证据日志、规则依据或 DM 备注
→ Richard 采纳 / 修改 / 拒绝
→ confirmed 后写入正式对象与 CampaignLog
```

候选字段建议：

```text
id
campaign_id
session_id
source_log_id
target_type
target_id
change_type
old_value
new_value_candidate
reason
rule_entry_id
confidence_note
status: pending / confirmed / rejected / archived
confirmed_by
confirmed_at
```

---

## 九、基于 Defiance in Phlan 的规则测试需求

### 总边界

Defiance in Phlan 只用于 V0.1 产品流程测试和数据结构验证。

禁止：

1. 不复制剧本文本原文。
2. 不内置 Defiance 剧本库。
3. 不把 PDF 内容作为程序正式内容分发。
4. 不将完整怪物图鉴内置进系统。

允许：

1. 手动录入结构化摘要。
2. 使用 NPC 类型、地点类型、任务类型、检定类型、状态类型、战斗流程、奖励记录进行测试。
3. 用 Mission 1、Mission 2、Mission 3 验证 V0.1 闭环。

### Mission 1 规则测试需求

需要覆盖：

| 测试项 | 规则类型 | 数据结构要求 |
|---|---|---|
| 社交交涉 | skill_check / ruling | NPC 态度、任务目标、DM 裁定 |
| 欺瞒检定 | skill_check | Deception + CHA、DC、结果、DM 确认 |
| 巧手检定 | skill_check | Sleight of Hand + DEX、目标对象、成功后候选状态 |
| 自然检定 | skill_check | Nature + INT、线索识别、信息记录 |
| 体质豁免 | saving_throw | CON save、DC、失败后状态候选 |
| blinded 状态 | condition | 状态添加、来源、持续、备注 |
| 战斗 | combat | 参战者、先攻、攻击、伤害、HP、日志 |
| restrained 状态 | condition | 状态添加、解除条件备注、DM 裁定 |
| 奖励记录 | reward / quest | XP/金币/物品/声望/停工日等文本字段或结构化备注 |

Encounter Creature 样例需求：

```text
临时敌对单位：name, AC, HP, attack_bonus, damage_expression, condition_notes, source_note
```

不要内置完整怪物图鉴，只允许手动录入结构化测试单位。

### Mission 2 规则测试需求

需要覆盖：

| 测试项 | 规则类型 | 数据结构要求 |
|---|---|---|
| 求生检定 | skill_check | Survival + WIS、结果影响后续遭遇难度 |
| 追踪结果影响遭遇难度 | ruling / encounter_adjustment | 根据检定结果生成遭遇调整备注，不自动改怪物库 |
| 察觉 | skill_check / passive_check | Perception、暗门/声音/陷阱线索 |
| 潜行 | skill_check | Stealth + DEX、目标区域、DM 确认 |
| 陷阱发现 | skill_check | Perception / Investigation、trap_note |
| 陷阱解除 | ability_or_tool_check | DEX 或工具检定；V0.1 只记录工具备注 |
| 敏捷豁免 | saving_throw | DEX save、伤害减半候选 |
| 伤害减半 | damage_ruling | damage_total、half_damage_candidate、DM 确认 |
| 哥布林 / 狼 / 熊地精类遭遇单位简表 | encounter_creature | 手动录入 AC/HP/攻击/伤害/备注 |
| 救援状态 | quest / npc_state | 被救援者状态、任务目标完成候选 |
| 奖励记录 | reward / quest | 奖励内容、任务来源、分配备注 |

特别注意：

1. “追踪结果影响遭遇难度”只能作为 Encounter 调整候选，不应让系统自动生成完整遭遇平衡。
2. 陷阱解除不应扩张成完整工具熟练系统；V0.1 可记录“是否有工具 / 是否熟练 / DM 备注”。
3. 伤害减半必须 DM 确认后才改 HP。

### Mission 3 规则测试需求

已基于测试剧本结构核对到以下规则类型，但不复制或内置原文。

需要覆盖：

| 测试项 | 规则类型 | 数据结构要求 |
|---|---|---|
| 调查 / 察觉 | skill_check | Investigation / Perception、线索、暗门、陷阱发现 |
| 宗教或奥秘类检定 | skill_check | Religion / Arcana 作为知识检定类型；具体触发点需要 DM 或剧本文本核对 |
| 不死生物相关遭遇 | encounter_creature / combat | skeleton / zombie 类遭遇单位手动录入，不做完整怪物库 |
| 状态记录 | condition | 毒素、受伤、倒地、死亡、其他临时状态备注 |
| 线索记录 | clue / log / location_note | crypt、符文、书籍、遗骸、魔法痕迹等只做结构化摘要 |
| 豁免 | saving_throw | CON / DEX 等豁免，失败后伤害或状态候选 |
| 战斗记录 | combat | 先攻、攻击、伤害、HP、回合、战斗结束 |
| 任务状态变化 | quest | 接受任务、发现线索、完成/失败/部分完成 |
| 奖励记录 | reward | 金币、卷轴、宝石、XP 等作为奖励记录，不内置原文描述 |

标记：

```text
Mission 3 中“宗教检定”的具体触发点：需要查证或由 DM 决定。
Mission 3 中“奥秘检定 / 调查 / 察觉 / 体质豁免 / 不死生物遭遇”：足以作为 V0.1 规则测试类型。
```

---

## 十、规则风险清单

| 编号 | 风险 | 后果 | 规则档案要求 |
|---:|---|---|---|
| 1 | 2014 / 2024 规则混用 | 角色、法术、职业、状态字段混乱 | 强制 ruleset_id；V0.1 只启用 2014/SRD 5.1 自动计算 |
| 2 | AI 编造官方规则 | 错误规则进入正式库 | AI 必须先检索 RuleEntry；无结果只提示 DM 裁定 |
| 3 | RuleEntry 没有来源 | 无法核验规则正确性 | source_type / source_reference / verified_status 必填 |
| 4 | 状态效果只记录但用户误以为自动生效 | 跑团裁定错误 | UI 明确标注“只记录，不自动执行完整效果” |
| 5 | 攻击命中被系统强制判断 | DM 裁定权被夺走 | 系统只提示，DM 必须确认 |
| 6 | 伤害扣血没有 DM 确认 | HP 错误、日志失真 | 扣血必须预览并确认 |
| 7 | 临时裁定没有记录来源 | 房规与官方规则混淆 | temporary_ruling 必须绑定 CampaignLog |
| 8 | Encounter Creature 被误当成完整怪物库 | 范围膨胀、版权风险 | P1 仅手动基础实体；模板库/图鉴 P2 |
| 9 | 法术位记录被误扩张成完整法术系统 | V0.1 被拖垮 | 只记资源，不自动处理法术效果 |
| 10 | Defiance 剧本文本被错误内置 | 版权与范围风险 | 只用于测试结构，不复制原文 |
| 11 | 只保存最终值，不保存来源 | 后续无法重算 | 保存 base / calculated / override / source |
| 12 | CampaignLog 变成 UI 流水账 | 日志不可用 | 只记录关键跑团事实 |
| 13 | AI 草稿污染正式状态 | 世界状态失真 | AIDraft 与正式数据物理隔离 |
| 14 | 状态变更候选自动应用 | 任务/NPC/地点被误改 | pending → confirmed 后才写入 |
| 15 | 非标准行动被系统按钮化 | DND 自由度下降 | 快速裁定必须支持自定义文本与 DM override |

---

## 十一、对数据管理 AI 的要求

### 1. 必须进入数据库的规则字段

```text
Campaign.ruleset_id
Campaign.ruleset_version
Campaign.srd_version
Character.ruleset_id
Character.ability_scores
Character.ability_modifiers
Character.proficiency_bonus
Character.skill_proficiencies
Character.saving_throw_proficiencies
Character.max_hp
Character.current_hp
Character.temporary_hp
Character.armor_class
Character.initiative_bonus
DiceRoll.raw_rolls
DiceRoll.dice_expression
DiceRoll.roll_type
DiceRoll.advantage_state
DiceRoll.modifier_breakdown
DiceRoll.total
DiceRoll.dm_ruling
CampaignLog.session_id
CampaignLog.log_type
CampaignLog.related_roll_id
CampaignLog.related_rule_entry_id
RuleEntry.ruleset_id
RuleEntry.source_type
RuleEntry.source_reference
RuleEntry.verified_status
EncounterCreature.manual_combat_fields
AIDraft.source_rule_entry_ids
```

### 2. 必须保存来源的字段

```text
ruleset_id
source_type
source_reference
source_note
created_from
created_by
manual_override_reason
related_rule_entry_id
source_draft_id
source_log_id
```

适用对象：RuleEntry、Character、EncounterCreature、AIDraft、CampaignLog、DiceRoll、状态变更候选。

### 3. 必须保存原始值和最终值的字段

| 数据 | 原始值 | 最终值 |
|---|---|---|
| 属性 | score | modifier |
| 技能 | ability_mod + proficiency + bonus | final_modifier |
| 豁免 | ability_mod + proficiency + bonus | final_modifier |
| 骰子 | raw_rolls | total |
| 攻击 | d20 + attack_bonus | system_hit_hint + dm_result |
| 伤害 | raw_rolls + modifier | total_damage + confirmed_damage |
| HP | old_hp | new_hp |
| 临时 HP | old_temp_hp | new_temp_hp |
| AI 草稿 | generated_content | edited_content / confirmed_content |

### 4. 必须允许 DM override 的字段

```text
proficiency_bonus
skill_final_modifier
saving_throw_final_modifier
armor_class
initiative_order
attack_hit_result
damage_applied
hp_change
condition_add_remove
death_save_result
rest_recovery_result
concentration_broken
non_standard_action_ruling
quest_status_change
npc_status_change
location_status_change
```

所有 override 必须有：

```text
override_by
override_at
override_reason
source_log_id
```

### 5. 必须关联 session_id 的字段 / 表

```text
CampaignLog.session_id
DiceRoll.session_id
Combat.session_id
EncounterCreature.session_id 可空但建议默认当前 Session
AIDraft.session_id
StateChangeCandidate.session_id
RuleEntry 临时裁定可通过 source_log_id 关联 Session
RewardLog.session_id
```

### 6. 必须写入 CampaignLog 的规则事件

```text
投骰
DM 裁定
HP 变化
临时 HP 变化
状态添加 / 移除
攻击命中 / 未命中确认
伤害是否扣血确认
死亡豁免结果
战斗开始 / 结束
任务状态变化
NPC 生死 / 态度 / 地点变化
地点状态变化
奖励发放
AI 草稿被采纳 / 修改后采纳 / 拒绝
AI 状态变更候选被采纳 / 拒绝
临时规则裁定保存
导入 / 恢复 / 重大删除 / 归档
```

### 7. 只需要文本备注，不要过度建模的规则

```text
完整法术效果
职业能力说明
专长说明
怪物特殊能力
复杂装备规则
掩护与视线
复杂地形
光照与隐蔽
幻术效果
召唤物完整管理
完整死亡与复活流程
Downtime 详细活动
完整奖励分配规则
```

V0.1 建议统一放入：

```text
notes
condition_notes
spell_notes
feature_notes
source_note
dm_notes
```

### 8. 为未来 SRD 5.2.1 预留但 V0.1 不启用的字段

```text
ruleset_family
ruleset_version
srd_version
species_or_race_alias
character_origin_note
background_source_note
feat_source_note
weapon_mastery_note
updated_rules_compatibility_note
ruleset_migration_status
ruleset_migration_note
```

V0.1 禁止：

```text
自动从 2014 迁移到 2024
自动混合 2014 / 2024 职业能力
自动混合 2014 / 2024 法术条目
自动混合 2014 / 2024 怪物数据
```

---

## 十二、规则档案阶段最终结论

### 1. 是否允许进入数据管理 AI 阶段

**允许进入。**

当前 PRD + v0.1.1 修订补丁已经足够进入数据建模。

### 2. 是否需要产品经理 AI 小修

**不需要退回产品经理 AI 小修。**

产品侧已经完成必要补丁。规则档案侧只需把本文件作为数据管理 AI 的约束输入。

### 3. 是否存在必须由制作人 AI 重新裁决的问题

**不存在必须重新裁决的问题。**

但如果后续有人提出以下功能进入 V0.1，必须退回制作人 AI 裁决：

```text
完整规则引擎
完整法术库
完整怪物库
完整角色构筑器
完整 AI DM
2014 / 2024 自动混合规则
自动战斗裁判
自动应用状态完整效果
自动生成官方 / SRD 规则条目
内置 Defiance 剧本文本原文
```

### 4. 进入数据管理 AI 阶段必须携带的规则约束

数据管理 AI 必须携带以下约束建模：

```text
默认 ruleset_id = DND_5E_2014_BASE
规则结构基线 = DND 5e 2014 / SRD 5.1
预留 SRD 5.2.1 字段，但 V0.1 不启用混合自动计算
RuleEntry 必须有 source_type / source_reference / verified_status
AI 规则解释必须基于 RuleEntry
AI 规则解释默认进入 AIDraft，不直接进入正式规则库
AI 不能创建 official / SRD 类型 RuleEntry
CampaignLog 只记录关键跑团事实
DiceRoll 必须保存原始骰面、修正来源、总值、DM 裁定
HP / 状态 / 攻击命中 / 伤害扣血必须 DM 确认
状态只记录，不自动执行完整效果
Encounter Creature P1 只做手动基础实体，不做怪物库
Session 是 P0，CampaignLog / DiceRoll / Combat / AIDraft 必须能关联 session_id
Defiance 只用于结构化测试，不内置原文
```

### 5. 必须延后到 V0.2 或以后

```text
完整法术库
完整怪物库
完整物品库
完整职业能力自动触发
完整专长系统
完整角色构筑器
自动升级系统
完整规则裁判
完整 AI DM
完整 VTT / 地图测距 / 战雾
完整怪物 CR / XP 自动计算
完整法术目标 / 范围 / 豁免 / 半伤自动化
完整状态效果自动执行
完整 2024 / SRD 5.2.1 规则模式
规则版本迁移工具
Defiance 剧本结构化导入器
```

---

## 最终裁决

**规则档案 AI 裁决：通过。**

V0.1 现在可以进入数据管理 AI 阶段。  
不打回产品经理。  
不需要制作人重新裁决。  
必须携带本文件中的规则字段、自动化边界、RuleEntry 约束、AI 防幻觉约束、Defiance 测试边界进入下一阶段。

一句话结论：

**V0.1 可以做规则骨架、基础计算、投骰记录、轻量战斗记录和 DM 裁定归档；不能做完整规则引擎，不能让 AI 当裁判，不能把无来源内容伪装成官方规则。**
