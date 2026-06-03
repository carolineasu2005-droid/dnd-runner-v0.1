# DND跑团程序 V0.1 数据模型修订补丁 v0.1.1

文档性质：数据模型增量修订补丁  
适用对象：《DND跑团程序 V0.1 数据模型与存档结构文档》  
文档版本：0.1.1-data-model-patch  
适用 Schema Version：0.1.0  
输出角色：数据管理 AI  
项目所有者：Richard  
生成时间：2026-06-03  

---

## 一、修订结论

### 1. 是否仍然通过数据管理阶段

**结论：仍然通过。**

原《DND跑团程序 V0.1 数据模型与存档结构文档》整体方向正确，不需要重写。  
本补丁只修正 4 个技术建模层面的细节：

1. Schema 建表顺序。
2. NPC / Location / Quest 的 Alpha 最小能力优先级。
3. `dice_rolls` 补充检索与复盘字段。
4. 正式表中 `canon_status` 命名与 AI 草稿状态隔离。

### 2. 是否允许进入 AI 架构 AI 阶段

**允许进入。**

前提是 AI 架构 AI 必须以本补丁后的数据边界为准：

```text
AI 只能写入 ai_drafts 或 state_change_candidates。
AI 不得直接写入正式 NPC / Location / Quest / Character / RuleEntry / Combat 等正式表。
AI 草稿状态不得进入正式对象表。
```

### 3. 是否需要产品经理 / 规则档案 AI 返工

**不需要。**

本补丁不改变产品范围，不改变规则边界，不扩大 V0.1。  
它只是修正数据模型对 Claude Code / Prisma / SQLite 实现的约束。

---

## 二、修订 1：Schema 建表顺序

### 1.1 修订原因

原数据模型文档中的 P0 / P1 / P2 是合理的产品实现分层，但不能直接等同于数据库建表顺序。

原因是部分 P0 表已经引用 P1 表，例如：

```text
campaigns.current_location_id → locations.id
dice_rolls.combat_id → combats.id
dice_rolls.combat_participant_id → combat_participants.id
campaign_logs.related_combat_id → combats.id
campaign_logs.related_rule_entry_id → rule_entries.id
```

如果 Claude Code 按“Alpha 只建 P0 表”写 Prisma schema，会出现引用不存在模型的问题。

### 1.2 修订裁决

从本补丁开始，必须明确区分三种优先级：

| 类型 | 含义 | 裁决 |
|---|---|---|
| 数据库建表优先级 | Prisma / SQLite schema 中是否建表 | Schema v0.1.0 一次性建立 P0 + P1 表 |
| UI/API 实现优先级 | Alpha 阶段是否做完整页面和接口 | Alpha 只实现 P0 最小 UI/API |
| 功能验收优先级 | 是否阻塞 Alpha / Beta / Final | Alpha 验 P0；Beta / Final 验 P0 + P1；P2 不阻塞 |

### 1.3 建表顺序修订表

| 表名 | Schema v0.1.0 是否建表 | Alpha 是否实现 UI/API | Beta/Final 是否必须实现 | 说明 |
|---|---:|---:|---:|---|
| campaigns | 是 | 是 | 是 | 战役根节点，Alpha 必须完整可用。 |
| sessions | 是 | 是 | 是 | Session 是 P0；CampaignLog / DiceRoll / Combat / AIDraft 尽量关联 `session_id`。 |
| characters | 是 | 是 | 是 | 玩家角色基础信息，Alpha 必须可创建、读取、编辑。 |
| character_stats | 是 | 是 | 是 | 角色当前状态与核心数值，Alpha 必须可保存 HP / AC / 六维。 |
| skill_proficiencies | 是 | 是 | 是 | 技能熟练，Alpha 必须支持最小录入和快捷检定。 |
| saving_throw_proficiencies | 是 | 是 | 是 | 豁免熟练，Alpha 必须支持最小录入和快捷豁免。 |
| dice_rolls | 是 | 是 | 是 | 投骰记录，Alpha 必须保存原始骰面、修正来源、总值、DM 裁定。 |
| campaign_logs | 是 | 是 | 是 | 跑团事实日志，Alpha 必须支持手动日志和投骰日志。 |
| ai_drafts | 是 | 是，最小确认机制 | 是 | Alpha 可只实现生成/查看/确认/拒绝的最小流程；完整 AI 工作流 P1。 |
| backups | 是 | 是 | 是 | 备份元数据，Alpha 必须支持至少手动备份 / 自动备份触发。 |
| npcs | 是 | 是，最小手动 CRUD | 是 | 表结构必须建；NPC 最小手动能力属于 Alpha 闭环。 |
| locations | 是 | 是，最小手动 CRUD | 是 | 表结构必须建；Location 最小手动能力属于 Alpha 闭环。 |
| quests | 是 | 是，最小手动 CRUD | 是 | 表结构必须建；Quest 最小手动能力属于 Alpha 闭环。 |
| combats | 是 | 否，可只保留空表 / 内部模型 | 是 | P1 轻量战斗；Alpha 不要求完整 UI。 |
| combat_participants | 是 | 否，可只保留空表 / 内部模型 | 是 | P1 战斗参战者；被 `dice_rolls` 引用，Schema v0.1.0 必须存在。 |
| encounter_creatures | 是 | 否，可最小 CRUD 预留 | 是 | P1 手动遭遇单位；不是怪物库。 |
| rule_entries | 是 | 否，可只建空表 / 最小检索 | 是 | P1 规则条目；被 CampaignLog / DiceRoll 引用，Schema v0.1.0 必须存在。 |
| state_change_candidates | 是 | 否 | 是 | P1 AI 状态变更候选；Alpha 不要求完整提取流程。 |
| rewards | 是 | 否，可最小记录 | 是 | P1 奖励记录；用于 Defiance 类测试的金币、药水、XP、downtime、renown。 |
| inventory_items | 默认否，可选空表 | 否 | 否 | P2；V0.1 可用 `characters.inventory_text` / `rewards` 替代。若 Claude Code 认为提前建空表利于迁移，可建但不实现。 |
| spell_resources | 默认否，可选空表 | 否 | 否 | P2；只记录资源，不做完整法术库。默认延后建表。 |
| world_state_summaries | 默认否，可选空表 | 否 | 否 | P2；AI 读取优化用。Alpha / Beta 可先由正式对象 + 日志提供上下文。 |

### 1.4 建表顺序具体要求

Claude Code 应按以下原则写 Prisma schema：

```text
Schema v0.1.0 = P0 表 + P1 表
P2 表 = 默认延后
Alpha UI/API = P0 最小闭环
Beta / Final UI/API = P0 + P1
```

数据库中存在 P1 表，不代表 P1 功能已经完成。  
这是为了解决 Prisma relation、外键和迁移稳定性，不是提前扩大 V0.1 功能范围。

---

## 三、修订 2：NPC / Location / Quest 优先级

### 2.1 修订原因

原数据模型文档将 `npcs` / `locations` / `quests` 标为 P1。  
这对“完整资料库体验”是合理的，但对 Alpha 最小闭环不够准确。

V0.1 核心闭环已经明确包含：

```text
建战役 → 建角色/NPC/地点/任务 → 建 Session → 投骰 → 记录日志 → 保存/备份 → 下次继续
```

因此，NPC / Location / Quest 不能完全延后到 P1。  
修订后：**最小手动 CRUD 属于 P0 Alpha；完整资料库体验属于 P1。**

---

### 2.2 NPC 优先级修订

| 优先级 | 能力范围 | 说明 |
|---|---|---|
| P0 最小能力 | 新建 NPC；查看 NPC；编辑 NPC 最小字段；归档 / 软删除；可被日志引用 | 字段至少包括 `name`、`npc_type/identity`、`location_id` 可空、`attitude`、`alive_status`、`player_known_info`、`dm_secret/notes`、`source_type=manual`、`archived_at`、`deleted_at`。 |
| P1 完整能力 | NPC 列表筛选；按地点/态度/生死状态搜索；复杂关联任务/地点；状态变更写入 CampaignLog；AI NPC 草稿采纳；同名 NPC 区分提示 | 这是完整 NPC 资料库体验，阻塞 V0.1 Final，不阻塞 Alpha。 |
| P2 延后能力 | 批量导入；NPC 模板库；复杂标签；关系图；阵营网络；自动关系推演；NPC 日程 | 不进入 V0.1 阻塞范围。 |

P0 的 NPC 页面不需要漂亮，也不需要复杂筛选。  
只要 Richard 能手动录入任务发布者、敌对单位、可交互人物，并在日志中引用即可。

---

### 2.3 Location 优先级修订

| 优先级 | 能力范围 | 说明 |
|---|---|---|
| P0 最小能力 | 新建地点；查看地点；编辑地点最小字段；归档 / 软删除；可被 Campaign / Session / Log 引用 | 字段至少包括 `name`、`location_type`、`parent_location_id` 可空、`description`、`current_status`、`danger_level`、`is_known_to_players`、`notes`、`archived_at`、`deleted_at`。 |
| P1 完整能力 | 地点列表筛选；父子地点树；循环父级校验；关联 NPC / Quest；地点状态变化写入 CampaignLog；AI 地点草稿采纳 | 这是完整地点资料库体验，阻塞 V0.1 Final，不阻塞 Alpha。 |
| P2 延后能力 | 地点关系图；地图化展示；批量导入；地点模板；复杂标签；自动路径 / 距离 / 战斗区域建模 | 不进入 V0.1 阻塞范围。 |

P0 地点可以只满足“起始据点、交易地点、战斗区域、任务地点”的手动记录。  
不要扩展成地图系统或 VTT。

---

### 2.4 Quest 优先级修订

| 优先级 | 能力范围 | 说明 |
|---|---|---|
| P0 最小能力 | 新建任务；查看任务；编辑任务最小字段；修改基础任务状态；归档 / 软删除；可被日志引用 | 字段至少包括 `title`、`quest_status`、`objective_text`、`giver_npc_id` 可空、`location_id` 可空、`reward_text`、`notes`、`archived_at`、`deleted_at`。 |
| P1 完整能力 | 任务列表筛选；目标子项；线索；后果；奖励记录；关联多个 NPC / Location；任务状态变化写入 CampaignLog；AI 任务钩子采纳；状态变更候选应用 | 这是完整任务资料库体验，阻塞 V0.1 Final，不阻塞 Alpha。 |
| P2 延后能力 | 任务链；复杂依赖；批量导入；任务模板；自动任务推演；任务关系图；大型剧情管理 | 不进入 V0.1 阻塞范围。 |

Alpha 阶段不要求任务系统复杂。  
但至少要能记录“当前有什么任务、状态是什么、谁给的、在哪里、奖励是什么”。

---

## 四、修订 3：DiceRoll 新增字段

### 3.1 修订原因

原 `dice_rolls` 已经包含核心复盘字段：

```text
raw_rolls
selected_roll
dropped_rolls
modifier_breakdown
total
advantage_state
actor_type / actor_id
target_type / target_id
dc
target_ac
system_hint_result
dm_ruling_result
dm_ruling_note
```

这些字段保留。  
本补丁为支持 AI 总结、日志搜索、QA 复盘和 Defiance in Phlan 结构化测试，新增 6 个字段：

```text
ability_key
skill_key
saving_throw_ability
damage_type
is_critical
parent_roll_id
```

---

### 3.2 dice_rolls 新增字段表

| 字段名 | 中文名 | 数据类型建议 | 是否必填 | 默认值 | 是否索引 | 适用 roll_type | 是否进入 CampaignLog | 说明 |
|---|---|---|---:|---|---:|---|---:|---|
| ability_key | 属性键 | ability_key enum / string null | 否 | null | 是 | ability_check / skill_check / tool_check / non_standard_action | 是 | 用于记录本次检定实际使用的属性。枚举：`str` / `dex` / `con` / `int` / `wis` / `cha`。技能检定也应保存其实际关联属性，便于之后搜索“所有 CHA 检定”。 |
| skill_key | 技能键 | skill_key enum / string null | 否 | null | 是 | skill_check / non_standard_action | 是 | 用于搜索“所有察觉检定 / 欺瞒检定 / 巧手检定”等。非技能投骰保持 null。 |
| saving_throw_ability | 豁免属性 | ability_key enum / string null | 否 | null | 是 | saving_throw / concentration_save / death_save | 是 | 普通豁免保存对应属性；专注豁免默认 `con`，可由 DM 覆盖。死亡豁免裁决为 **null**，不使用特殊 ability 标记，因为死亡豁免不是六维属性豁免，`roll_type=death_save` 已足够区分。 |
| damage_type | 伤害类型 | string null | 否 | null | 是 | damage | 是 | 如 `slashing`、`piercing`、`bludgeoning`、`fire`、`cold`、`poison`、`force`、`necrotic` 等。V0.1 只记录和搜索，不自动处理抗性、免疫、易伤。 |
| is_critical | 是否暴击 | boolean | 是 | false | 是 | attack / damage | 是 | 只作为提示和记录，不自动强制执行暴击规则。攻击骰可记录自然 20 或 DM 判定暴击；伤害骰可记录其是否属于暴击伤害。 |
| parent_roll_id | 父级投骰ID | string uuid/cuid null | 否 | null | 是 | damage / custom follow-up | 是 | 自关联外键，指向 `dice_rolls.id`，主要用于把伤害骰关联到前一条攻击骰。Prisma onDelete 建议 `SetNull`。 |

---

### 3.3 Prisma / SQLite 关系建议

建议在 Prisma 中建自关联：

```prisma
model DiceRoll {
  id             String     @id @default(cuid())
  parent_roll_id String?
  parent_roll   DiceRoll?  @relation("RollParent", fields: [parent_roll_id], references: [id], onDelete: SetNull)
  child_rolls   DiceRoll[] @relation("RollParent")
}
```

SQLite 层面允许 `parent_roll_id` 为空。  
如果父级攻击骰被软删除，不应物理删除伤害骰；如果物理清理异常数据，`onDelete` 使用 `SetNull`，避免历史记录断裂导致整条伤害记录丢失。

---

### 3.4 parent_roll_id 循环引用风险

`parent_roll_id` 是自关联字段，理论上存在循环引用风险，例如：

```text
A.parent_roll_id = B
B.parent_roll_id = A
```

或者：

```text
A.parent_roll_id = A
```

V0.1 不做复杂图结构，因此必须由 service 层限制。

### 3.5 service 层防护规则

Claude Code 必须在 `diceRollService` 或等价 service 层做以下校验：

1. `parent_roll_id` 不得等于当前 `dice_rolls.id`。
2. `parent_roll_id` 指向的记录必须存在。
3. `parent_roll_id` 指向的记录必须属于同一个 `campaign_id`。
4. 如果当前记录有 `session_id`，父级记录也应属于同一个 `session_id`；若父级 `session_id` 为空，允许但写 warning。
5. V0.1 推荐限制：`roll_type=damage` 的 `parent_roll_id` 只能指向 `roll_type=attack`。
6. V0.1 不允许 damage → damage → damage 的链式父子关系。
7. V0.1 不允许修改已有攻击骰的 `parent_roll_id` 指向其子伤害骰。
8. 批量导入时，如果 `parent_roll_id` 找不到，导入该字段置 null，并在 import warning 中记录。

### 3.6 attack roll 与 damage roll 推荐关联方式

推荐流程：

```text
1. 创建攻击骰 dice_rolls：
   roll_type = attack
   actor_type / actor_id = 攻击者
   target_type / target_id = 目标
   target_ac = 目标 AC
   is_critical = 系统提示或 DM 裁定结果
   dm_ruling_result = hit / failure / custom_ruling 等

2. DM 确认命中后，创建伤害骰 dice_rolls：
   roll_type = damage
   parent_roll_id = 上一步 attack roll id
   actor_type / actor_id = 同攻击者
   target_type / target_id = 同目标
   damage_type = 本次伤害类型
   is_critical = 是否继承攻击骰暴击裁定
   total = 伤害骰总值

3. DM 确认是否扣血：
   不由 damage roll 自动扣血。
   扣血通过 combat_participants / character_stats / encounter_creatures 的 HP 修改流程完成。
   HP old/new 值必须写入 CampaignLog，必要时生成 state_change_candidate。
```

### 3.7 与 CampaignLog 的关系

新增字段必须进入投骰日志摘要。  
日志展示建议：

```text
技能检定：DEX / Sleight of Hand，1d20+5，raw=[14]，total=19，DC=10，DM裁定=success。
攻击骰：1d20+4，raw=[20]，total=24，target_ac=12，is_critical=true，DM裁定=hit。
伤害骰：parent_roll_id=attack_xxx，damage_type=slashing，1d8+3，raw=[6]，total=9。
```

CampaignLog 不需要复制所有 JSON 细节，但必须能通过 `related_dice_roll_id` 或 `related_ids` 找回完整 `dice_rolls` 记录。

---

## 五、修订 4：canon_status 命名修订

### 4.1 裁决

**选择方案 A：删除正式表中的 `canon_status`。**

具体修订：

```text
npcs 删除 canon_status
locations 删除 canon_status
quests 删除 canon_status
```

### 4.2 选择方案 A 的理由

方案 A 更符合 V0.1 简单优先原则，理由如下：

1. 正式表中的对象一旦存在，就应该视为正式记录。
2. `draft` / `pending` / `rejected` 只应该出现在 `ai_drafts` 或 `state_change_candidates`。
3. `canon_status` 容易让 Claude Code 误把正式对象表当成草稿池。
4. 生命周期已经可以通过 `archived_at` / `deleted_at` 表达，不需要重复的 `record_status`。
5. 业务状态已经由专门字段表达，例如：
   - NPC 生死：`alive_status`
   - NPC 态度：`attitude`
   - Location 当前状态：`current_status`
   - Quest 状态：`quest_status`
6. 减少状态枚举数量，降低 Prisma / service / UI 解释成本。

### 4.3 npcs 表修订

删除字段：

| 表名 | 删除字段 | 原因 |
|---|---|---|
| npcs | canon_status | 正式 NPC 表不应出现 draft / pending / rejected 状态。AI 草稿状态只属于 `ai_drafts.draft_status`。 |

NPC 状态表达方式修订为：

| 状态类型 | 使用字段 |
|---|---|
| 生命周期 | `archived_at` / `deleted_at` |
| 生死状态 | `alive_status` |
| 态度状态 | `attitude` |
| 来源追溯 | `source_type` / `source_reference` / 可选 `created_from_draft_id` |
| AI 草稿状态 | 只在 `ai_drafts.draft_status` |
| AI 状态候选 | 只在 `state_change_candidates.status` |

### 4.4 locations 表修订

删除字段：

| 表名 | 删除字段 | 原因 |
|---|---|---|
| locations | canon_status | 正式 Location 表不应出现 draft / pending / rejected 状态。地点草稿只存在于 `ai_drafts`。 |

Location 状态表达方式修订为：

| 状态类型 | 使用字段 |
|---|---|
| 生命周期 | `archived_at` / `deleted_at` |
| 当前地点状态 | `current_status` |
| 危险等级 | `danger_level` |
| 玩家是否已知 | `is_known_to_players` |
| 来源追溯 | `source_type` / `source_reference` / 可选 `created_from_draft_id` |
| AI 草稿状态 | 只在 `ai_drafts.draft_status` |
| AI 状态候选 | 只在 `state_change_candidates.status` |

### 4.5 quests 表修订

删除字段：

| 表名 | 删除字段 | 原因 |
|---|---|---|
| quests | canon_status | 正式 Quest 表不应出现 draft / pending / rejected 状态。任务草稿只存在于 `ai_drafts`。 |

Quest 状态表达方式修订为：

| 状态类型 | 使用字段 |
|---|---|
| 生命周期 | `archived_at` / `deleted_at` |
| 任务进度 | `quest_status` |
| 奖励状态 | `rewards` 或 `reward_text` |
| 来源追溯 | `source_type` / `source_reference` / 可选 `created_from_draft_id` |
| AI 草稿状态 | 只在 `ai_drafts.draft_status` |
| AI 状态候选 | 只在 `state_change_candidates.status` |

### 4.6 对 draft_status 枚举的修订

`draft_status` 只能用于：

```text
ai_drafts.draft_status
```

不得用于：

```text
npcs
locations
quests
characters
campaign_logs
combats
rule_entries
```

### 4.7 对 state_change_candidates.status 的修订

`state_change_candidates.status` 只表示候选状态，不表示正式对象状态。

建议枚举：

```text
pending
confirmed
rejected
applied
archived
```

其中：

| 状态 | 含义 |
|---|---|
| pending | 等待 Richard 审核 |
| confirmed | Richard 已确认候选内容 |
| rejected | Richard 拒绝候选 |
| applied | 已由普通 service 层写入正式表 |
| archived | 候选记录归档 |

`applied` 后，正式表只保存最终字段值，不保存 `draft/pending/rejected` 之类草稿状态。

---

## 六、给 Claude Code 的实现约束补充

Claude Code 在实现 SQLite / Prisma schema 和 service 层时，必须增加以下约束：

### 6.1 Schema 范围

```text
Prisma schema v0.1.0 必须包含 P0 + P1 表。
```

也就是说，至少包含：

```text
campaigns
sessions
characters
character_stats
skill_proficiencies
saving_throw_proficiencies
dice_rolls
campaign_logs
ai_drafts
backups
npcs
locations
quests
combats
combat_participants
encounter_creatures
rule_entries
state_change_candidates
rewards
```

P2 表默认延后：

```text
inventory_items
spell_resources
world_state_summaries
rule_collections
favorite_rules
export_records
import_records
```

除非 Claude Code 判断提前建空表能显著降低迁移成本，否则不要提前实现 P2 功能。

### 6.2 Alpha UI/API 范围

Alpha UI/API 可以只实现 P0 最小能力：

```text
战役
Session
角色
角色数值
技能/豁免
骰子
CampaignLog
AI 草稿最小确认机制
备份/导出最小能力
NPC 最小手动 CRUD
Location 最小手动 CRUD
Quest 最小手动 CRUD
```

P1 表先建，不代表 P1 功能全部完成。

### 6.3 AI 草稿隔离

正式 NPC / Location / Quest 表不得出现：

```text
canon_status
draft_status
draft
pending
rejected
```

AI 草稿状态只能在：

```text
ai_drafts.draft_status
```

AI 状态变更候选状态只能在：

```text
state_change_candidates.status
```

AI 采纳后的正式写入必须由普通 service 层完成，并写入 CampaignLog。

### 6.4 dice_rolls 必须补充字段

`dice_rolls` 必须补充：

```text
ability_key
skill_key
saving_throw_ability
damage_type
is_critical
parent_roll_id
```

其中：

```text
ability_key              nullable
skill_key                nullable
saving_throw_ability     nullable
damage_type              nullable
is_critical              default false
parent_roll_id           nullable, self relation, onDelete SetNull
```

### 6.5 parent_roll_id 防护

service 层必须禁止：

```text
parent_roll_id = self.id
damage roll 指向不存在的 parent roll
damage roll 指向其他 campaign 的 parent roll
damage roll 指向不兼容 session 的 parent roll
damage roll 指向非 attack roll
damage → damage 链式关联
循环 parent 结构
```

推荐规则：

```text
roll_type=damage 时，parent_roll_id 只能指向 roll_type=attack。
其他 roll_type 默认 parent_roll_id=null。
```

### 6.6 NPC / Location / Quest Alpha 闭环

NPC / Location / Quest 的最小手动 CRUD 是 Alpha 闭环的一部分。  
不能因为原数据模型文档中标了 P1，就把这三类对象完全延后到 Beta。

Alpha 至少要能做到：

```text
新建
查看
编辑最小字段
归档 / 软删除
被 CampaignLog 引用
被 Session 或 Campaign 当前状态引用
```

### 6.7 不得扩大 V0.1

本补丁不允许引入：

```text
完整怪物库
完整法术库
完整规则引擎
完整 AI DM
多人在线
账号系统
云同步
完整 VTT
地图格子
战雾
自动规则裁判
自动剧情推进
```

---

## 七、最终裁决

### 7.1 本补丁合并后是否可以进入 AI 架构 AI 阶段

**可以进入。**

AI 架构 AI 应以以下数据边界为准：

1. 正式对象表是正式事实。
2. AI 只写 `ai_drafts` 和 `state_change_candidates`。
3. `canon_status` 不再存在于 NPC / Location / Quest。
4. `dice_rolls` 新字段必须用于 AI 总结、日志搜索与 QA 复盘。
5. P0 / P1 建表一次完成，但 Alpha UI/API 只做 P0 最小闭环。

### 7.2 原数据模型文档哪些内容以本补丁为准

以下内容以本补丁为准：

| 原文档内容 | 修订后裁决 |
|---|---|
| “P0 表第一阶段实现，P1 表后续实现” | Schema v0.1.0 一次性建立 P0 + P1 表；Alpha UI/API 只实现 P0 最小能力。 |
| `npcs` / `locations` / `quests` 标为 P1 | 表结构仍建立；最小手动 CRUD 属于 P0 Alpha；完整资料库体验属于 P1。 |
| `dice_rolls` 字段表 | 补充 `ability_key`、`skill_key`、`saving_throw_ability`、`damage_type`、`is_critical`、`parent_roll_id`。 |
| `npcs` / `locations` / `quests` 中的 `canon_status` | 删除。正式表不使用 `canon_status`，也不复用 `draft_status`。 |
| AI 草稿与正式对象状态 | 草稿状态只在 `ai_drafts`；候选状态只在 `state_change_candidates`；正式对象通过业务字段 + archived_at/deleted_at 表达状态。 |

### 7.3 是否需要重新生成完整数据模型文档

**不需要重新生成完整数据模型文档。**

建议做法：

```text
保留原《DND跑团程序 V0.1 数据模型与存档结构文档》
+
合并本《DND跑团程序 V0.1 数据模型修订补丁 v0.1.1》
```

交给 Claude Code 时，应同时提供原文档与本补丁。  
若两者冲突，以本补丁为准。

---

## 八、补丁合并摘要

本补丁合并后，数据模型阶段最终状态如下：

```text
数据管理阶段：通过
是否进入 AI 架构 AI：允许
是否打回产品经理：否
是否打回规则档案 AI：否
是否重写数据模型：否
是否扩大 V0.1 范围：否
```

核心修订：

```text
1. Schema v0.1.0 一次性建 P0 + P1 表。
2. NPC / Location / Quest 最小手动 CRUD 纳入 Alpha。
3. dice_rolls 补充 6 个关键检索和关联字段。
4. 删除正式表 canon_status，避免 AI 草稿状态污染正式对象。
```
