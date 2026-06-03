# DND跑团程序 V0.1 数据模型与存档结构文档

文档版本：0.1.0-data-model  
Schema Version：0.1.0  
建议 App Version：0.1.0  
输出角色：数据管理 AI  
适用阶段：交付 Claude Code 进行 SQLite / Prisma 建模  
生成时间：2026-06-03T09:10:29.953445+00:00


> 本文档只设计 V0.1 的数据底座，不扩张为完整规则引擎、完整 AI DM、多人在线、完整 VTT、完整怪物库或完整法术库。Defiance in Phlan 仅作为结构化测试参考，不内置原文。


# 一、数据管理总判断


## 1. 是否足以进入技术建模

**结论：足以进入技术建模。**

当前 PRD、v0.1.1 修订补丁、规则边界文件已经把 V0.1 的关键数据边界说清楚：Campaign 是根节点，Session 是 P0，CampaignLog 是关键跑团事实记录，AI 输出进入 AIDraft，状态变更进入 StateChangeCandidate，所有正式状态由 Richard / DM 确认后写入。

## 2. 是否需要退回产品经理 / 规则档案 AI 修改

**不需要退回。**

只需要在开发实现阶段严格执行本文的数据约束。如果后续有人要求把完整规则引擎、完整怪物库、完整 AI DM、2014/2024 自动混算、自动扣血/自动状态执行放入 V0.1，必须退回制作人 AI 重新裁决。

## 3. 本阶段最大数据风险

**最大风险：日志、当前状态、AI 草稿、状态变更候选混在一起。**

一旦混合，系统短期看似能用，跑几次 Session 后会出现：NPC 生死不一致、任务状态互相冲突、AI 草稿被当成事实、骰子结果不可复盘、导入恢复无法判断权威状态。

## 4. 是否允许进入 AI 架构 AI 阶段

**允许进入。**

前提是 AI 架构 AI 必须接受以下硬边界：AI 只能读取正式数据与上下文快照，输出写入 `ai_drafts`；AI 提取的变化写入 `state_change_candidates`；AI 不得直接写入 `characters`、`character_stats`、`npcs`、`locations`、`quests`、`rule_entries`、`combats` 等正式表。


# 二、数据设计总原则

| 序号 | 原则 | 落地要求 |
| --- | --- | --- |
| 1 | Campaign 是根节点 | 所有战役内实体必须能追溯到 campaign_id。 |
| 2 | Session 是 P0 | 所有跑团事实应尽量关联 session_id；无 active session 时允许为空但 UI 必须提示。 |
| 3 | 日志不是当前状态 | CampaignLog 记录发生过什么；CharacterStats/NPC/Location/Quest 记录现在是什么。 |
| 4 | AI 草稿不是正式事实 | AIDraft confirmed 前不能作为世界事实。 |
| 5 | 状态变更候选不是正式状态 | StateChangeCandidate 只是待确认 patch，不自动应用。 |
| 6 | 骰子必须保存原始骰面 | dice_rolls 保存 raw_rolls、selected_roll、modifier_breakdown、total、DM 裁定。 |
| 7 | 核心对象必须唯一 ID | 所有对象用 string uuid/cuid，不依赖名称唯一。 |
| 8 | 核心对象软删除/归档 | 核心表使用 archived_at/deleted_at；不硬删除历史对象。 |
| 9 | 导出必须带版本元数据 | 所有导出包含 appVersion、schemaVersion、exportedAt。 |
| 10 | 重大操作前备份 | 导入、恢复、批量删除、重大迁移前必须创建 backups 记录和文件。 |
| 11 | 支持迁移但不过度抽象 | 预留 schema_version、ruleset_id、source_type，但不做泛化宇宙数据库。 |
| 12 | 核心字段结构化 | 复杂描述、规则例外、怪物特性、法术效果放 notes/text，避免 V0.1 膨胀。 |


# 三、数据库实体总表

| 表名 | 优先级 | 用途 | 取舍说明 |
| --- | --- | --- | --- |
| campaigns | P0 | 战役根节点 | 必须第一阶段实现。 |
| sessions | P0 | 跑团场次 | P0；日志、骰子、战斗、AI 草稿尽量关联。 |
| characters | P0 | 玩家角色基础信息 | P0。 |
| character_stats | P0 | 角色当前状态与核心数值 | P0。 |
| skill_proficiencies | P0 | 技能熟练项 | P0。 |
| saving_throw_proficiencies | P0 | 豁免熟练项 | P0。 |
| dice_rolls | P0 | 投骰记录 | 使用 dice_rolls，不使用 dice_roll_logs，命名更适合 Prisma。 |
| campaign_logs | P0 | 战役历史日志 | P0。 |
| ai_drafts | P0 | AI 草稿隔离区 | P0。 |
| backups | P0 | 备份元数据 | P0。 |
| npcs | P1 | NPC 基础档案 | 表结构可先建；完整 UI/流程 P1。 |
| locations | P1 | 地点基础档案 | 表结构可先建；完整 UI/流程 P1。 |
| quests | P1 | 任务状态 | 表结构可先建；完整 UI/流程 P1。 |
| combats | P1 | 轻量战斗 | 不做地图/VTT。 |
| combat_participants | P1 | 战斗参战者 | 保存战斗快照。 |
| encounter_creatures | P1 | 手动遭遇单位 | 不是怪物库。 |
| rule_entries | P1 | 规则条目/房规/临时裁定 | AI 解释必须基于此表。 |
| state_change_candidates | P1 | 状态变更候选 | AI 总结输出候选，不直接应用。 |
| rewards | P1 | 奖励记录 | 金币、药水、XP、downtime、renown。 |
| inventory_items | P2 | 结构化物品 | V0.1 可先用 character.inventory_text/reward_text。 |
| spell_resources | P2 | 法术位/施法资源 | 资源记录，不是法术库。 |
| world_state_summaries | P2 | 世界摘要 | AI 优化读取；P0/P1 可先从日志和正式对象读取。 |
| rule_collections | P2 | 规则集合 | 常用规则集合。 |
| favorite_rules | P2 | 规则收藏 | 可选收藏关系。 |
| export_records | P2 | 导出记录 | 审计用途。 |
| import_records | P2 | 导入记录 | 审计用途。 |


## 命名取舍

1. 使用 `dice_rolls`，不使用 `dice_roll_logs`。理由：投骰本身是实体，日志只是它的历史叙述，避免把骰子和 CampaignLog 混淆。
2. 使用 `campaign_logs`，不使用 `logs`。理由：避免与系统日志、开发日志混淆。
3. 使用 `state_change_candidates`，不合并进 `ai_drafts`。理由：AI 草稿是文本/结构化输出，候选变更是可审查的状态 patch，二者生命周期不同。
4. 使用 `encounter_creatures`，不叫 `monsters`。理由：P1 是手动临时单位，不是怪物图鉴。
5. 枚举值数据库内统一使用 lowercase snake_case；显示层可展示 `SRD`、`DND 5e` 等大写名称。


# 四、每张表的字段设计


说明：以下表格直接面向 SQLite / Prisma。SQLite 层面可用 `TEXT` 存储枚举，Prisma 层可建 enum；JSON 字段在 SQLite 中建议使用 `Json` 或 `TEXT + JSON.parse`，由 service 层校验 schema。



## campaigns

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | 战役ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | 战役根节点。 |
| name | 战役名称 | string | 是 | 空 | 否 | 是 |  | 是 | 否 | 创建/关键修改 | 允许重名，但 UI 应显示 ID 或备注区分。 |
| description | 战役简介 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 不承载当前世界状态。 |
| status | 战役状态 | campaign_status | 是 | active | 否 | 是 |  | 是 | 是 | 是 | active/archived/deleted。 |
| ruleset_id | 规则集ID | string | 是 | DND_5E_2014_BASE | 否 | 是 |  | 是 | 否 | 重大修改 | 战役级规则基线。 |
| ruleset_name | 规则集名称 | string | 否 | DND 5e 2014 Base | 否 | 否 |  | 是 | 否 | 否 | 展示用。 |
| ruleset_family | 规则家族 | string | 是 | DND_5E | 否 | 是 |  | 否 | 否 | 否 | 预留 2024/SRD 5.2.1，但 V0.1 不混算。 |
| ruleset_version | 规则版本 | string | 是 | 2014 | 否 | 是 |  | 否 | 否 | 否 | 默认 2014。 |
| srd_version | SRD版本 | string/null | 否 | SRD_5.1 | 否 | 是 |  | 是 | 否 | 否 | 只作为来源标识，不代表完整内置规则库。 |
| ruleset_note | 规则备注 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 重大修改 | 房规与混合规则说明。 |
| current_session_id | 当前Session | string uuid/null | 否 | null | 否 | 是 | sessions.id | 是 | 否 | 是 | 当前 active session 快捷引用。 |
| current_location_id | 当前队伍地点 | string uuid/null | 否 | null | 否 | 是 | locations.id | 是 | 否 | 是 | 可为空。 |
| current_game_time | 游戏内时间 | string/null | 否 | null | 否 | 否 |  | 是 | 否 | 是 | 不做完整时间线。 |
| dm_notes | DM备注 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 普通修改不污染日志。 |
| schema_version | 结构版本 | string | 是 | 0.1.0 | 否 | 否 |  | 否 | 否 | 否 | 导入/迁移使用。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统生成。 |
| updated_at | 更新时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统更新。 |
| archived_at | 归档时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 归档战役时写入。 |
| deleted_at | 软删除时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 不物理删除。 |


## sessions

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | Session ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | 跑团场次根节点。 |
| campaign_id | 所属战役 | string uuid/cuid | 是 | 当前战役 | 否 | 是 | campaigns.id | 否 | 否 | 否 | Campaign 1:N Session。 |
| title | Session标题 | string | 是 | 未命名 Session | 否 | 是 |  | 是 | 否 | 开始/结束/关键修改 | 用于 Mission 或日期。 |
| session_index | Session序号 | integer | 是 | 自动递增 | 否 | 是 |  | 是 | 否 | 关键修改 | 同一战役内建议唯一，可手动修正。 |
| status | Session状态 | session_status | 是 | planned | 否 | 是 |  | 是 | 否 | 是 | planned/active/ended。 |
| started_at | 开始时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 否 | 是 | 开始 Session 时写入。 |
| ended_at | 结束时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 否 | 是 | 结束 Session 时写入。 |
| current_location_id | 本场地点 | string uuid/null | 否 | null | 否 | 是 | locations.id | 是 | 否 | 是 | 默认同步当前地点，可为空。 |
| summary | 确认后的Session摘要 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | AI总结确认后写入 | AI 草稿确认后写入，不直接由 AI 写正式字段。 |
| notes | Session备注 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 普通编辑不进入 CampaignLog。 |
| schema_version | 结构版本 | string | 是 | 0.1.0 | 否 | 否 |  | 否 | 否 | 否 | 用于迁移。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统生成。 |
| updated_at | 更新时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统更新。 |
| archived_at | 归档时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 归档时写入。 |
| deleted_at | 软删除时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 软删除。 |


## characters

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | 角色ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | 玩家角色基础身份。 |
| campaign_id | 所属战役 | string uuid/cuid | 是 | 当前战役 | 否 | 是 | campaigns.id | 否 | 否 | 否 | 必须绑定战役。 |
| ruleset_id | 规则集ID | string | 是 | campaign.ruleset_id | 否 | 是 |  | 是 | 否 | 重大修改 | 角色使用的规则基线。 |
| source_type | 来源类型 | source_type | 是 | manual | 否 | 是 |  | 是 | 否 | 否 | manual/imported/scenario_summary 等。 |
| source_reference | 来源引用 | string/null | 否 | null | 否 | 否 |  | 是 | 否 | 否 | 预设角色或导入来源。 |
| name | 角色名 | string | 是 | 空 | 否 | 是 |  | 是 | 否 | 创建/归档/关键修改 | 角色同名允许，但 ID 区分。 |
| player_name | 玩家名 | string/null | 否 | null | 否 | 是 |  | 是 | 否 | 否 | Richard 自用可空。 |
| race_or_species | 种族/物种 | string/null | 否 | null | 否 | 是 |  | 是 | 否 | 关键修改 | V0.1 兼容 2014 race 和未来 species。 |
| class_name | 职业 | string/null | 否 | null | 否 | 是 |  | 是 | 否 | 关键修改 | 不做完整职业系统。 |
| subclass_name | 子职业 | string/null | 否 | null | 否 | 否 |  | 是 | 否 | 否 | 可空。 |
| level | 总等级 | integer | 是 | 1 | 否 | 是 |  | 是 | 否 | 关键修改 | 1-20；熟练加值默认由等级计算。 |
| background | 背景 | string/null | 否 | null | 否 | 否 |  | 是 | 否 | 否 | 文本字段。 |
| alignment | 阵营 | string/null | 否 | null | 否 | 否 |  | 是 | 否 | 否 | 自由文本。 |
| status | 角色状态 | character_status | 是 | active | 否 | 是 |  | 是 | 是 | 是 | active/dead/retired/archived/deleted。 |
| inventory_text | 装备/背包文本 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | V0.1 可用文本；结构化背包 P2。 |
| spells_text | 法术文本 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | V0.1 不做完整法术库。 |
| feature_notes | 特性备注 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 职业能力、专长、房规提醒。 |
| manual_override_note | 手动覆盖备注 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 关键修改 | 记录非标准角色来源或裁定。 |
| notes | 备注 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 普通备注。 |
| schema_version | 结构版本 | string | 是 | 0.1.0 | 否 | 否 |  | 否 | 否 | 否 | 迁移使用。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统生成。 |
| updated_at | 更新时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统更新。 |
| archived_at | 归档时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 归档。 |
| deleted_at | 软删除时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 软删除。 |


## character_stats

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | 角色数值ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | 也可用 character_id 作为唯一键；Prisma 用独立 id 更灵活。 |
| campaign_id | 所属战役 | string uuid/cuid | 是 | 当前战役 | 否 | 是 | campaigns.id | 否 | 否 | 否 | 冗余便于查询。 |
| character_id | 角色ID | string uuid/cuid | 是 | 无 | 是 | 是 | characters.id | 否 | 否 | 否 | 每个 Character 一条当前状态。 |
| str_score | 力量值 | integer | 是 | 10 | 否 | 否 |  | 是 | 否 | 关键修改 | 1-30。 |
| dex_score | 敏捷值 | integer | 是 | 10 | 否 | 否 |  | 是 | 否 | 关键修改 | 1-30。 |
| con_score | 体质值 | integer | 是 | 10 | 否 | 否 |  | 是 | 否 | 关键修改 | 1-30。 |
| int_score | 智力值 | integer | 是 | 10 | 否 | 否 |  | 是 | 否 | 关键修改 | 1-30。 |
| wis_score | 感知值 | integer | 是 | 10 | 否 | 否 |  | 是 | 否 | 关键修改 | 1-30。 |
| cha_score | 魅力值 | integer | 是 | 10 | 否 | 否 |  | 是 | 否 | 关键修改 | 1-30。 |
| str_mod | 力量调整值 | integer | 是 | 自动计算 | 否 | 否 |  | 否/可覆盖 | 否 | 覆盖时写入 | 默认 floor((score-10)/2)，可 manual_override。 |
| dex_mod | 敏捷调整值 | integer | 是 | 自动计算 | 否 | 否 |  | 否/可覆盖 | 否 | 覆盖时写入 | 同上。 |
| con_mod | 体质调整值 | integer | 是 | 自动计算 | 否 | 否 |  | 否/可覆盖 | 否 | 覆盖时写入 | 同上。 |
| int_mod | 智力调整值 | integer | 是 | 自动计算 | 否 | 否 |  | 否/可覆盖 | 否 | 覆盖时写入 | 同上。 |
| wis_mod | 感知调整值 | integer | 是 | 自动计算 | 否 | 否 |  | 否/可覆盖 | 否 | 覆盖时写入 | 同上。 |
| cha_mod | 魅力调整值 | integer | 是 | 自动计算 | 否 | 否 |  | 否/可覆盖 | 否 | 覆盖时写入 | 同上。 |
| proficiency_bonus | 熟练加值 | integer | 是 | 按等级计算 | 否 | 否 |  | 否/可覆盖 | 否 | 覆盖时写入 | 等级 1-4 为 +2。 |
| proficiency_bonus_override | 熟练加值覆盖 | integer/null | 否 | null | 否 | 否 |  | 是 | 否 | 是 | 不为空时优先。 |
| proficiency_bonus_source | 熟练加值来源 | string | 是 | level_auto | 否 | 否 |  | 是 | 否 | 否 | level_auto/manual/homebrew。 |
| proficiency_bonus_override_reason | 熟练覆盖原因 | text/null | 否 | null | 否 | 否 |  | 是 | 否 | 是 | 覆盖时必填。 |
| max_hp | 最大HP | integer | 是 | 1 | 否 | 否 |  | 是 | 否 | 是 | 必须大于 0。 |
| current_hp | 当前HP | integer | 是 | max_hp | 否 | 是 |  | 是 | 否 | 是 | 不得小于 0；HP变化必须留痕。 |
| temporary_hp | 临时HP | integer | 是 | 0 | 否 | 否 |  | 是 | 否 | 是 | 不并入 current_hp。 |
| armor_class | 护甲等级 | integer | 是 | 10 | 否 | 否 |  | 是 | 否 | 关键修改 | V0.1 默认手动。 |
| base_ac_formula | AC公式备注 | string/null | 否 | null | 否 | 否 |  | 是 | 否 | 否 | 预留。 |
| initiative_bonus | 先攻加值 | integer | 是 | dex_mod | 否 | 否 |  | 是 | 否 | 关键修改 | 可手动修正。 |
| speed | 速度 | integer | 是 | 30 | 否 | 否 |  | 是 | 否 | 关键修改 | 单位 ft。 |
| condition_keys | 当前状态标签 | json array | 否 | [] | 否 | 否 |  | 是 | 否 | 是 | V0.1 不建 condition_instances；仅记录标签。 |
| condition_notes | 状态备注 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 是 | 添加/移除状态写日志。 |
| death_save_success_count | 死亡豁免成功数 | integer | 是 | 0 | 否 | 否 |  | 是 | 否 | 是 | 0-3。 |
| death_save_failure_count | 死亡豁免失败数 | integer | 是 | 0 | 否 | 否 |  | 是 | 否 | 是 | 0-3。 |
| is_stable | 是否稳定 | boolean | 是 | false | 否 | 是 |  | 是 | 否 | 是 | DM 确认。 |
| is_dead | 是否死亡 | boolean | 是 | false | 否 | 是 |  | 是 | 否 | 是 | DM 确认。 |
| schema_version | 结构版本 | string | 是 | 0.1.0 | 否 | 否 |  | 否 | 否 | 否 | 迁移使用。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统生成。 |
| updated_at | 更新时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统更新。 |


## skill_proficiencies

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | 技能熟练ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | 每角色每技能一条。 |
| campaign_id | 所属战役 | string uuid/cuid | 是 | 当前战役 | 否 | 是 | campaigns.id | 否 | 否 | 否 | 冗余查询。 |
| character_id | 角色ID | string uuid/cuid | 是 | 无 | 否 | 是 | characters.id | 否 | 否 | 否 | 角色外键。 |
| skill_key | 技能键 | skill_key | 是 | 无 | 否 | 是 |  | 是 | 否 | 关键修改 | 如 perception/stealth/deception。 |
| skill_name | 技能显示名 | string | 是 | 由 skill_key 派生 | 否 | 否 |  | 是 | 否 | 否 | 允许中文 UI。 |
| ability_key | 关联属性 | ability_key | 是 | 按规则默认 | 否 | 是 |  | 是 | 否 | 关键修改 | 可覆盖以支持特殊裁定。 |
| proficiency_state | 熟练状态 | proficiency_state | 是 | none | 否 | 是 |  | 是 | 否 | 关键修改 | none/proficient/expertise/half_proficiency/custom。 |
| custom_bonus | 自定义加值 | integer | 是 | 0 | 否 | 否 |  | 是 | 否 | 关键修改 | 长期自定义加值。 |
| temporary_bonus | 临时加值 | integer | 是 | 0 | 否 | 否 |  | 是 | 否 | 投骰时记录 | 临时加值建议在 dice_rolls 记录。 |
| source_type | 来源类型 | source_type | 是 | manual | 否 | 是 |  | 是 | 否 | 否 | class/background/homebrew 可放 source_note。 |
| source_note | 来源备注 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 技能来源或房规。 |
| manual_override | 是否手动覆盖 | boolean | 是 | false | 否 | 是 |  | 是 | 否 | 是 | 覆盖 final_modifier 时为 true。 |
| manual_override_reason | 覆盖原因 | text/null | 否 | null | 否 | 否 |  | 是 | 否 | 是 | manual_override=true 时必填。 |
| final_modifier_override | 最终加值覆盖 | integer/null | 否 | null | 否 | 否 |  | 是 | 否 | 是 | 为空则运行时计算。 |
| schema_version | 结构版本 | string | 是 | 0.1.0 | 否 | 否 |  | 否 | 否 | 否 | 迁移。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统生成。 |
| updated_at | 更新时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统更新。 |
| deleted_at | 软删除时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 不硬删。 |


## saving_throw_proficiencies

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | 豁免熟练ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | 每角色每属性一条。 |
| campaign_id | 所属战役 | string uuid/cuid | 是 | 当前战役 | 否 | 是 | campaigns.id | 否 | 否 | 否 | 冗余查询。 |
| character_id | 角色ID | string uuid/cuid | 是 | 无 | 否 | 是 | characters.id | 否 | 否 | 否 | 角色。 |
| ability_key | 豁免属性 | ability_key | 是 | 无 | 否 | 是 |  | 是 | 否 | 关键修改 | str/dex/con/int/wis/cha。 |
| proficiency_state | 熟练状态 | proficiency_state | 是 | none | 否 | 是 |  | 是 | 否 | 关键修改 | 通常 none/proficient；预留 expertise/custom。 |
| custom_bonus | 自定义加值 | integer | 是 | 0 | 否 | 否 |  | 是 | 否 | 关键修改 | 长期加值。 |
| source_type | 来源类型 | source_type | 是 | manual | 否 | 是 |  | 是 | 否 | 否 | class/homebrew/imported。 |
| source_note | 来源备注 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 记录来源。 |
| manual_override | 是否手动覆盖 | boolean | 是 | false | 否 | 是 |  | 是 | 否 | 是 | 允许覆盖。 |
| manual_override_reason | 覆盖原因 | text/null | 否 | null | 否 | 否 |  | 是 | 否 | 是 | 覆盖时必填。 |
| final_modifier_override | 最终加值覆盖 | integer/null | 否 | null | 否 | 否 |  | 是 | 否 | 是 | 为空则运行时计算。 |
| schema_version | 结构版本 | string | 是 | 0.1.0 | 否 | 否 |  | 否 | 否 | 否 | 迁移。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统生成。 |
| updated_at | 更新时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统更新。 |
| deleted_at | 软删除时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 软删除。 |


## dice_rolls

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | 投骰ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | 骰子记录不可丢。 |
| campaign_id | 所属战役 | string uuid/cuid | 是 | 当前战役 | 否 | 是 | campaigns.id | 否 | 否 | 否 | 战役。 |
| session_id | 所属Session | string uuid/null | 否 | 当前 active session | 否 | 是 | sessions.id | 是 | 否 | 否 | 尽量关联。 |
| combat_id | 关联战斗 | string uuid/null | 否 | null | 否 | 是 | combats.id | 是 | 否 | 否 | 战斗内攻击/伤害使用。 |
| combat_participant_id | 参战者ID | string uuid/null | 否 | null | 否 | 是 | combat_participants.id | 是 | 否 | 否 | 战斗内行动者。 |
| ruleset_id | 规则集ID | string | 是 | campaign.ruleset_id | 否 | 是 |  | 否 | 否 | 否 | 规则追溯。 |
| roll_type | 投骰类型 | roll_type | 是 | custom | 否 | 是 |  | 是 | 否 | 是 | 投骰必须写日志。 |
| dice_expression | 骰子表达式 | string | 是 | 无 | 否 | 否 |  | 是 | 否 | 是 | 如 1d20+5。 |
| raw_rolls | 原始骰面 | json | 是 | [] | 否 | 否 |  | 否 | 否 | 是 | 必须保存每颗骰子。 |
| selected_roll | 选中骰面 | integer/null | 否 | null | 否 | 否 |  | 否 | 否 | 是 | 优势/劣势时 d20 取值。 |
| dropped_rolls | 舍弃骰面 | json array | 否 | [] | 否 | 否 |  | 否 | 否 | 是 | 优势/劣势被舍弃值。 |
| modifier_breakdown | 修正来源 | json | 是 | {} | 否 | 否 |  | 是 | 否 | 是 | 如 ability/proficiency/temp/manual。 |
| total | 最终总值 | integer | 是 | 0 | 否 | 是 |  | 否 | 否 | 是 | 最终结果。 |
| advantage_state | 优势状态 | advantage_state | 是 | normal | 否 | 是 |  | 是 | 否 | 是 | normal/advantage/disadvantage。 |
| actor_type | 行动者类型 | actor_type/null | 否 | null | 否 | 是 |  | 是 | 否 | 是 | character/npc/encounter_creature/system。 |
| actor_id | 行动者ID | string uuid/null | 否 | null | 否 | 是 | 多态，不硬外键 | 是 | 否 | 是 | 软删除后仍保留历史。 |
| target_type | 目标类型 | target_type/null | 否 | null | 否 | 是 |  | 是 | 否 | 是 | character/npc/encounter_creature/location。 |
| target_id | 目标ID | string uuid/null | 否 | null | 否 | 是 | 多态，不硬外键 | 是 | 否 | 是 | 历史引用。 |
| dc | 难度DC | integer/null | 否 | null | 否 | 否 |  | 是 | 否 | 是 | 可空，不锁死。 |
| target_ac | 目标AC | integer/null | 否 | null | 否 | 否 |  | 是 | 否 | 是 | 攻击骰使用。 |
| system_hint_result | 系统提示结果 | string/null | 否 | null | 否 | 是 |  | 否 | 否 | 是 | hit/miss/success/failure/unknown 等，仅提示。 |
| dm_ruling_result | DM裁定结果 | dm_ruling_result/null | 否 | null | 否 | 是 |  | 是 | 否 | 是 | 裁定必须可记录。 |
| dm_ruling_note | DM裁定备注 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 是 | override 原因。 |
| related_rule_entry_id | 关联规则 | string uuid/null | 否 | null | 否 | 是 | rule_entries.id | 是 | 否 | 是 | 可空。 |
| campaign_log_id | 关联日志 | string uuid/null | 否 | 自动生成后回填 | 否 | 是 | campaign_logs.id | 否 | 否 | 否 | 投骰自动写日志。 |
| reason | 投骰原因 | string/text | 否 | 空 | 否 | 否 |  | 是 | 否 | 是 | 如“欺瞒检定”。 |
| manual_note | 手动备注 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 是 | 补充上下文。 |
| source_type | 来源类型 | source_type | 是 | manual | 否 | 是 |  | 是 | 否 | 否 | manual/system/imported。 |
| schema_version | 结构版本 | string | 是 | 0.1.0 | 否 | 否 |  | 否 | 否 | 否 | 迁移。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 投骰时间。 |
| updated_at | 更新时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | DM 裁定后更新。 |
| deleted_at | 软删除时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 通常不删，只作隐藏。 |


## campaign_logs

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | 日志ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | 历史事实记录。 |
| campaign_id | 所属战役 | string uuid/cuid | 是 | 当前战役 | 否 | 是 | campaigns.id | 否 | 否 | 否 | 战役。 |
| session_id | 所属Session | string uuid/null | 否 | 当前 active session | 否 | 是 | sessions.id | 是 | 否 | 否 | 尽量绑定。 |
| ruleset_id | 规则集ID | string | 是 | campaign.ruleset_id | 否 | 是 |  | 否 | 否 | 否 | 裁定追溯。 |
| log_type | 日志类型 | log_type | 是 | note | 否 | 是 |  | 是 | 否 | 否 | story/combat/check/save 等。 |
| title | 标题 | string/null | 否 | null | 否 | 是 |  | 是 | 否 | 否 | 便于搜索。 |
| content | 正文 | text | 是 | 空 | 否 | 否 |  | 是 | 否 | 否 | 历史描述，可编辑但要留 revision。 |
| event_time | 事件发生时间 | datetime ISO/null | 否 | created_at | 否 | 是 |  | 是 | 否 | 否 | 区别于 created_at。 |
| visibility | 日志可见性 | log_visibility | 是 | dm_only | 否 | 是 |  | 是 | 否 | 否 | dm_only/player_visible/private_note。 |
| source_type | 来源类型 | source_type | 是 | manual | 否 | 是 |  | 是 | 否 | 否 | manual/system/ai_explanation/imported。 |
| created_by | 创建者 | string | 是 | user | 否 | 是 |  | 否 | 否 | 否 | user/system/ai。 |
| is_confirmed | 是否确认 | boolean | 是 | true | 否 | 是 |  | 是 | 否 | 否 | AI 草稿采纳或状态变更候选才是事实。 |
| dm_ruling_result | DM裁定结果 | dm_ruling_result/null | 否 | null | 否 | 是 |  | 是 | 否 | 否 | 裁定日志使用。 |
| dm_ruling_note | DM裁定说明 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 裁定理由。 |
| related_dice_roll_id | 关联投骰 | string uuid/null | 否 | null | 否 | 是 | dice_rolls.id | 是 | 否 | 否 | 单骰快捷字段；多个对象用 relation 表。 |
| related_combat_id | 关联战斗 | string uuid/null | 否 | null | 否 | 是 | combats.id | 是 | 否 | 否 | 战斗事件。 |
| related_ai_draft_id | 关联AI草稿 | string uuid/null | 否 | null | 否 | 是 | ai_drafts.id | 是 | 否 | 否 | 采纳/拒绝事件。 |
| related_rule_entry_id | 关联规则 | string uuid/null | 否 | null | 否 | 是 | rule_entries.id | 是 | 否 | 否 | 临时裁定或规则解释。 |
| related_ids | 关联对象集合 | json array | 否 | [] | 否 | 否 |  | 是 | 否 | 否 | 多态关联快照，如 [{type,id,name_snapshot}]。 |
| revision_history | 修订历史 | json array | 否 | [] | 否 | 否 |  | 否 | 否 | 否 | 日志编辑必须留旧内容、原因、时间。 |
| tags | 标签 | json array | 否 | [] | 否 | 否 |  | 是 | 否 | 否 | 搜索。 |
| schema_version | 结构版本 | string | 是 | 0.1.0 | 否 | 否 |  | 否 | 否 | 否 | 迁移。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 写入时间。 |
| updated_at | 更新时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 编辑时间。 |
| archived_at | 归档时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 不常用。 |
| deleted_at | 软删除时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 日志不硬删。 |


## ai_drafts

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | AI草稿ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | AI 输出隔离区。 |
| campaign_id | 所属战役 | string uuid/cuid | 是 | 当前战役 | 否 | 是 | campaigns.id | 否 | 否 | 否 | 必须绑定。 |
| session_id | 关联Session | string uuid/null | 否 | 当前 active session | 否 | 是 | sessions.id | 是 | 否 | 否 | Session 总结/候选变更使用。 |
| ruleset_id | 规则集ID | string | 是 | campaign.ruleset_id | 否 | 是 |  | 否 | 否 | 否 | 规则解释用。 |
| draft_type | 草稿类型 | draft_type | 是 | custom | 否 | 是 |  | 是 | 否 | 采纳/拒绝时写 | npc/location/quest_hook/session_summary/state_change_candidate/rule_explanation。 |
| draft_status | 草稿状态 | draft_status | 是 | pending | 否 | 是 |  | 是 | 否 | 采纳/拒绝时写 | pending/confirmed/rejected/archived。 |
| input_prompt | 输入提示 | text | 否 | 空 | 否 | 否 |  | 否 | 否 | 否 | 保存用户请求。 |
| context_snapshot | 上下文快照 | json | 是 | {} | 否 | 否 |  | 否 | 否 | 否 | AI 使用的数据快照，保证可复盘。 |
| generated_content | AI原始输出 | json/text | 是 | {} | 否 | 否 |  | 否 | 否 | 否 | 不可覆盖；只追加新版本。 |
| edited_content | 用户编辑内容 | json/text/null | 否 | null | 否 | 否 |  | 是 | 否 | 否 | Richard 修改版。 |
| confirmed_content | 最终确认内容 | json/text/null | 否 | null | 否 | 否 |  | 否 | 否 | 采纳时写 | 写入正式表的依据快照。 |
| target_module | 目标模块 | string/null | 否 | null | 否 | 是 |  | 是 | 否 | 否 | npc/location/quest/session_summary/rule_entry/state_change。 |
| target_object_id | 目标对象ID | string uuid/null | 否 | null | 否 | 是 | 多态，不硬外键 | 是 | 否 | 否 | 修改已有对象时使用。 |
| related_log_ids | 关联日志IDs | json array | 否 | [] | 否 | 否 |  | 是 | 否 | 否 | AI 总结依据。 |
| source_rule_entry_ids | 来源规则IDs | json array | 否 | [] | 否 | 否 |  | 是 | 否 | 否 | 规则解释必须记录。 |
| verification_status | 核验状态 | verified_status | 是 | unverified | 否 | 是 |  | 是 | 否 | 否 | AI 输出默认 unverified。 |
| rejection_reason | 拒绝原因 | text/null | 否 | null | 否 | 否 |  | 是 | 否 | 拒绝时写 | 拒绝也保留。 |
| confirmed_by | 确认人 | string/null | 否 | null | 否 | 是 |  | 否 | 否 | 采纳时写 | 通常 Richard。 |
| confirmed_at | 确认时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 否 | 采纳时写 | 采纳/拒绝可写。 |
| created_by | 创建者 | string | 是 | ai | 否 | 是 |  | 否 | 否 | 否 | AI。 |
| schema_version | 结构版本 | string | 是 | 0.1.0 | 否 | 否 |  | 否 | 否 | 否 | 迁移。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统生成。 |
| updated_at | 更新时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 编辑时更新。 |
| archived_at | 归档时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 归档草稿。 |
| deleted_at | 软删除时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 软删除。 |


## backups

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | 备份ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | 备份元数据表。 |
| backup_type | 备份类型 | backup_type | 是 | manual | 否 | 是 |  | 否 | 否 | 否 | startup/shutdown/manual/pre_import/pre_restore/pre_bulk_delete/daily。 |
| file_path | 文件路径 | string | 是 | 无 | 是 | 是 |  | 否 | 否 | 否 | 本地路径。 |
| file_name | 文件名 | string | 是 | 无 | 是 | 是 |  | 否 | 否 | 否 | 可用于恢复列表。 |
| file_size_bytes | 文件大小 | integer | 是 | 0 | 否 | 否 |  | 否 | 否 | 否 | 用于校验。 |
| checksum_sha256 | SHA256校验 | string | 是 | 无 | 是 | 是 |  | 否 | 否 | 否 | 检测损坏。 |
| app_version | 应用版本 | string | 是 | 0.1.0 | 否 | 是 |  | 否 | 否 | 否 | 备份来源应用版本。 |
| schema_version | 结构版本 | string | 是 | 0.1.0 | 否 | 是 |  | 否 | 否 | 否 | 备份结构版本。 |
| campaign_id | 关联战役 | string uuid/null | 否 | null | 否 | 是 | campaigns.id | 否 | 否 | 否 | 完整数据库备份可为空。 |
| object_counts | 对象数量快照 | json | 是 | {} | 否 | 否 |  | 否 | 否 | 否 | 导入恢复预览。 |
| reason | 备份原因 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 操作备注。 |
| restore_status | 恢复状态 | string | 是 | not_restored | 否 | 是 |  | 否 | 否 | 否 | not_restored/restored/failed。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 备份时间。 |
| updated_at | 更新时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 状态更新。 |


## npcs

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | NPC ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | NPC 基础档案。 |
| campaign_id | 所属战役 | string uuid | 是 | 当前战役 | 否 | 是 | campaigns.id | 否 | 否 | 否 | 战役。 |
| session_id | 首次出现Session | string uuid/null | 否 | 当前 session | 否 | 是 | sessions.id | 是 | 否 | 否 | 可空。 |
| location_id | 当前地点 | string uuid/null | 否 | null | 否 | 是 | locations.id | 是 | 否 | 是 | 地点变化写日志。 |
| ruleset_id | 规则集ID | string | 是 | campaign.ruleset_id | 否 | 是 |  | 否 | 否 | 否 | 规则追溯。 |
| name | NPC名称 | string | 是 | 空 | 否 | 是 |  | 是 | 否 | 创建/关键修改 | 允许重名，ID 区分。 |
| npc_type | NPC类型 | string/null | 否 | null | 否 | 是 |  | 是 | 否 | 否 | merchant/guard/agent/enemy 等。 |
| identity | 身份 | string/null | 否 | null | 否 | 是 |  | 是 | 否 | 关键修改 | 如旅店老板、阵营代理人。 |
| faction | 阵营/组织 | string/null | 否 | null | 否 | 是 |  | 是 | 否 | 关键修改 | 文本，不做阵营系统。 |
| attitude | 对队伍态度 | npc_attitude | 是 | unknown | 否 | 是 |  | 是 | 否 | 是 | 变化必须写日志。 |
| alive_status | 生死状态 | npc_alive_status | 是 | unknown | 否 | 是 |  | 是 | 否 | 是 | 变化必须写日志。 |
| personality | 性格 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 草稿采纳后写入。 |
| goal | 目标 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 动机。 |
| relationships_text | 关系文本 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 关键修改 | V0.1 不做关系图。 |
| player_known_info | 玩家已知信息 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 关键修改 | 可公开信息。 |
| dm_secret | DM秘密 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 只 DM 可见。 |
| source_type | 来源类型 | source_type | 是 | manual | 否 | 是 |  | 是 | 否 | 否 | manual/ai_explanation/scenario_summary/imported。 |
| source_reference | 来源引用 | string/null | 否 | null | 否 | 否 |  | 是 | 否 | 否 | 不内置剧本文本。 |
| canon_status | 正式状态 | draft_status | 是 | confirmed | 否 | 是 |  | 是 | 否 | 采纳时写 | 正式表中通常 confirmed；AI 未确认只能在 ai_drafts。 |
| notes | 备注 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 普通备注。 |
| schema_version | 结构版本 | string | 是 | 0.1.0 | 否 | 否 |  | 否 | 否 | 否 | 迁移。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统生成。 |
| updated_at | 更新时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统更新。 |
| archived_at | 归档时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 归档。 |
| deleted_at | 软删除时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 软删除。 |


## locations

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | 地点ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | 地点档案。 |
| campaign_id | 所属战役 | string uuid | 是 | 当前战役 | 否 | 是 | campaigns.id | 否 | 否 | 否 | 战役。 |
| parent_location_id | 父级地点 | string uuid/null | 否 | null | 否 | 是 | locations.id | 是 | 否 | 关键修改 | 禁止循环引用。 |
| name | 地点名 | string | 是 | 空 | 否 | 是 |  | 是 | 否 | 创建/关键修改 | 允许同名，ID 区分。 |
| location_type | 地点类型 | string | 是 | custom | 否 | 是 |  | 是 | 否 | 关键修改 | city/building/room/dungeon/wilderness 等。 |
| description | 描述 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 静态描述。 |
| current_status | 当前状态 | location_status | 是 | unknown | 否 | 是 |  | 是 | 否 | 是 | 当前状态，不是日志。 |
| danger_level | 危险等级 | danger_level | 是 | unknown | 否 | 是 |  | 是 | 否 | 关键修改 | safe/risky/dangerous/unknown。 |
| is_known_to_players | 玩家是否已知 | boolean | 是 | false | 否 | 是 |  | 是 | 否 | 关键修改 | 信息揭示。 |
| important_npcs | 重要NPC IDs | json array | 否 | [] | 否 | 否 |  | 是 | 否 | 否 | 可冗余；正式关系可通过 npc.location_id 查询。 |
| dm_secret | DM秘密 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 隐藏信息。 |
| source_type | 来源类型 | source_type | 是 | manual | 否 | 是 |  | 是 | 否 | 否 | manual/scenario_summary/ai_explanation/imported。 |
| source_reference | 来源引用 | string/null | 否 | null | 否 | 否 |  | 是 | 否 | 否 | 不复制剧本文本。 |
| canon_status | 正式状态 | draft_status | 是 | confirmed | 否 | 是 |  | 是 | 否 | 采纳时写 | 正式表仅 confirmed。 |
| notes | 备注 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 普通备注。 |
| schema_version | 结构版本 | string | 是 | 0.1.0 | 否 | 否 |  | 否 | 否 | 否 | 迁移。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| updated_at | 更新时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| archived_at | 归档时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 归档。 |
| deleted_at | 软删除时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 软删除。 |


## quests

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | 任务ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | 任务状态。 |
| campaign_id | 所属战役 | string uuid | 是 | 当前战役 | 否 | 是 | campaigns.id | 否 | 否 | 否 | 战役。 |
| session_id | 创建Session | string uuid/null | 否 | 当前 session | 否 | 是 | sessions.id | 是 | 否 | 否 | 可空。 |
| title | 任务标题 | string | 是 | 空 | 否 | 是 |  | 是 | 否 | 创建/关键修改 | 任务名称。 |
| quest_type | 任务类型 | string | 是 | side | 否 | 是 |  | 是 | 否 | 关键修改 | main/side/temporary/custom。 |
| status | 任务状态 | quest_status | 是 | not_started | 否 | 是 |  | 是 | 否 | 是 | 状态变化写日志。 |
| giver_npc_id | 发布NPC | string uuid/null | 否 | null | 否 | 是 | npcs.id | 是 | 否 | 关键修改 | 可空。 |
| location_id | 相关地点 | string uuid/null | 否 | null | 否 | 是 | locations.id | 是 | 否 | 关键修改 | 主地点。 |
| related_npc_ids | 相关NPC IDs | json array | 否 | [] | 否 | 否 |  | 是 | 否 | 否 | 多 NPC 关联。 |
| related_location_ids | 相关地点IDs | json array | 否 | [] | 否 | 否 |  | 是 | 否 | 否 | 多地点关联。 |
| objective | 目标摘要 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 关键修改 | 人类可读。 |
| objectives | 目标列表 | json array | 否 | [] | 否 | 否 |  | 是 | 否 | 是 | 每项有 text/status。 |
| clues_text | 线索 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 关键修改 | 调查流程。 |
| reward_text | 奖励摘要 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 奖励发放时写 | 正式奖励建议进入 rewards。 |
| consequence_text | 后果 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 关键修改 | 任务后果。 |
| dm_notes | DM备注 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 普通备注。 |
| source_type | 来源类型 | source_type | 是 | manual | 否 | 是 |  | 是 | 否 | 否 | manual/ai_explanation/scenario_summary/imported。 |
| canon_status | 正式状态 | draft_status | 是 | confirmed | 否 | 是 |  | 是 | 否 | 采纳时写 | AI 草稿未确认不进入正式任务。 |
| schema_version | 结构版本 | string | 是 | 0.1.0 | 否 | 否 |  | 否 | 否 | 否 | 迁移。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| updated_at | 更新时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| archived_at | 归档时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 归档。 |
| deleted_at | 软删除时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 软删除。 |


## combats

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | 战斗ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | 轻量战斗。 |
| campaign_id | 所属战役 | string uuid | 是 | 当前战役 | 否 | 是 | campaigns.id | 否 | 否 | 否 | 战役。 |
| session_id | 所属Session | string uuid/null | 否 | 当前 active session | 否 | 是 | sessions.id | 是 | 否 | 否 | 允许 null，但 UI 应提示。 |
| location_id | 战斗地点 | string uuid/null | 否 | null | 否 | 是 | locations.id | 是 | 否 | 战斗开始/结束写 | 可空。 |
| name | 战斗名称 | string | 是 | 未命名战斗 | 否 | 是 |  | 是 | 否 | 战斗开始写 | 如谷仓伏击测试。 |
| status | 战斗状态 | combat_status | 是 | active | 否 | 是 |  | 是 | 否 | 是 | active/ended/archived。 |
| round_number | 当前轮数 | integer | 是 | 1 | 否 | 是 |  | 是 | 否 | 回合推进可写 | 当前轮。 |
| turn_index | 当前回合序号 | integer | 是 | 0 | 否 | 否 |  | 是 | 否 | 回合推进可写 | initiative_order 索引。 |
| current_turn_participant_id | 当前行动者 | string uuid/null | 否 | null | 否 | 是 | combat_participants.id | 是 | 否 | 回合推进可写 | 当前行动者。 |
| initiative_order | 先攻顺序 | json array | 否 | [] | 否 | 否 |  | 是 | 否 | 先攻调整写 | participant_id 顺序。 |
| summary | 战斗摘要 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 战斗结束写 | 结束后可由 AI 草稿确认写入。 |
| started_at | 开始时间 | datetime ISO/null | 否 | now() | 否 | 是 |  | 否 | 否 | 战斗开始写 | 战斗开始。 |
| ended_at | 结束时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 否 | 战斗结束写 | 战斗结束。 |
| notes | 战斗备注 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 不做地图。 |
| schema_version | 结构版本 | string | 是 | 0.1.0 | 否 | 否 |  | 否 | 否 | 否 | 迁移。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| updated_at | 更新时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| archived_at | 归档时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 归档。 |
| deleted_at | 软删除时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 软删除。 |


## combat_participants

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | 参战者ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | 战斗内单位快照。 |
| campaign_id | 所属战役 | string uuid | 是 | 当前战役 | 否 | 是 | campaigns.id | 否 | 否 | 否 | 战役。 |
| session_id | 所属Session | string uuid/null | 否 | 当前 session | 否 | 是 | sessions.id | 否 | 否 | 否 | 冗余查询。 |
| combat_id | 所属战斗 | string uuid | 是 | 无 | 否 | 是 | combats.id | 否 | 否 | 否 | Combat 1:N。 |
| participant_type | 参战者类型 | participant_type | 是 | encounter_creature | 否 | 是 |  | 是 | 否 | 添加参战者写 | character/npc/encounter_creature。 |
| participant_id | 被引用对象ID | string uuid | 是 | 无 | 否 | 是 | 多态，不硬外键 | 否 | 否 | 否 | 引用 Character/NPC/EncounterCreature。 |
| display_name | 战斗显示名 | string | 是 | 对象名称快照 | 否 | 是 |  | 是 | 否 | 关键修改 | 防止对象改名导致历史混乱。 |
| faction | 阵营分类 | participant_faction | 是 | enemy | 否 | 是 |  | 是 | 否 | 添加/改变阵营写 | party/ally/enemy/neutral。 |
| initiative | 先攻值 | integer/null | 否 | null | 否 | 是 |  | 是 | 否 | 先攻写 | 可手动。 |
| initiative_roll_id | 先攻投骰 | string uuid/null | 否 | null | 否 | 是 | dice_rolls.id | 否 | 否 | 否 | 可空。 |
| armor_class_snapshot | AC快照 | integer | 是 | 10 | 否 | 否 |  | 是 | 否 | 关键修改 | 战斗内快照。 |
| max_hp_snapshot | 最大HP快照 | integer | 是 | 1 | 否 | 否 |  | 是 | 否 | HP变化写 | 战斗内快照。 |
| current_hp_snapshot | 当前HP快照 | integer | 是 | max_hp_snapshot | 否 | 是 |  | 是 | 否 | HP变化写 | 战斗内快照。 |
| temporary_hp_snapshot | 临时HP快照 | integer | 是 | 0 | 否 | 否 |  | 是 | 否 | HP变化写 | 战斗内快照。 |
| condition_keys | 状态标签 | json array | 否 | [] | 否 | 否 |  | 是 | 否 | 状态变化写 | 只记录，不自动执行完整效果。 |
| condition_notes | 状态备注 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 状态变化写 | 持续时间、来源。 |
| attack_bonus_snapshot | 攻击加值快照 | integer/null | 否 | null | 否 | 否 |  | 是 | 否 | 否 | 遭遇单位/手动攻击。 |
| damage_expression_snapshot | 伤害表达式快照 | string/null | 否 | null | 否 | 否 |  | 是 | 否 | 否 | 如 1d6+2。 |
| damage_type_snapshot | 伤害类型快照 | string/null | 否 | null | 否 | 否 |  | 是 | 否 | 否 | piercing/slashing/fire。 |
| is_defeated | 是否被击败 | boolean | 是 | false | 否 | 是 |  | 是 | 否 | 是 | DM 确认。 |
| notes | 备注 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 战术或特性提醒。 |
| schema_version | 结构版本 | string | 是 | 0.1.0 | 否 | 否 |  | 否 | 否 | 否 | 迁移。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| updated_at | 更新时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| deleted_at | 软删除时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 从战斗移除不硬删。 |


## encounter_creatures

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | 遭遇单位ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | P1 手动临时单位。 |
| campaign_id | 所属战役 | string uuid | 是 | 当前战役 | 否 | 是 | campaigns.id | 否 | 否 | 否 | 必须绑定。 |
| session_id | 所属Session | string uuid/null | 否 | 当前 session | 否 | 是 | sessions.id | 是 | 否 | 否 | 可空。 |
| combat_id | 所属战斗 | string uuid/null | 否 | null | 否 | 是 | combats.id | 是 | 否 | 否 | 临时战斗单位可绑定战斗。 |
| ruleset_id | 规则集ID | string | 是 | campaign.ruleset_id | 否 | 是 |  | 否 | 否 | 否 | 不能伪装官方怪物。 |
| name | 名称 | string | 是 | 空 | 否 | 是 |  | 是 | 否 | 创建/关键修改 | 如盗贼1、狼A。 |
| armor_class | AC | integer | 是 | 10 | 否 | 否 |  | 是 | 否 | 关键修改 | 手动录入。 |
| max_hp | 最大HP | integer | 是 | 1 | 否 | 否 |  | 是 | 否 | HP变化写 | 大于 0。 |
| current_hp | 当前HP | integer | 是 | max_hp | 否 | 是 |  | 是 | 否 | HP变化写 | 可为 0。 |
| temporary_hp | 临时HP | integer | 是 | 0 | 否 | 否 |  | 是 | 否 | HP变化写 | 单独字段。 |
| attack_bonus | 攻击加值 | integer | 是 | 0 | 否 | 否 |  | 是 | 否 | 关键修改 | 可负。 |
| damage_expression | 伤害表达式 | string/null | 否 | null | 否 | 否 |  | 是 | 否 | 关键修改 | 如 1d6+2。 |
| damage_type | 伤害类型 | string/null | 否 | null | 否 | 否 |  | 是 | 否 | 否 | 自由文本。 |
| condition_notes | 状态备注 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 状态变化写 | 不做完整状态引擎。 |
| source_type | 来源类型 | source_type | 是 | manual | 否 | 是 |  | 是 | 否 | 否 | manual/scenario_summary/temporary/imported；AI 不得 official/SRD。 |
| source_note | 来源备注 | text | 否 | manual | 否 | 否 |  | 是 | 否 | 否 | 如手动录入、剧本摘要、临时敌人。 |
| faction | 阵营分类 | participant_faction | 是 | enemy | 否 | 是 |  | 是 | 否 | 关键修改 | enemy/ally/neutral/party。 |
| notes | 备注 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 战术、特性、DM 备注。 |
| schema_version | 结构版本 | string | 是 | 0.1.0 | 否 | 否 |  | 否 | 否 | 否 | 迁移。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| updated_at | 更新时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| archived_at | 归档时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 归档。 |
| deleted_at | 软删除时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 软删除。 |


## rule_entries

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | 规则条目ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | 规则查询与房规/临时裁定。 |
| campaign_id | 所属战役 | string uuid/null | 否 | null | 否 | 是 | campaigns.id | 是 | 否 | 否 | 通用规则为空；房规/临时裁定必须绑定。 |
| ruleset_id | 规则集ID | string | 是 | DND_5E_2014_BASE | 否 | 是 |  | 是 | 否 | 关键修改 | 规则来源。 |
| title | 规则标题 | string | 是 | 空 | 否 | 是 |  | 是 | 否 | 创建/关键修改 | 可搜索。 |
| category | 规则分类 | rule_category | 是 | note | 否 | 是 |  | 是 | 否 | 关键修改 | ability_check/skill/save/combat/condition/rest/spell/equipment/ruling/homebrew/note。 |
| content_summary | 规则摘要 | text | 是 | 空 | 否 | 否 |  | 是 | 否 | 关键修改 | 不得复制非授权大段原文。 |
| source_type | 来源类型 | source_type | 是 | manual | 否 | 是 |  | 是 | 否 | 关键修改 | srd/official/homebrew/temporary_ruling/ai_explanation/note/manual/imported。 |
| source_reference | 来源引用 | string/null | 条件必填 | null | 否 | 是 |  | 是 | 否 | 关键修改 | srd/official 必填；homebrew/temporary_ruling 写说明。 |
| verified_status | 核验状态 | verified_status | 是 | unverified | 否 | 是 |  | 是 | 否 | 关键修改 | verified/unverified/dm_confirmed/deprecated/conflict。 |
| requires_dm_judgment | 需要DM裁定 | boolean | 是 | false | 否 | 是 |  | 是 | 否 | 关键修改 | 复杂规则或临时裁定为 true。 |
| tags | 标签 | json array | 否 | [] | 否 | 否 |  | 是 | 否 | 否 | 规则检索。 |
| created_from | 创建来源 | string | 是 | manual | 否 | 是 |  | 否 | 否 | 否 | manual/rule_query/quick_ruling/import。 |
| created_by | 创建者 | string | 是 | user | 否 | 是 |  | 否 | 否 | 否 | AI 不得创建 official/SRD。 |
| ai_draft_id | 来源AI草稿 | string uuid/null | 否 | null | 否 | 是 | ai_drafts.id | 否 | 否 | 否 | AI 解释采纳后可作为 ai_explanation，不可标 official/SRD。 |
| notes | 备注 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | DM 注释。 |
| schema_version | 结构版本 | string | 是 | 0.1.0 | 否 | 否 |  | 否 | 否 | 否 | 迁移。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| updated_at | 更新时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| archived_at | 归档时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 废弃/归档。 |
| deleted_at | 软删除时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 软删除。 |


## state_change_candidates

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | 状态变更候选ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | 候选，不是正式状态。 |
| campaign_id | 所属战役 | string uuid | 是 | 当前战役 | 否 | 是 | campaigns.id | 否 | 否 | 否 | 战役。 |
| session_id | 所属Session | string uuid/null | 否 | 当前 session | 否 | 是 | sessions.id | 是 | 否 | 否 | 来源 Session。 |
| source_draft_id | 来源AI草稿 | string uuid/null | 否 | null | 否 | 是 | ai_drafts.id | 否 | 否 | 否 | AI 提取候选时必填。 |
| source_log_id | 来源日志 | string uuid/null | 否 | null | 否 | 是 | campaign_logs.id | 否 | 否 | 否 | 从具体日志提取。 |
| target_type | 目标类型 | state_target_type | 是 | 无 | 否 | 是 |  | 是 | 否 | 候选采纳/拒绝写 | character/npc/location/quest/combat/reward/session/campaign。 |
| target_id | 目标ID | string uuid/null | 否 | null | 否 | 是 | 多态，不硬外键 | 是 | 否 | 候选采纳/拒绝写 | 新建对象可为空。 |
| change_type | 变更类型 | state_change_type | 是 | custom | 否 | 是 |  | 是 | 否 | 候选采纳/拒绝写 | hp_change/status_change/quest_status/npc_alive/npc_attitude/location_status/reward_grant。 |
| old_value_snapshot | 旧值快照 | json | 否 | {} | 否 | 否 |  | 否 | 否 | 否 | 生成时读取的旧状态。 |
| new_value_candidate | 候选新值 | json | 是 | {} | 否 | 否 |  | 是 | 否 | 否 | 候选，不应用。 |
| final_value | 最终值 | json/null | 否 | null | 否 | 否 |  | 否 | 否 | 采纳时写 | 确认后写入正式表的值。 |
| reason | 变更理由 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 候选采纳/拒绝写 | 来源说明。 |
| rule_entry_id | 关联规则 | string uuid/null | 否 | null | 否 | 是 | rule_entries.id | 是 | 否 | 否 | 可空。 |
| confidence_note | 置信说明 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | AI 不确定性说明。 |
| status | 候选状态 | candidate_status | 是 | pending | 否 | 是 |  | 是 | 否 | 采纳/拒绝写 | pending/confirmed/rejected/archived。 |
| confirmed_by | 确认人 | string/null | 否 | null | 否 | 是 |  | 否 | 否 | 采纳时写 | Richard。 |
| confirmed_at | 确认时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 否 | 采纳时写 | 时间。 |
| rejected_reason | 拒绝原因 | text/null | 否 | null | 否 | 否 |  | 是 | 否 | 拒绝时写 | 保留拒绝记录。 |
| schema_version | 结构版本 | string | 是 | 0.1.0 | 否 | 否 |  | 否 | 否 | 否 | 迁移。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| updated_at | 更新时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| archived_at | 归档时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 归档。 |
| deleted_at | 软删除时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 软删除。 |


## rewards

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | 奖励ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | 奖励记录，不做完整经济系统。 |
| campaign_id | 所属战役 | string uuid | 是 | 当前战役 | 否 | 是 | campaigns.id | 否 | 否 | 否 | 战役。 |
| session_id | 所属Session | string uuid/null | 否 | 当前 session | 否 | 是 | sessions.id | 是 | 否 | 否 | 奖励所属场次。 |
| quest_id | 关联任务 | string uuid/null | 否 | null | 否 | 是 | quests.id | 是 | 否 | 否 | 可空。 |
| reward_type | 奖励类型 | reward_type | 是 | custom | 否 | 是 |  | 是 | 否 | 奖励发放写 | gold/item/xp/downtime/renown/custom。 |
| name | 奖励名称 | string | 是 | 未命名奖励 | 否 | 是 |  | 是 | 否 | 奖励发放写 | 如金币、治疗药水、XP。 |
| amount | 数量 | number/null | 否 | null | 否 | 否 |  | 是 | 否 | 奖励发放写 | 金币/XP/天数等。 |
| unit | 单位 | string/null | 否 | null | 否 | 否 |  | 是 | 否 | 否 | gp/xp/day/point/item。 |
| recipient_type | 获得者类型 | actor_type/null | 否 | null | 否 | 是 |  | 是 | 否 | 奖励发放写 | party/character 等。 |
| recipient_id | 获得者ID | string uuid/null | 否 | null | 否 | 是 | 多态，不硬外键 | 是 | 否 | 奖励发放写 | 队伍奖励可空。 |
| source_type | 来源类型 | source_type | 是 | manual | 否 | 是 |  | 是 | 否 | 否 | manual/scenario_summary/imported。 |
| source_log_id | 来源日志 | string uuid/null | 否 | null | 否 | 是 | campaign_logs.id | 否 | 否 | 否 | 奖励发放日志。 |
| notes | 备注 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 分配备注。 |
| schema_version | 结构版本 | string | 是 | 0.1.0 | 否 | 否 |  | 否 | 否 | 否 | 迁移。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| updated_at | 更新时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| deleted_at | 软删除时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 软删除。 |


## inventory_items

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | 物品ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | P2 结构化物品。 |
| campaign_id | 所属战役 | string uuid | 是 | 当前战役 | 否 | 是 | campaigns.id | 否 | 否 | 否 | 战役。 |
| owner_type | 拥有者类型 | owner_type | 是 | party | 否 | 是 |  | 是 | 否 | 获得/消耗写 | character/npc/location/party。 |
| owner_id | 拥有者ID | string uuid/null | 否 | null | 否 | 是 | 多态，不硬外键 | 是 | 否 | 获得/消耗写 | party 可空。 |
| name | 物品名称 | string | 是 | 空 | 否 | 是 |  | 是 | 否 | 获得/消耗写 | 结构化物品名。 |
| item_type | 物品类型 | item_type | 是 | misc | 否 | 是 |  | 是 | 否 | 关键修改 | weapon/armor/potion/scroll/treasure/misc。 |
| quantity | 数量 | integer | 是 | 1 | 否 | 否 |  | 是 | 否 | 数量变化写 | 可叠加。 |
| equipped | 是否装备 | boolean | 是 | false | 否 | 是 |  | 是 | 否 | 装备变化写 | V0.1/P2。 |
| value_gp | 金币价值 | number/null | 否 | null | 否 | 否 |  | 是 | 否 | 否 | 可空。 |
| weight | 重量 | number/null | 否 | null | 否 | 否 |  | 是 | 否 | 否 | V0.1 不做负重自动计算。 |
| description | 描述 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 简要描述。 |
| source_type | 来源类型 | source_type | 是 | manual | 否 | 是 |  | 是 | 否 | 否 | manual/loot/imported。 |
| status | 物品状态 | item_status | 是 | active | 否 | 是 |  | 是 | 否 | 状态变化写 | active/consumed/lost/destroyed/archived。 |
| notes | 备注 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 普通备注。 |
| schema_version | 结构版本 | string | 是 | 0.1.0 | 否 | 否 |  | 否 | 否 | 否 | 迁移。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| updated_at | 更新时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| archived_at | 归档时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 归档。 |
| deleted_at | 软删除时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 软删除。 |


## spell_resources

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | 法术资源ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | P2 资源记录，不是法术库。 |
| campaign_id | 所属战役 | string uuid | 是 | 当前战役 | 否 | 是 | campaigns.id | 否 | 否 | 否 | 战役。 |
| character_id | 角色ID | string uuid | 是 | 无 | 否 | 是 | characters.id | 否 | 否 | 否 | 角色。 |
| ruleset_id | 规则集ID | string | 是 | campaign.ruleset_id | 否 | 是 |  | 否 | 否 | 否 | 规则追溯。 |
| spellcasting_ability | 施法属性 | ability_key/null | 否 | null | 否 | 否 |  | 是 | 否 | 关键修改 | 可空。 |
| spell_save_dc | 法术豁免DC | integer/null | 否 | null | 否 | 否 |  | 是 | 否 | 关键修改 | 手动或计算。 |
| spell_attack_bonus | 法术攻击加值 | integer/null | 否 | null | 否 | 否 |  | 是 | 否 | 关键修改 | 手动或计算。 |
| slots_total_by_level | 总法术位 | json | 是 | {} | 否 | 否 |  | 是 | 否 | 关键修改 | 如 {"1":2,"2":0}。 |
| slots_used_by_level | 已用法术位 | json | 是 | {} | 否 | 否 |  | 是 | 否 | 消耗写 | 只做资源记录。 |
| slots_remaining_by_level | 剩余法术位 | json | 是 | {} | 否 | 否 |  | 否 | 否 | 否 | 可运行时计算，也可缓存。 |
| prepared_spells_text | 已准备法术文本 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 不做完整法术库。 |
| known_spells_text | 已知法术文本 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 文本。 |
| spell_notes | 法术备注 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 法术效果手动记录。 |
| schema_version | 结构版本 | string | 是 | 0.1.0 | 否 | 否 |  | 否 | 否 | 否 | 迁移。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| updated_at | 更新时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| deleted_at | 软删除时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 软删除。 |


## world_state_summaries

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | 世界状态摘要ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | P2，AI 读取摘要。 |
| campaign_id | 所属战役 | string uuid | 是 | 当前战役 | 否 | 是 | campaigns.id | 否 | 否 | 否 | 战役。 |
| session_id | 关联Session | string uuid/null | 否 | null | 否 | 是 | sessions.id | 是 | 否 | 否 | 可按 Session 生成。 |
| summary_type | 摘要类型 | summary_type | 是 | global | 否 | 是 |  | 是 | 否 | 确认时写 | global/party/location/quest/npc/faction。 |
| content | 摘要内容 | text | 是 | 空 | 否 | 否 |  | 是 | 否 | 确认时写 | 给 AI 读取，不替代正式状态。 |
| source_log_ids | 依据日志IDs | json array | 否 | [] | 否 | 否 |  | 是 | 否 | 否 | 摘要必须能追溯。 |
| source_draft_id | 来源草稿 | string uuid/null | 否 | null | 否 | 是 | ai_drafts.id | 否 | 否 | 否 | AI 总结采纳后。 |
| confirmed | 是否确认 | boolean | 是 | true | 否 | 是 |  | 是 | 否 | 是 | 未确认只在 AIDraft。 |
| updated_by | 更新者 | string | 是 | user | 否 | 是 |  | 否 | 否 | 否 | user/system。 |
| schema_version | 结构版本 | string | 是 | 0.1.0 | 否 | 否 |  | 否 | 否 | 否 | 迁移。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| updated_at | 更新时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| archived_at | 归档时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 旧摘要归档。 |
| deleted_at | 软删除时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 软删除。 |


## rule_collections

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | 规则集合ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | P2 常用规则集合。 |
| campaign_id | 所属战役 | string uuid/null | 否 | null | 否 | 是 | campaigns.id | 是 | 否 | 否 | 全局集合可空。 |
| name | 集合名称 | string | 是 | 常用规则 | 否 | 是 |  | 是 | 否 | 否 | 如战斗常用。 |
| description | 描述 | text | 否 | 空 | 否 | 否 |  | 是 | 否 | 否 | 说明。 |
| rule_entry_ids | 规则条目IDs | json array | 否 | [] | 否 | 否 |  | 是 | 否 | 否 | V0.1 简化；后期可拆中间表。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| updated_at | 更新时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| deleted_at | 软删除时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 是 | 软删除。 |


## favorite_rules

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | 收藏规则ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | P2 收藏。 |
| campaign_id | 所属战役 | string uuid/null | 否 | null | 否 | 是 | campaigns.id | 否 | 否 | 否 | 可全局。 |
| rule_entry_id | 规则条目 | string uuid | 是 | 无 | 否 | 是 | rule_entries.id | 否 | 否 | 否 | 收藏目标。 |
| sort_order | 排序 | integer | 是 | 0 | 否 | 是 |  | 是 | 否 | 否 | 收藏排序。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| deleted_at | 软删除时间 | datetime ISO/null | 否 | null | 否 | 是 |  | 否 | 是 | 否 | 软删除。 |


## export_records

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | 导出记录ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | P2 审计记录。 |
| campaign_id | 关联战役 | string uuid/null | 否 | null | 否 | 是 | campaigns.id | 否 | 否 | 导出可写系统日志 | 完整数据库导出可空。 |
| export_type | 导出类型 | export_type | 是 | campaign | 否 | 是 |  | 否 | 否 | 否 | campaign/database/session_markdown。 |
| file_path | 文件路径 | string | 是 | 无 | 否 | 否 |  | 否 | 否 | 否 | 导出文件。 |
| app_version | 应用版本 | string | 是 | 0.1.0 | 否 | 否 |  | 否 | 否 | 否 | 顶层元数据。 |
| schema_version | 结构版本 | string | 是 | 0.1.0 | 否 | 否 |  | 否 | 否 | 否 | 顶层元数据。 |
| object_counts | 对象数量 | json | 是 | {} | 否 | 否 |  | 否 | 否 | 否 | 导出预览。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 导出时间。 |


## import_records

| 字段名 | 中文名 | 数据类型建议 | 必填 | 默认值 | 唯一 | 索引 | 外键关系 | 可编辑 | 软删除相关 | 进入CampaignLog | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| id | 导入记录ID | string uuid/cuid | 是 | 生成器 | 是 | 是 |  | 否 | 否 | 否 | P2 审计记录。 |
| campaign_id | 生成战役 | string uuid/null | 否 | null | 否 | 是 | campaigns.id | 否 | 否 | 导入必须写系统日志 | 导入后生成的新战役。 |
| import_type | 导入类型 | import_type | 是 | campaign | 否 | 是 |  | 否 | 否 | 否 | campaign/database。 |
| source_file_name | 来源文件名 | string | 是 | 无 | 否 | 否 |  | 否 | 否 | 否 | 上传文件。 |
| source_schema_version | 来源结构版本 | string | 是 | 无 | 否 | 是 |  | 否 | 否 | 否 | 版本校验。 |
| status | 导入状态 | import_status | 是 | pending | 否 | 是 |  | 否 | 否 | 否 | pending/success/failed/rolled_back。 |
| object_counts | 对象数量 | json | 是 | {} | 否 | 否 |  | 否 | 否 | 否 | 导入对象数量。 |
| id_mapping | ID映射 | json | 是 | {} | 否 | 否 |  | 否 | 否 | 否 | 旧ID->新ID。 |
| error_message | 错误信息 | text/null | 否 | null | 否 | 否 |  | 否 | 否 | 否 | 失败原因。 |
| backup_id | 导入前备份 | string uuid | 是 | 无 | 否 | 是 | backups.id | 否 | 否 | 否 | 导入前必须备份。 |
| created_at | 创建时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |
| updated_at | 更新时间 | datetime ISO | 是 | now() | 否 | 是 |  | 否 | 否 | 否 | 系统。 |


# 五、核心关系设计

| 关系 | 落地字段 | 建议 |
| --- | --- | --- |
| Campaign 1:N Session | sessions.campaign_id -> campaigns.id | 硬外键可用；软删除 Campaign 时不级联硬删。 |
| Campaign 1:N Character | characters.campaign_id -> campaigns.id | 硬外键可用。 |
| Campaign 1:N NPC | npcs.campaign_id -> campaigns.id | 硬外键可用。 |
| Campaign 1:N Location | locations.campaign_id -> campaigns.id | 硬外键可用。 |
| Campaign 1:N Quest | quests.campaign_id -> campaigns.id | 硬外键可用。 |
| Campaign 1:N CampaignLog | campaign_logs.campaign_id -> campaigns.id | 硬外键可用，禁止级联删除日志。 |
| Campaign 1:N DiceRoll | dice_rolls.campaign_id -> campaigns.id | 硬外键可用。 |
| Campaign 1:N AIDraft | ai_drafts.campaign_id -> campaigns.id | 硬外键可用。 |
| Session 1:N CampaignLog | campaign_logs.session_id -> sessions.id | 可空；硬外键可用，onDelete SetNull。 |
| Session 1:N DiceRoll | dice_rolls.session_id -> sessions.id | 可空；onDelete SetNull。 |
| Session 1:N Combat | combats.session_id -> sessions.id | 可空；onDelete SetNull。 |
| Session 1:N AIDraft | ai_drafts.session_id -> sessions.id | 可空；onDelete SetNull。 |
| Combat 1:N CombatParticipant | combat_participants.combat_id -> combats.id | 硬外键可用。 |
| CombatParticipant -> Character/NPC/EncounterCreature | participant_type + participant_id | 多态引用，不建议硬外键。 |
| CampaignLog -> 多对象 | related_ids JSON 或 campaign_log_relations 中间表 | V0.1 可用 related_ids JSON；如要强查询再建中间表。 |
| AIDraft -> 正式对象 | target_module + target_object_id | 多态引用，不硬外键。 |
| StateChangeCandidate -> 目标对象 | target_type + target_id | 多态引用，不硬外键。 |
| RuleEntry 通用/战役房规 | rule_entries.campaign_id nullable | 通用规则可空；房规/临时裁定必须有 campaign_id。 |


## 多态关联策略

V0.1 使用 `related_type + related_id` 或 JSON `related_ids` 保存多态引用。适用范围：CampaignLog、DiceRoll actor/target、CombatParticipant、AIDraft target、StateChangeCandidate target、Reward recipient。

不要对多态引用做硬外键，否则 Character/NPC/EncounterCreature 软删除或归档后会造成历史记录断裂。正式对象仍然保留软删除行，显示时优先查对象；如果对象已删除，使用 `display_name` / `name_snapshot` / `old_value_snapshot` 展示历史。

## 是否需要中间表

V0.1 可以先用 `related_ids` JSON 简化实现。若 Claude Code 认为日志筛选必须强查询，可新增 `campaign_log_relations`：`id, campaign_log_id, related_type, related_id, name_snapshot, created_at`。该表不改变本文核心模型。


# 六、枚举字段设计

## campaign_status


`active`, `archived`, `deleted`


## session_status


`planned`, `active`, `ended`


## log_type


`story`, `combat`, `check`, `save`, `attack`, `damage`, `npc`, `location`, `quest`, `item`, `reward`, `ruling`, `system`, `note`, `ai`


## roll_type


`custom`, `ability_check`, `skill_check`, `saving_throw`, `initiative`, `attack`, `damage`, `death_save`, `concentration_save`, `tool_check`, `non_standard_action`


## advantage_state


`normal`, `advantage`, `disadvantage`


## dm_ruling_result


`success`, `failure`, `partial_success`, `success_with_cost`, `delayed_success`, `new_risk`, `invalid`, `requires_followup_check`, `custom_ruling`, `no_roll_needed`, `impossible`, `information_only`


## quest_status


`not_started`, `active`, `completed`, `failed`, `on_hold`, `abandoned`


## npc_alive_status


`alive`, `dead`, `unknown`, `missing`, `unconscious`, `captured`


## npc_attitude


`friendly`, `neutral`, `hostile`, `suspicious`, `helpful`, `unknown`


## location_status


`normal`, `dangerous`, `cleared`, `destroyed`, `hidden`, `unknown`, `changed`


## draft_type


`npc`, `location`, `quest_hook`, `session_summary`, `state_change_candidate`, `rule_explanation`, `next_session_prep`, `custom`


## draft_status


`draft`, `pending`, `confirmed`, `rejected`, `archived`


## source_type


`srd`, `official`, `homebrew`, `temporary_ruling`, `ai_explanation`, `note`, `manual`, `imported`, `scenario_summary`, `temporary`


## verified_status


`verified`, `unverified`, `dm_confirmed`, `deprecated`, `conflict`


## condition_key


`blinded`, `restrained`, `poisoned`, `prone`, `unconscious`, `charmed`, `frightened`, `stunned`, `invisible`, `concentrating`, `custom`


## participant_type


`character`, `npc`, `encounter_creature`


## participant_faction


`party`, `ally`, `enemy`, `neutral`


## actor_type


`character`, `npc`, `encounter_creature`, `party`, `system`


## target_type


`character`, `npc`, `encounter_creature`, `location`, `quest`, `combat`, `system`


## proficiency_state


`none`, `proficient`, `expertise`, `half_proficiency`, `custom`


## ability_key


`str`, `dex`, `con`, `int`, `wis`, `cha`


## skill_key


`acrobatics`, `animal_handling`, `arcana`, `athletics`, `deception`, `history`, `insight`, `intimidation`, `investigation`, `medicine`, `nature`, `perception`, `performance`, `persuasion`, `religion`, `sleight_of_hand`, `stealth`, `survival`


## log_visibility


`dm_only`, `player_visible`, `private_note`


## combat_status


`active`, `ended`, `archived`


## candidate_status


`pending`, `confirmed`, `rejected`, `archived`


## state_target_type


`character`, `npc`, `location`, `quest`, `combat`, `reward`, `session`, `campaign`


## state_change_type


`hp_change`, `temporary_hp_change`, `condition_add`, `condition_remove`, `quest_status`, `npc_alive_status`, `npc_attitude`, `npc_location`, `location_status`, `reward_grant`, `rule_ruling`, `custom`


## reward_type


`gold`, `item`, `xp`, `downtime`, `renown`, `custom`


## backup_type


`startup`, `shutdown`, `manual`, `pre_import`, `pre_restore`, `pre_bulk_delete`, `daily_first_start`, `pre_migration`


## export_type


`campaign`, `database`, `session_markdown`


## import_type


`campaign`, `database`


## import_status


`pending`, `success`, `failed`, `rolled_back`


## item_type


`weapon`, `armor`, `potion`, `scroll`, `treasure`, `misc`


## item_status


`active`, `consumed`, `lost`, `destroyed`, `archived`


## owner_type


`character`, `npc`, `location`, `party`


## summary_type


`global`, `party`, `location`, `quest`, `npc`, `session`


## rule_category


`ability_check`, `skill`, `save`, `combat`, `condition`, `rest`, `spell`, `equipment`, `ruling`, `homebrew`, `note`


## danger_level


`safe`, `risky`, `dangerous`, `unknown`


## character_status


`active`, `dead`, `retired`, `archived`, `deleted`



## 枚举命名冲突处理

1. `source_type` 在需求中含 `SRD` 大写，数据库统一存 `srd`，UI 显示为 `SRD`。
2. 非标准行动统一使用 `requires_followup_check`，不使用 `needs_followup_roll`。
3. `draft_status.confirmed` 表示 AI 草稿被采纳；正式 NPC/Location/Quest 的 `canon_status` 也可复用 `confirmed`，但正式表中不应存在 pending 草稿。
4. `deleted` 是 Campaign status；其他表用 `deleted_at` 表达软删除，避免状态字段泛滥。


# 七、规则字段落地设计


## 1. ruleset_id

必须有 `ruleset_id` 的表：`campaigns`、`characters`、`dice_rolls`、`campaign_logs`、`ai_drafts`、`encounter_creatures`、`rule_entries`、`spell_resources`。建议 `npcs` 也保留 `ruleset_id`，方便后续 NPC 简表或房规来源追溯。

默认值：`DND_5E_2014_BASE`。允许迁移，但 V0.1 不允许自动混合 2014 / 2024 计算。迁移只能通过 schema migration + 用户确认。

## 2. source_type / source_reference

必须有 `source_type` 的表：`characters`、`dice_rolls`、`campaign_logs`、`ai_drafts`、`npcs`、`locations`、`quests`、`encounter_creatures`、`rule_entries`、`rewards`。`source_reference` 在 `rule_entries` 中对 `srd` / `official` 条件必填。

AI 不能创建 `source_type=srd` 或 `source_type=official` 的 RuleEntry。AI 规则解释只能保存为 `ai_drafts.draft_type=rule_explanation`；经 Richard 确认可保存为 `rule_entries.source_type=ai_explanation` 或 `temporary_ruling`，不得伪装官方来源。

## 3. 属性与属性调整值

原始 score 存在 `character_stats.str_score` 等六个字段。modifier 建议保存缓存字段 `str_mod` 等，便于 UI 和导出，但每次 score 更新后由 service 层重算。若 Richard 手动覆盖，必须记录在对应 override note 或 CampaignLog 中。

公式：`floor((score - 10) / 2)`。

## 4. 熟练加值

`character_stats.proficiency_bonus` 默认按 `characters.level` 计算。若使用 `proficiency_bonus_override`，则运行时优先 override，并要求 `proficiency_bonus_override_reason` 不为空。

## 5. 技能 / 豁免

技能和豁免分表：`skill_proficiencies` 与 `saving_throw_proficiencies`。理由：技能有 `skill_key + ability_key`；豁免只有六项 ability，结构更简单。二者都支持 `none / proficient / expertise / half_proficiency / custom`，但 V0.1 不自动判断专精/半熟练来源，只保存结果和来源备注。

## 6. 骰子

`dice_rolls.raw_rolls` 保存原始骰面；`modifier_breakdown` 保存修正来源；`selected_roll` 保存优势/劣势选择结果；`dropped_rolls` 保存舍弃骰面；`advantage_state` 保存 normal/advantage/disadvantage；`dm_ruling_result` 与 `dm_ruling_note` 保存 DM 裁定。

## 7. 攻击与伤害

攻击骰和伤害骰都存在 `dice_rolls` 中，用 `roll_type=attack/damage` 区分。命中确认保存在攻击骰的 `dm_ruling_result`，并写入 `campaign_logs.log_type=attack/ruling`。伤害是否扣血通过 `state_change_candidates` 或战斗页确认流程生成 HP 变化；确认后写入 `combat_participants.current_hp_snapshot`，必要时同步 `character_stats.current_hp` 或 `encounter_creatures.current_hp`，并写入 CampaignLog。

HP old/new 值建议存入 `campaign_logs.related_ids` 或 `state_change_candidates.old_value_snapshot/final_value`，不要只覆盖当前 HP。

## 8. 状态 Conditions

V0.1 不单独建 `condition_instances` 表。原因：完整状态生命周期、来源、持续、自动效果会把 V0.1 拖向规则引擎。当前使用：

- `character_stats.condition_keys` + `condition_notes`
- `combat_participants.condition_keys` + `condition_notes`
- 状态添加/移除事件写入 CampaignLog
- 若由 AI 或战斗后总结提出，先进入 StateChangeCandidate

V0.2 可拆出 `condition_instances`。

## 9. 法术位

`spell_resources` 是 P2。V0.1 Alpha / Beta 可先使用 `characters.spells_text` 和 `feature_notes`。V0.1 Final 不强制结构化 spell_slots；若 P2 提前实现，也只记录资源，不自动执行法术效果。

## 10. RuleEntry

通用规则：`rule_entries.campaign_id=null`。战役房规/临时裁定：`campaign_id` 必填。AI 规则解释：先进入 `ai_drafts`，source_rule_entry_ids 记录依据；采纳后只能生成 `source_type=ai_explanation` 或 `temporary_ruling` 的 RuleEntry。临时裁定保存时写入 CampaignLog，`log_type=ruling`。


# 八、CampaignLog 设计


## 1. 核心字段

核心字段见 `campaign_logs` 表，最低必须包括：`id, campaign_id, session_id, ruleset_id, log_type, title, content, event_time, visibility, source_type, created_by, is_confirmed, dm_ruling_result, related_dice_roll_id, related_combat_id, related_ai_draft_id, related_rule_entry_id, related_ids, revision_history, created_at, updated_at, deleted_at`。

## 2. 必须自动写入 CampaignLog 的事件

- 投骰
- DM 裁定
- HP 变化
- 临时 HP 变化
- 状态添加 / 移除
- 攻击命中 / 未命中确认
- 伤害是否扣血确认
- 死亡豁免结果
- 战斗开始 / 结束
- 任务状态变化
- NPC 生死 / 态度 / 地点变化
- 地点状态变化
- 奖励发放
- AI 草稿被采纳 / 修改后采纳 / 拒绝
- AI 状态变更候选被采纳 / 拒绝
- 临时规则裁定保存
- 导入 / 恢复 / 重大删除 / 归档

## 3. 不应污染 CampaignLog 的事件

普通备注修改、拼写修正、筛选、查看、排序、打开页面、搜索查询、小幅描述润色、AI 草稿未采纳前普通编辑、切换 Tab、展开/折叠面板、临时输入但未保存。

## 4. session_id 关联

新建日志默认使用当前 active Session。无 active Session 时允许 `session_id=null`，但 UI 提示“当前没有进行中的 Session”。Session Markdown 导出和 AI Session 总结默认只读指定 session_id 的日志、骰子和战斗。

## 5. dice_roll_id / combat_id 关联

单个主要投骰用 `related_dice_roll_id`；复杂事件用 `related_ids` JSON。战斗事件必须填 `related_combat_id`。攻击/伤害骰同时填 `dice_rolls.combat_id`。

## 6. 多对象关联

V0.1 使用 `related_ids` JSON：

```json
[
  {"type":"character","id":"char_001","name_snapshot":"Aric"},
  {"type":"npc","id":"npc_002","name_snapshot":"Unknown Guard"},
  {"type":"quest","id":"quest_003","name_snapshot":"Rescue Mission"}
]
```

## 7. DM 裁定

DM 裁定用 `dm_ruling_result` + `dm_ruling_note`。如果裁定基于规则，填 `related_rule_entry_id`。非标准行动使用 `roll_type=non_standard_action` 或 `log_type=ruling`，结果使用 `requires_followup_check` 等枚举。

## 8. AI 草稿采纳事件

AI 草稿采纳时必须写日志：记录草稿 ID、采纳目标、是否修改后采纳、写入哪些正式表。拒绝也写日志，但不影响正式状态。

## 9. 日志编辑与 revision_history

日志允许编辑，但必须保留 `revision_history`：旧 content、编辑人、编辑时间、编辑原因。拼写修正不再生成新的 CampaignLog，但 revision_history 应记录。

## 10. log_visibility

默认 `dm_only`。可选：`player_visible` 用于未来导出给玩家；`private_note` 用于仅 DM 私密备忘。

## 11. event_time 与 created_at 区分

`event_time` 是游戏事件发生时间或用户选择的事件时间；`created_at` 是系统写入时间。导入旧日志时两者可能不同。

## 12. 如何保证日志是历史而不是当前状态

CampaignLog 永不作为当前状态的唯一来源。当前 HP 看 `character_stats` / `combat_participants`；NPC 生死看 `npcs.alive_status`；任务看 `quests.status`；地点看 `locations.current_status`。日志只作为审计与复盘证据。


# 九、AIDraft 与 StateChangeCandidate 设计


## 1. AIDraft 能否直接写正式表

**不能。** AI 所有输出先进入 `ai_drafts`。正式写入只能由普通 service 层在 Richard 点击“采纳/修改后采纳”后执行。

## 2. confirmed 后如何写正式对象

流程：

```text
ai_drafts.draft_status=pending
Richard 查看 generated_content
Richard 可编辑 edited_content
Richard 点击采纳
service 层校验 target_module 和 confirmed_content
写入 NPC / Location / Quest / Session.summary / RuleEntry / StateChangeCandidate
写入 CampaignLog
ai_drafts.draft_status=confirmed
```

## 3. rejected 后如何保留

拒绝时设置 `draft_status=rejected`、`rejection_reason`、`confirmed_by`、`confirmed_at`，不删除。拒绝事件写入 CampaignLog，但不影响正式世界状态。

## 4. generated_content / edited_content / confirmed_content

- `generated_content`：AI 原始输出，不覆盖。
- `edited_content`：Richard 修改后的内容，可多次更新。
- `confirmed_content`：最终写入正式表的快照，用于审计。

## 5. AI 规则解释 source_rule_entry_ids

规则解释草稿必须填 `source_rule_entry_ids`。如果没有命中 RuleEntry，不允许 AI 生成规则解释，只能提示“当前规则库未找到明确规则依据，请由 DM 临时裁定”。

## 6. 禁止 AI 创建 official / SRD RuleEntry

service 层约束：当 `created_by=ai` 或 `ai_draft_id` 不为空时，`source_type` 不能为 `srd` 或 `official`。如果用户导入官方/SRD 摘要，也必须由用户确认并填写 `source_reference`。

## 7. StateChangeCandidate 如何避免污染正式状态

StateChangeCandidate 只保存候选 patch。`status=pending` 时不得改正式表。只有 `status=confirmed` 后，由 service 层按 `target_type/change_type/final_value` 更新正式表，并写入 CampaignLog。拒绝时只更新候选状态。

## 8. StateChangeCandidate 示例

```json
{
  "target_type": "npc",
  "target_id": "npc_001",
  "change_type": "npc_attitude",
  "old_value_snapshot": {"attitude": "neutral"},
  "new_value_candidate": {"attitude": "suspicious"},
  "reason": "Session 日志中该 NPC 被队伍欺骗后产生怀疑",
  "status": "pending"
}
```


# 十、Combat / Encounter 数据设计


## 1. 轻量战斗范围

V0.1 轻量战斗只管理：参战者、先攻、当前轮、当前行动者、HP / 临时 HP 快照、状态备注、攻击骰、伤害骰、DM 命中确认、伤害扣血确认、战斗日志。它不是 VTT，不做地图、网格、测距、战雾、自动范围、自动机会攻击。

## 2. combat_participants 保存 HP 快照还是直接引用角色 HP

**建议保存 HP 快照。**

理由：战斗是临时过程，需要保留“战斗开始时是什么状态”和“每轮变化”。直接引用 CharacterStats 会导致复盘困难，也会让未确认伤害过早污染正式角色卡。

## 3. 战斗中 HP 修改如何同步正式状态

- 战斗内先修改 `combat_participants.current_hp_snapshot`。
- 对 Character / NPC 的正式 HP 或生死状态，必须生成 StateChangeCandidate 或通过 DM 确认按钮应用。
- 确认后更新 `character_stats.current_hp`、`encounter_creatures.current_hp` 或 `npcs.alive_status`，并写 CampaignLog。

## 4. EncounterCreature 是临时单位还是可复用对象

P1 是**手动临时单位**，可在当前战役/Session/Combat 中复用，但不是怪物库。快捷模板库、批量添加、完整怪物图鉴属于 P2 或后期。

## 5. 是否允许没有 session_id 的战斗

允许，但不推荐。新建战斗时默认使用当前 active Session；无 active Session 时 UI 提示。没有 session_id 的战斗不进入默认 AI Session 总结，除非 Richard 手动勾选。

## 6. 攻击骰 / 伤害骰关联

攻击骰：`dice_rolls.roll_type=attack`，填 `combat_id`、`combat_participant_id`、`target_type/target_id`、`target_ac`、`system_hint_result`、`dm_ruling_result`。

伤害骰：`dice_rolls.roll_type=damage`，填 `combat_id`，通过 `campaign_logs.related_ids` 或 UI 状态关联到上一条攻击骰。

## 7. 战斗结束后的状态处理

战斗结束写入 CampaignLog。战斗后可能产生 NPC 死亡、任务完成、地点改变、奖励发放等结果，统一生成 `state_change_candidates`，不得自动改正式任务状态。

## 8. 防止扩张成完整 VTT

数据库不建地图、token 坐标、格子、视野、路径、距离、区域模板、战雾表。战斗 notes 可记录“在谷仓/墓穴/洞穴”等场景信息，但不做空间模拟。


# 十一、JSON 导入导出结构


## 1. JSON 示例结构

```json
{
  "appVersion": "0.1.0",
  "schemaVersion": "0.1.0",
  "exportedAt": "2026-06-03T00:00:00.000Z",
  "exportType": "campaign",
  "sourceApp": "DND跑团中控台",
  "campaigns": [],
  "sessions": [],
  "characters": [],
  "characterStats": [],
  "skillProficiencies": [],
  "savingThrowProficiencies": [],
  "npcs": [],
  "locations": [],
  "quests": [],
  "diceRolls": [],
  "campaignLogs": [],
  "aiDrafts": [],
  "stateChangeCandidates": [],
  "combats": [],
  "combatParticipants": [],
  "encounterCreatures": [],
  "ruleEntries": [],
  "rewards": [],
  "backupsMetadata": []
}
```

## 2. 单战役导出结构

单战役导出只包含一个 campaign 及其关联对象。导出时应按以下顺序组织：Campaign → Sessions → Characters/Stats/Proficiencies → NPC/Location/Quest → Combats/Participants/EncounterCreatures → DiceRolls → CampaignLogs → AIDrafts/StateChangeCandidates → RuleEntries/Rewards → backupsMetadata。

## 3. 完整数据库导出结构

完整数据库导出允许多个 campaigns，同时包含全局 `rule_entries.campaign_id=null`。导入时必须为每个导入对象生成新 ID，避免污染现有数据库。

## 4. Session Markdown 导出结构

```markdown
# Session 1 - 标题

- Campaign: 战役名
- Session ID: xxx
- Started At: ...
- Ended At: ...
- Current Location: ...

## 摘要
确认后的 Session 摘要。

## 关键日志
按 event_time 顺序列出 CampaignLog。

## 骰子记录
列出 DiceRoll：表达式、原始骰面、加值、总值、DM 裁定。

## 战斗摘要
战斗名称、轮数、参战者、HP变化、状态变化。

## 奖励
金币、物品、XP、downtime、renown。

## 状态变更
已采纳 / 已拒绝的 StateChangeCandidate。
```

## 5. 导入前校验规则

1. JSON 可解析。
2. 顶层包含 `appVersion`、`schemaVersion`、`exportedAt`、`exportType`、`sourceApp`。
3. schemaVersion 兼容当前应用。
4. 必填数组字段存在。
5. 每个对象必填字段存在。
6. 每个对象 ID 在导入包内唯一。
7. 所有引用对象要么存在于导入包，要么允许为空/软引用。
8. source_type / status / enum 值必须合法。
9. RuleEntry 中 `source_type=srd/official` 必须有 source_reference。
10. `campaign_logs` 不得引用不存在的 campaign_id。

## 6. ID 冲突处理策略

V0.1 不允许覆盖式导入。所有导入对象生成新 ID，并记录 `id_mapping`。若导入单战役，则生成战役副本名称：`原名称 (Imported 2026-06-03)`。

## 7. schemaVersion 不兼容处理

- 相同主版本且有迁移脚本：先备份，再迁移导入副本。
- 高于当前版本：拒绝导入，提示升级应用。
- 低于当前版本且无迁移脚本：拒绝导入，不修改现有数据库。

## 8. 导入失败回滚策略

导入使用事务。任何校验或写入失败，事务回滚。回滚后写入 `import_records.status=rolled_back`，保留错误信息。导入前备份不得删除。

## 9. 导入前自动备份策略

导入前必须创建 `backup_type=pre_import` 的完整数据库备份，校验备份文件存在、大小大于 0、checksum 可计算后，才允许进入导入事务。

## 10. 是否允许覆盖式导入

**不允许。** V0.1 只允许新增导入或生成副本导入。


# 十二、备份与迁移策略

| 触发时机 | backup_type | 规则 |
| --- | --- | --- |
| 程序启动 | startup | 启动后立即创建轻量备份；若当日已有 daily_first_start 可跳过普通 startup。 |
| 程序关闭 | shutdown | 正常关闭前创建备份。 |
| 手动保存 | manual | 用户点击手动备份。 |
| 导入前 | pre_import | 强制；无备份不允许导入。 |
| 恢复前 | pre_restore | 强制；防止恢复错误后无法回退。 |
| 批量删除前 | pre_bulk_delete | 强制；含批量归档/软删除。 |
| 每日首次启动 | daily_first_start | 每天第一次启动保留长期恢复点。 |
| 迁移前 | pre_migration | schemaVersion 迁移前强制。 |


## 2. 备份文件命名规则

```text
dnd_v01_backup_{backup_type}_{YYYYMMDD_HHmmss}_{schemaVersion}_{shortId}.json
```

示例：`dnd_v01_backup_pre_import_20260603_213005_0.1.0_bak8f3.json`。

## 3. 备份 metadata

备份文件顶层 metadata 必须包含：`appVersion`、`schemaVersion`、`exportedAt`、`backupType`、`sourceApp`、`databaseChecksum`、`objectCounts`、`campaignIds`。

## 4. backups 表字段

见 `backups` 表。最低需要 `id, backup_type, file_path, file_name, file_size_bytes, checksum_sha256, app_version, schema_version, campaign_id, object_counts, reason, restore_status, created_at`。

## 5. 备份保留策略

- 最近 10 个任意备份必保留。
- 每日首次备份保留最近 30 天。
- pre_import / pre_restore / pre_migration 至少保留 30 天。
- 删除旧备份只删除备份文件和 backups 记录，不影响核心数据。

## 6. 备份恢复流程

1. 用户选择备份。
2. 系统校验文件存在、checksum、schemaVersion。
3. 创建 `pre_restore` 当前数据库备份。
4. 在临时数据库中试恢复。
5. 校验对象数量和核心引用。
6. 替换当前数据库或导入为副本。
7. 写入系统 CampaignLog / backups.restore_status。

## 7. 恢复失败处理

恢复失败不得覆盖当前数据库。若已进入替换阶段失败，使用 `pre_restore` 备份回滚。失败信息写入 backups 与系统提示。

## 8. schema_version 迁移方案

使用 migration scripts 管理，每次 schema 变化更新：

```text
schemaVersion: 0.1.0 -> 0.1.1
migrationId: 20260603_add_sessions
upScript: prisma migration 或 SQL
rollbackNote: 手动恢复备份
```

## 9. 数据迁移脚本记录方式

建议新增内部表 `schema_migrations`（不一定导出）：`id, from_version, to_version, migration_name, applied_at, checksum, status, error_message`。

## 10. 旧存档兼容原则

只向前兼容同一主版本内可迁移旧存档。无法迁移时拒绝导入并提示，不做猜测性修复。


# 十三、Defiance in Phlan 测试数据映射


注意：以下只提炼结构化测试类型，不复制或复述剧本文本原文，不作为程序内置剧本库。

## 1. Campaign 示例

```json
{
  "name": "Defiance 结构化测试战役",
  "ruleset_id": "DND_5E_2014_BASE",
  "test_purpose": "验证 V0.1 支持低等级多小任务、NPC、地点、检定、战斗、奖励、日志连续性",
  "current_location_note": "起始据点",
  "notes": "仅作为结构化测试，不内置剧本文本。"
}
```

## 2. Session 示例

- Mission 1 测试：交易、欺瞒、巧手、自然检定、伏击战斗、奖励记录。
- Mission 2 测试：救援、追踪、察觉、求生、野外地点、敌对单位。
- Mission 3 测试：调查墓穴、不死生物线索、状态/豁免、地下地点。

## 3. NPC 示例类型

| 类型 | 对应表 | 测试字段 |
|---|---|---|
| 任务发布者 | npcs | identity、faction、attitude、player_known_info |
| 旅店相关 NPC | npcs/locations | location_id、personality、goal |
| 阵营代理人 | npcs | faction、dm_secret、source_type=scenario_summary |
| 被救援者 | npcs/quests | alive_status、quest 关联 |
| 敌对谈判者 | npcs/encounter_creatures | attitude、alive_status、combat 关联 |
| 城市守卫 | npcs/encounter_creatures | attitude、location_id |
| 不死生物线索相关人物 | npcs/quests/locations | clues_text、dm_secret |

## 4. Location 示例类型

| 类型 | 对应字段 |
|---|---|
| 起始据点 | location_type=building, current_status=normal |
| 交易地点 | location_type=building/wilderness, danger_level=risky |
| 野外追踪地点 | location_type=wilderness, current_status=changed |
| 洞穴 / 巢穴 | location_type=dungeon, danger_level=dangerous |
| 墓地 / 地下墓穴 | location_type=dungeon, danger_level=dangerous |
| 战斗区域 | combat.location_id |
| 隐藏出口 / 陷阱地点 | locations.notes / campaign_logs / state_change_candidates |

## 5. Quest 示例类型

- 交易与追踪任务：目标列表、欺瞒/巧手结果、是否拿到目标物、奖励候选。
- 救援任务：被救者状态、敌对单位、任务成功/失败。
- 调查墓穴任务：地点状态、线索、敌对不死生物、状态/豁免。

## 6. DiceRoll 示例

| 检定/投骰 | roll_type | 关键字段 |
|---|---|---|
| 欺瞒检定 | skill_check | skill_key=deception, actor_id, dc, dm_ruling_result |
| 巧手检定 | skill_check | skill_key=sleight_of_hand, raw_rolls, modifier_breakdown |
| 自然检定 | skill_check | skill_key=nature, dc, information_only 可用 |
| 体质豁免 | saving_throw | ability_key=con, condition candidate |
| 求生检定 | skill_check | skill_key=survival |
| 察觉检定 | skill_check | skill_key=perception |
| 隐匿检定 | skill_check | skill_key=stealth |
| 敏捷豁免 | saving_throw | ability_key=dex, condition result |
| 攻击骰 | attack | target_ac, system_hint_result, dm_ruling_result |
| 伤害骰 | damage | damage_expression, damage_type, HP candidate |

## 7. Combat 示例

- 盗贼类遭遇：多个 encounter_creatures，initiative_order，net/restrained 状态备注。
- 哥布林 / 狼 / 熊地精类遭遇：不同 AC/HP/attack_bonus/damage_expression 的临时单位。
- 不死生物遭遇：condition_notes、damage_type、DM 裁定、任务状态候选。

## 8. Condition 示例

- `blinded`：由失败豁免或场景效果造成，记录 duration_text。
- `restrained`：由陷阱/网/束缚造成，记录移除条件备注。
- `poisoned` 或 `custom`：只记录效果摘要，不自动执行完整规则。
- `unconscious`：HP 到 0 后由 DM 确认。

## 9. Reward 示例

- 金币：reward_type=gold, unit=gp。
- 药水：reward_type=item, name=Potion-like item summary，不内置非授权原文。
- XP：reward_type=xp。
- downtime：reward_type=downtime, unit=day。
- renown：reward_type=renown, unit=point。
- 物品备注：reward_type=custom 或 inventory_items P2。

## 10. CampaignLog 示例

- 剧情事件：队伍接受任务。
- 投骰事件：欺瞒/巧手/自然检定。
- DM 裁定：成功、失败、部分成功、需要后续检定。
- 战斗开始：记录战斗、地点、参战者。
- HP 变化：旧值、新值、原因、确认人。
- 任务状态变化：active → completed/failed。
- AI 总结被确认：AIDraft 采纳写入 Session.summary。
- 状态变更候选被采纳 / 拒绝：StateChangeCandidate 状态变化。


# 十四、数据一致性风险清单

| 风险 | 严重性 | 防护方案 |
| --- | --- | --- |
| 日志和当前状态混在一起 | 高 | CampaignLog 只记历史；正式状态在 CharacterStats/NPC/Location/Quest。 |
| AI 草稿污染正式数据 | 高 | AI 只能写 ai_drafts；采纳后 service 层写正式表。 |
| 状态变更候选自动应用 | 高 | state_change_candidates.pending 不得触发正式写入。 |
| DiceRoll 只存总值 | 高 | raw_rolls、selected_roll、modifier_breakdown 必填。 |
| DM override 没有原因 | 高 | dm_ruling_note/manual_override_reason 必填约束。 |
| 删除对象后日志引用断裂 | 高 | 核心对象软删除；多态引用保留 name_snapshot。 |
| NPC/Location/Quest 重名混淆 | 中高 | 不要求名称唯一；UI 显示 ID/身份/地点辅助区分。 |
| EncounterCreature 被做成怪物库 | 中高 | 字段保持简表；不加 CR、完整动作、传奇动作、图鉴。 |
| RuleEntry 无来源 | 高 | source_type 必填；official/srd 的 source_reference 条件必填。 |
| official/SRD 被 AI 自动创建 | 高 | service 层禁止 created_by=ai 时 source_type=srd/official。 |
| 导入失败覆盖旧数据 | 高 | V0.1 禁止覆盖式导入；导入前备份；事务回滚。 |
| schemaVersion 迁移失败 | 高 | 迁移前备份；无脚本拒绝导入。 |
| 备份文件损坏 | 高 | 保存 checksum_sha256 与 file_size，恢复前校验。 |
| CampaignLog 被 UI 操作污染 | 中 | 明确必须写/不应写规则；筛选查看不写日志。 |
| 多态关联失控 | 中高 | 枚举限定 related_type；保存 name_snapshot；必要时后期拆中间表。 |
| Session 缺失导致日志无法聚合 | 中高 | 新建日志默认 current_session_id；无 active session UI 提示。 |
| 2014/2024 规则字段混算 | 高 | ruleset_id 阻断；V0.1 不自动迁移/混算。 |


# 十五、给 AI 架构 AI 的数据接口要求

| AI功能 | 必须读取 | 只能写入 |
| --- | --- | --- |
| 生成 NPC | 读取 campaign、current session、相关 locations、已存在 npcs 摘要、dm_notes、ruleset_id | 写 ai_drafts：draft_type=npc，target_module=npc，context_snapshot，generated_content。 |
| 生成 Location | 读取 campaign、父级 locations、相关 quests/npcs、当前地点、风格备注 | 写 ai_drafts：draft_type=location。 |
| 生成 QuestHook | 读取 campaign、current session、相关 npcs/locations、未完成 quests、最近 logs | 写 ai_drafts：draft_type=quest_hook。 |
| 总结 Session | 读取指定 session 的 campaign_logs、dice_rolls、combats、rewards、相关对象当前状态 | 写 ai_drafts：draft_type=session_summary；不得改 Session.summary。 |
| 提取 StateChangeCandidate | 读取 session logs、dice rolls、combat results、confirmed AI summary | 写 state_change_candidates 或 ai_drafts draft_type=state_change_candidate。 |
| 解释规则 | 只能读取命中的 rule_entries：title/category/content_summary/source_type/source_reference/ruleset_id/verified_status | 写 ai_drafts：draft_type=rule_explanation，source_rule_entry_ids。 |
| context_snapshot | 每次 AI 调用必须保存读取对象 ID、名称快照、摘要、时间、schemaVersion | 用于复盘，避免 AI 事后不可解释。 |


## AI 不能直接写入的正式表

`campaigns`、`sessions`、`characters`、`character_stats`、`skill_proficiencies`、`saving_throw_proficiencies`、`npcs`、`locations`、`quests`、`combats`、`combat_participants`、`encounter_creatures`、`rule_entries`、`rewards`、`world_state_summaries`。

## AI 采纳后由普通程序逻辑写入的表

- NPC 草稿采纳 → `npcs` + `campaign_logs`
- Location 草稿采纳 → `locations` + `campaign_logs`
- QuestHook 草稿采纳 → `quests` + `campaign_logs`
- SessionSummary 草稿采纳 → `sessions.summary` 或 `world_state_summaries` + `campaign_logs`
- StateChangeCandidate 采纳 → 对应正式表 + `campaign_logs`
- RuleExplanation 采纳 → `rule_entries.source_type=ai_explanation/temporary_ruling` + `campaign_logs`


# 十六、给 Claude Code 的建模要求

| 约束 | 要求 |
| --- | --- |
| 技术栈 | 推荐 SQLite + Prisma。 |
| 命名 | 所有表名、字段名使用 snake_case。 |
| ID | 所有 ID 使用 string uuid/cuid，不用自增整数作为公开引用。 |
| 时间 | 时间字段使用 ISO datetime。 |
| JSON字段 | raw_rolls、modifier_breakdown、context_snapshot、related_ids、export_payload 等可用 JSON。 |
| 禁止 JSON blob | 不要把所有内容塞进一个 JSON blob；核心字段必须结构化。 |
| 前端状态 | 不要让核心数据只存在前端状态。 |
| 删除 | 不允许硬删除核心对象，除非是备份文件清理。 |
| 导入 | 导入前必须校验 schemaVersion、对象数量、必填字段、ID 冲突。 |
| 备份 | 重大操作前必须备份。 |
| AI 权限 | AI 不能直接写正式表。 |
| Service 层 | 所有正式写入必须通过普通 service 层。 |
| DM override | 所有 DM override 必须留痕。 |
| Schema 变更 | 所有 schema 变更必须更新 schemaVersion。 |
| 迁移 | 必须提供 migration 记录与旧存档兼容策略。 |


# 十七、数据管理阶段最终结论

| 裁决项 | 结论 |
| --- | --- |
| 是否允许进入 AI 架构 AI 阶段 | 允许。前提是 AI 只写 AIDraft / StateChangeCandidate，不直接写正式表。 |
| 是否需要产品经理 AI 小修 | 不需要。当前 PRD + v0.1.1 足够。 |
| 是否需要规则档案 AI 小修 | 不需要。规则边界足够进入建模。 |
| 是否存在必须由制作人 AI 重新裁决的问题 | 不存在。除非有人要求加入完整规则引擎、完整 AI DM、完整怪物库、自动战斗裁判等。 |
| Claude Code 第一阶段必须实现 | campaigns、sessions、characters、character_stats、skill_proficiencies、saving_throw_proficiencies、dice_rolls、campaign_logs、ai_drafts、backups。 |
| V0.1 Beta / Final 必须实现 | npcs、locations、quests、combats、combat_participants、encounter_creatures、rule_entries、state_change_candidates、rewards。 |
| 可延后到 P2 / V0.2 | inventory_items、spell_resources、world_state_summaries、rule_collections、favorite_rules、export_records、import_records，以及 condition_instances、monster_templates、完整物品/法术/怪物库。 |
| 进入 AI 架构阶段必须携带的数据约束 | 日志不是状态；AI 草稿不是事实；状态候选不是正式状态；RuleEntry 是规则解释唯一依据；DiceRoll 保存原始骰面；HP/状态/命中/扣血必须 DM 确认。 |


## 数据管理阶段裁决

**通过数据管理阶段。**

本文档可以交给 Claude Code 开始 SQLite / Prisma schema 设计。开发顺序建议：先建 P0 表与导入导出/备份底座，再建 P1 的 NPC/Location/Quest/Combat/RuleEntry/StateChangeCandidate，最后再考虑 P2 的物品、法术资源、世界摘要与规则收藏。
