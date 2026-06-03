# DND跑团程序 V0.1 PRD 修订补丁 v0.1.1

文档性质：PRD 增量修订补丁  
适用对象：《DND跑团程序 V0.1 PRD 产品需求文档》  
修订方式：不重写原 PRD，只对指定章节进行补充、替换或约束强化  
修订结论：本补丁合并后，PRD 可进入规则档案 AI 阶段  

---

# 一、补充 V0.1 发布门槛定义

## 修订位置

建议插入到原 PRD：

- 「一、PRD 总览」
- 「5. V0.1 成功标准」之后

## 新增内容

## 5.1 V0.1 发布阶段定义

V0.1 分为 Alpha、Beta、Final 三个发布门槛。三者不是功能愿景，而是开发与验收分层。

### V0.1 Alpha

#### 定义

V0.1 Alpha 是最小闭环验证版本。

#### 发布条件

P0 功能跑通即可。

#### Alpha 必须验证

1. 能创建战役。
2. 能创建角色。
3. 能创建 NPC / 地点 / 任务的基础资料。
4. 能投骰。
5. 投骰结果能写入 CampaignLog。
6. 能手动记录日志。
7. 能保存本地数据。
8. 能重新打开后继续使用。
9. 能导出基础 JSON。
10. AI 草稿能生成，但只要确认机制存在即可，不要求所有 AI 工作流完整。

#### Alpha 不代表

Alpha 不代表完整 V0.1 验收通过。

Alpha 不要求：

1. P1 全部完成。
2. Defiance in Phlan Mission 1–3 全流程通过。
3. 轻量战斗完整验收通过。
4. AI Session 总结完整可用。

---

### V0.1 Beta

#### 定义

V0.1 Beta 是真实剧本流程测试版本。

#### 发布条件

P0 + P1 功能基本跑通。

#### Beta 必须验证

1. P0 功能稳定可用。
2. P1 轻量战斗记录可跑通。
3. 遭遇单位手动录入可用。
4. Session 实体可用。
5. AI Session 总结可生成草稿。
6. AI 状态变更候选可生成并等待 Richard 确认。
7. CampaignLog 可按 Session 聚合。
8. Markdown 日志可按 Session 导出。
9. 可以开始使用 Defiance in Phlan 的 Mission 1–3 做结构化测试。

#### Beta 允许存在的问题

1. UI 不够美观。
2. 部分 P2 功能不存在。
3. 战斗摘要自动生成不完整。
4. 状态倒计时可先用手动备注替代。
5. 遭遇单位快捷模板库可不存在。

---

### V0.1 Final

#### 定义

V0.1 Final 是完整 V0.1 验收版本。

#### 发布条件

P0 + P1 必须通过 QA。

#### Final 必须满足

1. P0 全部通过 QA。
2. P1 全部通过 QA。
3. 轻量战斗记录页通过 QA。
4. 遭遇单位手动录入基础实体通过 QA。
5. Session 模块通过 QA。
6. AI 草稿确认流程通过 QA。
7. AI 规则解释边界通过 QA。
8. 非标准行动 / 快速裁定流程通过 QA。
9. 导入错误 JSON 不破坏旧数据。
10. 关闭重开后数据仍在。

#### Final 不要求

P2 不阻塞 V0.1 Final 发布。

P3 明确不做。

---

## 5.2 发布门槛总表

| 阶段 | 必须完成 | 是否可用于真实测试 | 是否代表 V0.1 完整验收 |
|---|---|---:|---:|
| V0.1 Alpha | P0 跑通 | 可用于最小闭环验证 | 否 |
| V0.1 Beta | P0 + P1 基本跑通 | 可用于 Defiance Mission 1–3 测试 | 否 |
| V0.1 Final | P0 + P1 通过 QA | 可作为 V0.1 正式自用版本 | 是 |

---

# 二、修订 Encounter Creature / 遭遇单位优先级

## 修订位置

原 PRD 中：

- 「二、V0.1 功能优先级总表」
- 「P1」
- 「P2」
- 「五、字段需求」
- 「11. Encounter Creature / 遭遇单位简表」
- 「十三、Claude Code 开发任务拆分建议」

均需应用本补丁。

---

## 2.1 优先级修订

### 原规则

原 PRD 将“遭遇单位简表 / Encounter Creature 快捷模板库”列为 P2。

### 修订后规则

Encounter Creature 拆分为两层：

| 功能 | 新优先级 | 是否阻塞 V0.1 Final | 说明 |
|---|---:|---:|---|
| 遭遇单位手动录入基础实体 | P1 | 是 | 必须进入 V0.1 Final |
| 快捷模板库 / 复用常见敌人模板 / 批量添加 / 怪物图鉴 | P2 | 否 | 不阻塞 V0.1 |

---

## 2.2 P1：遭遇单位手动录入基础实体

### 产品判断

必须做，P1。

### 用户价值

Richard 在跑低等级遭遇时，需要快速录入敌人、友方、临时单位，而不必创建完整 NPC，也不必内置完整怪物库。

### 使用场景

战斗中临时出现 4 名盗贼、2 只狼、1 个陷阱召唤物。Richard 只需要录入名称、AC、HP、攻击加值、伤害表达式，即可加入战斗。

### 需求描述

V0.1 Final 必须支持手动创建 Encounter Creature，并添加到轻量战斗。

### 字段要求

| 字段名 | 中文名 | 字段类型 | 必填 | 默认值 | 可编辑 | 是否进入日志 | 是否需要确认 | 备注 |
|---|---|---|---:|---|---:|---:|---:|---|
| id | 遭遇单位 ID | string/uuid | 是 | 自动生成 | 否 | 是 | 否 | 唯一 ID |
| campaign_id | 所属战役 | string/uuid | 是 | 当前战役 | 否 | 否 | 否 | 必须绑定战役 |
| session_id | 所属 Session | string/uuid/null | 否 | 当前 Session | 是 | 否 | 否 | 可空 |
| name | 名称 | string | 是 | 空 | 是 | 是 | 是 | 空名称禁止保存 |
| armor_class | AC | integer | 是 | 10 | 是 | 是 | 是 | 手动录入 |
| max_hp | 最大 HP | integer | 是 | 1 | 是 | 是 | 是 | 必须大于 0 |
| current_hp | 当前 HP | integer | 是 | max_hp | 是 | 是 | 是 | 可为 0 |
| temporary_hp | 临时 HP | integer | 是 | 0 | 是 | 是 | 是 | 单独字段 |
| attack_bonus | 攻击加值 | integer | 是 | 0 | 是 | 是 | 是 | 可为负数 |
| damage_expression | 伤害表达式 | string | 否 | 空 | 是 | 是 | 是 | 如 1d6+2 |
| damage_type | 伤害类型 | string/null | 否 | null | 是 | 否 | 是 | 如 piercing / slashing / fire |
| condition_notes | 状态备注 | text | 否 | 空 | 是 | 是 | 是 | 不做完整状态引擎 |
| source_note | 来源备注 | text | 否 | manual | 是 | 否 | 是 | 如“手动录入”“剧本摘要”“临时敌人” |
| faction | 阵营分类 | enum | 是 | enemy | 是 | 是 | 是 | enemy / ally / neutral / party |
| notes | 备注 | text | 否 | 空 | 是 | 否 | 是 | 战术、特性、DM 备注 |
| created_at | 创建时间 | datetime | 是 | now | 否 | 否 | 否 | 系统生成 |
| updated_at | 更新时间 | datetime | 是 | now | 否 | 否 | 否 | 自动更新 |

---

## 2.3 P1 遭遇单位操作按钮

| 按钮 | 所属页面 | 操作结果 | 是否写入 CampaignLog | 是否需要确认 |
|---|---|---|---:|---:|
| 新建遭遇单位 | 轻量战斗页 | 打开手动录入表单 | 否 | 否 |
| 保存遭遇单位 | 轻量战斗页 | 创建 Encounter Creature | 是 | 是 |
| 加入战斗 | 轻量战斗页 | 添加为参战者 | 是 | 否 |
| 修改 HP | 轻量战斗页 | 更新 current_hp / temporary_hp | 是 | 是 |
| 添加状态备注 | 轻量战斗页 | 更新 condition_notes | 是 | 是 |
| 编辑遭遇单位 | 轻量战斗页 | 修改基础字段 | 关键字段写入 | 是 |
| 归档遭遇单位 | 轻量战斗页 | status=archived，如实现 | 是 | 是 |

---

## 2.4 P2：快捷模板库 / 复用 / 批量添加 / 怪物图鉴

### 产品判断

可延后，P2。

### 明确不阻塞

以下功能不阻塞 V0.1 Alpha、Beta、Final：

1. 常见敌人快捷模板库。
2. 批量添加 4 个同类敌人。
3. 怪物图鉴。
4. 从规则库自动生成怪物。
5. 导入完整怪物数据。
6. 怪物 CR / XP 自动计算。
7. 怪物完整特性、动作、反应、传奇动作。

### V0.1 替代方案

P1 的手动 Encounter Creature 足够支持 V0.1 轻量战斗测试。

---

# 三、补充 Session 最小实体

## 修订位置

建议在原 PRD：

- 「五、字段需求」
- 「1. Campaign 战役」之后

新增：

- 「1.1 Session 跑团场次」

同时修订 CampaignLog、Combat / Encounter、AI 总结、Markdown 导出相关描述。

---

## 3.1 新增 Session 模块

## 1.1 Session 跑团场次

### 产品判断

必须做，P0。

### 用户价值

Richard 需要按一次跑团、一次小任务、一次测试流程来组织日志、战斗、AI 总结和导出内容。没有 Session，CampaignLog 会变成无限长流水账，AI 总结也难以限定范围。

### 使用场景

Richard 使用 Defiance in Phlan 测试 Mission 1 时，创建 Session：`Mission 1 测试 - 谷仓交易与伏击`。所有投骰、剧情日志、战斗记录、AI 总结都关联到该 Session。

---

## 3.2 Session 字段需求

| 字段名 | 中文名 | 字段类型 | 必填 | 默认值 | 可编辑 | 是否进入日志 | 是否需要确认 | 备注 |
|---|---|---|---:|---|---:|---:|---:|---|
| id | Session ID | string/uuid | 是 | 自动生成 | 否 | 是 | 否 | 唯一 ID |
| campaign_id | 所属战役 | string/uuid | 是 | 当前战役 | 否 | 否 | 否 | 外键 |
| title | Session 标题 | string | 是 | 未命名 Session | 是 | 是 | 是 | 可用 Mission 名称或日期 |
| session_index | Session 序号 | integer | 是 | 自动递增 | 是 | 是 | 是 | 可手动修正 |
| status | Session 状态 | enum | 是 | planned | 是 | 是 | 是 | planned / active / ended |
| started_at | 开始时间 | datetime/null | 否 | null | 否 | 是 | 是 | 开始 Session 时写入 |
| ended_at | 结束时间 | datetime/null | 否 | null | 否 | 是 | 是 | 结束 Session 时写入 |
| summary | Session 摘要 | text | 否 | 空 | 是 | 是 | 是 | 可由 AI 总结草稿确认后写入 |
| current_location_id | 当前地点 | string/uuid/null | 否 | null | 是 | 是 | 是 | 关联 Location |
| notes | 备注 | text | 否 | 空 | 是 | 否 | 是 | 普通修改不污染日志 |
| created_at | 创建时间 | datetime | 是 | now | 否 | 否 | 否 | 系统生成 |
| updated_at | 更新时间 | datetime | 是 | now | 否 | 否 | 否 | 自动更新 |

---

## 3.3 Session 与其他模块关系

### CampaignLog

CampaignLog 必须可以关联 `session_id`。

修订要求：

1. 新建 CampaignLog 时，默认关联当前 active Session。
2. 如果没有 active Session，允许 session_id 为空，但 UI 应提示“当前没有进行中的 Session”。
3. 日志页必须支持按 Session 筛选。
4. AI 总结必须基于 session_id 聚合日志。

### Combat / Encounter

Combat / Encounter 必须可以关联 `session_id`。

修订要求：

1. 新建战斗时，默认关联当前 active Session。
2. 战斗日志写入 CampaignLog 时，同步写入 session_id。
3. 结束战斗后，战斗摘要归属于该 Session。
4. 若战斗没有 session_id，AI Session 总结默认不纳入，除非 Richard 手动选择包含。

### AI Session 总结

AI Session 总结必须基于 `session_id` 聚合日志。

输入范围：

1. 当前 Session 的 CampaignLog。
2. 当前 Session 的 DiceRoll。
3. 当前 Session 的 Combat / Encounter。
4. 当前 Session 关联的 NPC / Location / Quest 变更。
5. Richard 手动勾选的额外历史日志，可选。

输出仍进入 AIDraft，不自动修改正式状态。

### Markdown 日志导出

Markdown 日志导出必须支持按 Session 导出。

导出内容至少包括：

1. Session 标题。
2. Session 序号。
3. 开始时间。
4. 结束时间。
5. 当前地点。
6. 日志列表。
7. 骰子记录。
8. DM 裁定。
9. 战斗摘要。
10. AI 总结，如已确认。
11. 奖励记录。
12. 状态变更记录。

---

# 四、修订页面实现建议

## 修订位置

建议插入到原 PRD：

- 「三、页面清单」开头

原 16 个页面作为产品规格保留，但实际 V0.1 UI 主入口不应超过 8 个。

---

## 新增内容

# 三、页面实现修订：V0.1 UI 主入口建议

原 PRD 保留 16 个页面作为产品规格和模块说明。  
但 V0.1 实际 UI 不应按 16 个独立入口实现，否则跑团时跳转过多，会打断 DM 流程。

V0.1 实际主入口建议合并为不超过 8 个。

---

## 1. 战役列表 / 数据管理

### 合并页面

1. 战役列表页。
2. 导入 / 导出 / 备份页。

### 页面目的

作为程序启动后的第一个入口，负责战役选择和数据安全操作。

### 包含功能

1. 新建战役。
2. 进入战役。
3. 归档/恢复/软删除战役。
4. 导出完整战役 JSON。
5. 导入战役 JSON。
6. 自动备份状态查看。
7. 手动备份。
8. 从备份恢复。

---

## 2. 战役中控台 / Session

### 合并页面

1. 战役首页 / 中控台。
2. 当前 Session 管理。
3. 当前状态概览。
4. 快速日志入口。
5. 非标准行动 / 快速裁定入口。

### 页面目的

作为跑团中的主工作台。

### 包含功能

1. 当前战役摘要。
2. 当前 active Session。
3. 当前地点。
4. 当前任务。
5. 重要 NPC。
6. 最近日志。
7. 快速日志。
8. 快速裁定。
9. 快速投骰入口。
10. AI 总结当前 Session。
11. 待确认 AI 状态变更候选。

---

## 3. 队伍与角色

### 合并页面

1. 角色卡列表页。
2. 角色卡详情页。

### 页面目的

集中管理玩家角色和角色当前状态。

### 包含功能

1. 角色列表。
2. 角色详情。
3. HP / 临时 HP。
4. AC。
5. 技能/豁免。
6. 状态备注。
7. 快捷技能检定。
8. 快捷豁免。
9. 快速修改 HP。

---

## 4. 世界资料库

### 合并页面

1. NPC 列表页。
2. NPC 详情页。
3. 地点列表页。
4. 地点详情页。
5. 任务列表页。
6. 任务详情页。

### 页面目的

用 Tab 管理 NPC、地点、任务，减少页面跳转。

### Tab 建议

1. NPC。
2. 地点。
3. 任务。

### 包含功能

1. 新建 NPC / 地点 / 任务。
2. 查看详情。
3. 编辑。
4. 归档。
5. 软删除。
6. 关联对象。
7. AI 生成草稿入口。
8. 状态变更记录。

---

## 5. 骰子与检定

### 实现形态

建议作为：

1. 常驻抽屉。
2. 浮动面板。
3. 顶部快捷入口。
4. 独立页面可选，但不能只能通过独立页面使用。

### 页面目的

让 Richard 在任何跑团场景中都能快速投骰。

### 包含功能

1. 自定义骰子表达式。
2. 属性检定。
3. 技能检定。
4. 豁免检定。
5. 攻击骰。
6. 伤害骰。
7. 优势/劣势。
8. DC。
9. DM 裁定。
10. 非标准行动关联投骰。
11. 自动写入 CampaignLog。

---

## 6. 轻量战斗

### 合并页面

1. 轻量战斗记录页。
2. 遭遇单位手动录入。
3. 战斗内投骰。
4. HP / 状态管理。

### 页面目的

支持低等级遭遇战，不做地图，不做完整 VTT。

### 包含功能

1. 新建战斗。
2. 添加角色。
3. 添加 NPC。
4. 新建并添加 Encounter Creature。
5. 先攻排序。
6. 当前回合。
7. 当前轮。
8. 攻击骰。
9. 伤害骰。
10. HP 修改。
11. 状态备注。
12. 非标准行动 / 快速裁定。
13. 结束战斗。
14. 写入战斗日志。

---

## 7. 日志与回顾

### 合并页面

1. CampaignLog。
2. 日志搜索。
3. Session 总结。
4. Markdown 导出。
5. AI Session 总结入口。

### 页面目的

用于复盘、查询、导出、总结。

### 包含功能

1. 按 Session 查看日志。
2. 搜索日志。
3. 筛选日志类型。
4. 查看骰子记录。
5. 查看 DM 裁定。
6. 编辑日志。
7. 导出 Session Markdown。
8. AI 总结 Session。
9. AI 提取状态变更候选。

---

## 8. 规则与 AI 草稿

### 合并页面

1. 规则查询页。
2. AI 草稿区。
3. AI 规则解释草稿。
4. 临时裁定保存入口。

### 页面目的

集中处理规则检索、AI 草稿、AI 解释和确认流程。

### 包含功能

1. RuleEntry 查询。
2. 规则分类筛选。
3. AI 基于 RuleEntry 解释规则。
4. 查询不到时提示 DM 临时裁定。
5. 保存临时裁定为 RuleEntry。
6. AI NPC / 地点 / 任务草稿。
7. AI Session 总结草稿。
8. AI 状态变更候选。
9. 采纳 / 修改 / 拒绝 / 归档。

---

# 五、修订日志写入规则

## 修订位置

替换原 PRD：

- 「七、日志规则」

原内容可保留为参考，但以本补丁的“两类日志规则”为准。

---

# 七、日志规则 v0.1.1

CampaignLog 是跑团历史，不是所有 UI 操作流水账。  
V0.1.1 起，日志写入分为两类：

1. 必须写入 CampaignLog。
2. 不应污染 CampaignLog。

---

## 1. 必须写入 CampaignLog

以下操作必须自动写入 CampaignLog。

| 操作 | 日志类型 | 写入内容 |
|---|---|---|
| 投骰 | check / save / attack / damage / custom | 表达式、原始骰面、加值、总值、行动者、目标、用途 |
| DM 裁定 | ruling | 裁定结果、说明、关联骰子或行动 |
| HP 变化 | combat / character | 对象、旧 HP、新 HP、临时 HP、原因 |
| 状态变化 | combat / character / npc | 状态名称、添加/移除、来源、备注 |
| 任务状态变化 | quest | 任务、旧状态、新状态、原因 |
| NPC 生死变化 | npc | NPC、旧状态、新状态、原因 |
| NPC 态度变化 | npc | NPC、旧态度、新态度、原因 |
| 地点状态变化 | location | 地点、旧状态、新状态、原因 |
| 战斗开始 | combat | 战斗名称、Session、地点、参战者 |
| 战斗结束 | combat | 战斗名称、轮数、结果摘要、奖励候选 |
| 奖励发放 | item / reward / quest | 奖励内容、对象、来源任务 |
| AI 草稿被采纳 | ai | 草稿类型、目标模块、写入对象 |
| AI 状态变更候选被采纳 | ai | 目标对象、旧状态、新状态、证据日志 |
| AI 状态变更候选被拒绝 | ai | 目标对象、拒绝原因 |
| 导入 | system | 文件名、对象数量、结果 |
| 恢复备份 | system | 备份文件、恢复时间、结果 |
| 重大删除 / 归档 | system | 对象类型、对象名称、原因 |

---

## 2. 不应污染 CampaignLog

以下操作默认不写入 CampaignLog。

| 操作 | 原因 |
|---|---|
| 普通备注修改 | 只更新对象 updated_at |
| 拼写修正 | 不属于跑团事件 |
| 筛选 | UI 行为 |
| 查看 | UI 行为 |
| 排序 | UI 行为 |
| 打开页面 | UI 行为 |
| 搜索查询 | UI 行为 |
| 小幅描述润色 | 不改变正式世界状态 |
| AI 草稿未采纳前的普通编辑 | 草稿不等于事实 |
| 切换 Tab | UI 行为 |
| 展开/折叠面板 | UI 行为 |
| 临时输入但未保存 | 无需记录 |

---

## 3. 灰区处理规则

以下操作由 UI 提供“是否记录到日志”选项：

| 操作 | 默认行为 |
|---|---|
| 修改 NPC 性格描述 | 默认不写，除非勾选“记录为 NPC 变化” |
| 修改地点描述 | 默认不写，除非改变 current_status |
| 修改任务奖励文本 | 默认不写，除非执行奖励发放 |
| 编辑 Session summary | 默认不写，确认最终摘要时写 |
| 修改 RuleEntry 普通说明 | 默认不写，保存临时裁定时写 |
| 编辑 AI 草稿文本 | 默认不写，采纳/拒绝时写 |

---

## 4. 日志与状态分离原则

1. CampaignLog 记录历史。
2. NPC / Location / Quest / CharacterStats 记录当前状态。
3. AI 草稿不属于历史事实。
4. AI 草稿被采纳后，才写入正式模块和 CampaignLog。
5. 普通文本润色不应制造伪历史。

---

# 六、强化 AI 规则解释边界

## 修订位置

应用到原 PRD：

- 「14. 规则查询页」
- 「15. AI 草稿区」
- 「八、AI 草稿确认流程」
- 「十一、验收标准：规则查询」

---

# 规则查询页补丁 v0.1.1

## AI 规则解释边界

### 1. AI 规则解释必须基于 RuleEntry

当 Richard 在规则查询页点击“AI 解释规则”时，系统必须先检索 RuleEntry。

AI 输入上下文只能包含：

1. 命中的 RuleEntry。
2. 该 RuleEntry 的 source_type。
3. 该 RuleEntry 的 source_reference。
4. 该 RuleEntry 的 ruleset_id。
5. 该 RuleEntry 的 content_summary。
6. Richard 的问题。

AI 不得直接凭模型记忆生成官方规则解释。

---

### 2. RuleEntry 查到结果时

如果 RuleEntry 查到结果，AI 可以基于条目解释。

AI 输出必须显示：

1. 使用了哪些 RuleEntry。
2. 来源类型：SRD / official / homebrew / temporary_ruling / ai_explanation / note。
3. 规则版本 ruleset_id。
4. 是否需要 DM 裁定。
5. 是否存在未核验内容。

输出必须进入 AIDraft，draft_type=rule_explanation。

---

### 3. RuleEntry 查不到结果时

如果 RuleEntry 查不到结果，AI 不得补写规则。

UI 必须显示固定提示：

> 当前规则库未找到明确规则依据，请由 DM 临时裁定。

系统可以提供两个按钮：

1. 记录 DM 临时裁定。
2. 新建 RuleEntry。

不得显示“AI 猜测的官方规则”。

---

### 4. 保存临时裁定

如果 Richard 保存临时裁定，系统写入 RuleEntry。

字段要求：

| 字段 | 值 |
|---|---|
| source_type | temporary_ruling |
| ruleset_id | 当前 Campaign.ruleset_id |
| verified_status | unverified 或 dm_confirmed |
| requires_dm_judgment | true |
| campaign_id | 当前战役 ID |
| created_from | quick_ruling 或 rule_query |
| created_by | Richard |

同时写入 CampaignLog，log_type=ruling。

---

### 5. AI 规则解释默认是草稿

AI 规则解释默认不进入正式规则库。

只有 Richard 点击“保存为规则条目”或“保存为临时裁定”后，才写入 RuleEntry。

---

## AI 草稿区补丁 v0.1.1

AI 草稿区必须明确展示 rule_explanation 类型草稿的状态。

### 规则解释草稿状态

| 状态 | 含义 | 是否进入正式规则库 |
|---|---|---:|
| draft | AI 已生成但未处理 | 否 |
| pending | 等待 Richard 处理 | 否 |
| confirmed | Richard 确认并保存 | 是 |
| rejected | Richard 拒绝 | 否 |
| archived | 归档，不再处理 | 否 |

### rule_explanation 采纳动作

采纳 rule_explanation 时，Richard 必须选择一种保存方式：

1. 保存为 RuleEntry：source_type=ai_explanation。
2. 保存为临时裁定：source_type=temporary_ruling。
3. 仅保存为 Session 备注：写入 CampaignLog，不进入 RuleEntry。
4. 拒绝：不写入正式模块。

### 禁止行为

1. AI 不得自动创建 official 类型 RuleEntry。
2. AI 不得自动创建 SRD 类型 RuleEntry。
3. AI 不得把未检索到的内容写成“官方规则”。
4. AI 不得在 RuleEntry 无结果时输出具体规则结论。
5. AI 不得自动裁定玩家行动是否合法。

---

## 规则查询验收标准补丁

V0.1 Final 必须通过以下规则边界测试：

1. RuleEntry 有结果时，AI 解释必须引用该条目。
2. RuleEntry 无结果时，显示固定提示：“当前规则库未找到明确规则依据，请由 DM 临时裁定。”
3. AI 不得凭模型记忆补规则。
4. 保存临时裁定后，RuleEntry.source_type 必须等于 temporary_ruling。
5. AI 规则解释未采纳前，不得进入正式规则库。
6. AI 规则解释被拒绝后，不影响 RuleEntry。
7. AI 规则解释被采纳后，必须写入 CampaignLog。

---

# 七、增加非标准行动 / 快速裁定入口

## 修订位置

建议插入到原 PRD：

- 「四、核心用户流程」
- 在「10. 记录一次剧情日志」之后新增：
  - 「10.1 非标准行动处理流程」

同时修订以下页面：

1. 战役中控台 / Session。
2. 骰子面板。
3. 轻量战斗页。
4. 战役日志页。

---

# 10.1 非标准行动处理流程

## 产品判断

必须做，P1。

## 用户价值

DND 的核心是玩家可以提出系统没有预设的行动。V0.1 不能把跑团做成只能点击固定按钮的电子游戏。

非标准行动处理流程用于让 Richard 快速记录玩家创意行动、临场判断、环境互动、突发后果，并允许 Session 结束后再补结构化信息。

## 设计目标

1. 不阻断跑团流程。
2. 不强迫 Richard 当场完整结构化。
3. 允许一句话先记录。
4. 允许后续补充行动者、目标、地点、任务、检定、后果。
5. 允许 DM 裁定覆盖程序建议。
6. 可以生成状态变更候选，但必须由 Richard 确认。

---

## 入口要求

以下位置必须有入口：

| 页面 / 模块 | 入口名称 | 用途 |
|---|---|---|
| 战役中控台 / Session | 快速日志 / 快速裁定 | 记录剧情、行动、临时判断 |
| 骰子面板 | 自定义行动 | 将投骰关联到非标准行动 |
| 轻量战斗页 | 自定义行动 / 快速裁定 | 处理战斗中的创意动作 |
| 战役日志页 | 补录非标准行动 | Session 后补充结构化信息 |

---

## 最小操作流程

1. Richard 点击“自定义行动 / 快速裁定 / 快速日志”。
2. 系统打开轻量表单。
3. Richard 先输入一句话行动描述。
4. Richard 可选择是否立即结构化。
5. 如果需要检定，系统跳转或展开骰子面板。
6. 投骰后，Richard 选择 DM 裁定结果。
7. 系统写入 CampaignLog。
8. 如勾选“生成状态变更候选”，系统创建 AIDraft，draft_type=state_change_candidate。
9. Session 结束后，Richard 可在日志与回顾页补充结构化字段。

---

## 字段需求

建议新增 `CustomActionLog` 或在 CampaignLog 中以 log_type=custom_action 实现。V0.1 可优先使用 CampaignLog 承载，不强制新建表。

| 字段名 | 中文名 | 字段类型 | 必填 | 默认值 | 可编辑 | 是否进入日志 | 是否需要确认 | 备注 |
|---|---|---|---:|---|---:|---:|---:|---|
| id | 行动记录 ID | string/uuid | 是 | 自动生成 | 否 | 是 | 否 | 若用 CampaignLog，可用 log_id |
| campaign_id | 所属战役 | string/uuid | 是 | 当前战役 | 否 | 否 | 否 | 必须绑定 |
| session_id | 所属 Session | string/uuid/null | 否 | 当前 Session | 是 | 是 | 否 | 可空但不建议 |
| actor_type | 行动者类型 | enum/null | 否 | null | 是 | 是 | 是 | character / npc / creature / custom |
| actor_id | 行动者 | string/uuid/null | 否 | null | 是 | 是 | 是 | 可空 |
| target_type | 目标类型 | enum/null | 否 | null | 是 | 是 | 是 | character / npc / creature / location / quest / custom |
| target_id | 目标 | string/uuid/null | 否 | null | 是 | 是 | 是 | 可空 |
| action_description | 行动描述 | text | 是 | 空 | 是 | 是 | 是 | 一句话即可 |
| related_location_id | 关联地点 | string/uuid/null | 否 | null | 是 | 是 | 是 | 可空 |
| related_quest_id | 关联任务 | string/uuid/null | 否 | null | 是 | 是 | 是 | 可空 |
| needs_roll | 是否需要检定 | boolean | 是 | false | 是 | 是 | 是 | 可后补 |
| check_type | 检定类型 | string/null | 否 | null | 是 | 是 | 是 | ability / skill / save / attack / custom |
| dice_roll_id | 关联投骰 | string/uuid/null | 否 | null | 是 | 是 | 否 | 可空 |
| dm_ruling | DM 裁定 | enum/string | 否 | null | 是 | 是 | 是 | 见裁定结果 |
| consequence | 后果 | text | 否 | 空 | 是 | 是 | 是 | 可后补 |
| create_state_candidate | 是否生成状态变更候选 | boolean | 是 | false | 是 | 是 | 是 | 生成 AIDraft |
| state_candidate_draft_id | 状态候选草稿 | string/uuid/null | 否 | null | 否 | 是 | 否 | AI 生成后回填 |
| created_at | 创建时间 | datetime | 是 | now | 否 | 否 | 否 | 系统生成 |
| updated_at | 更新时间 | datetime | 是 | now | 否 | 否 | 否 | 自动更新 |

---

## DM 裁定结果枚举

系统必须支持以下裁定结果：

| 裁定结果 | enum 建议值 | 说明 |
|---|---|---|
| 成功 | success | 行动达成目标 |
| 失败 | failure | 行动未达成目标 |
| 部分成功 | partial_success | 达成一部分 |
| 有代价的成功 | success_with_cost | 成功但付出代价 |
| 延迟成功 | delayed_success | 需要时间后生效 |
| 产生新风险 | new_risk | 行动引入新威胁 |
| 无效 | invalid | 行动无效或不成立 |
| 需要追加检定 | needs_followup_roll | 需要继续检定 |
| 自定义裁定 | custom | Richard 手写结果 |

---

## 非标准行动与骰子联动

如果 `needs_roll=true`：

1. 系统应允许选择检定类型。
2. 系统打开骰子面板。
3. 投骰结果写入 DiceRoll。
4. DiceRoll 关联 custom_action_log_id 或 CampaignLog.id。
5. Richard 选择 DM 裁定。
6. 最终写入 CampaignLog。

如果 `needs_roll=false`：

1. 允许 Richard 直接写 DM 裁定。
2. 可不创建 DiceRoll。
3. 仍可写入 CampaignLog。

---

## 非标准行动与 AI 状态候选

如果 Richard 勾选“生成状态变更候选”：

1. 系统读取该行动记录。
2. AI 生成候选变更。
3. 候选进入 AIDraft。
4. AI 不直接修改正式对象。
5. Richard 可采纳 / 修改 / 拒绝。
6. 采纳或拒绝必须写入 CampaignLog。

---

## 非标准行动日志写入规则

以下情况必须写入 CampaignLog：

1. 非标准行动被保存。
2. 非标准行动关联投骰。
3. DM 裁定被确认。
4. 后果字段被确认。
5. 状态变更候选被采纳或拒绝。

以下情况不应写入 CampaignLog：

1. 行动描述拼写修正。
2. 补充备注但不改变后果。
3. 调整关联对象但不改变事件含义。
4. AI 草稿未采纳前的普通编辑。

---

## 非标准行动验收标准

V0.1 Final 必须通过以下测试：

1. Richard 能在战役中控台用一句话记录非标准行动。
2. Richard 能在战斗中记录非标准行动。
3. Richard 能选择是否需要检定。
4. Richard 能将投骰结果关联到非标准行动。
5. Richard 能选择“成功 / 失败 / 部分成功 / 有代价成功 / 延迟成功 / 产生新风险 / 无效 / 需要追加检定 / 自定义裁定”。
6. 非标准行动能写入 CampaignLog。
7. 非标准行动不要求当场填写所有结构化字段。
8. Session 结束后可补充行动者、目标、地点、任务、后果。
9. 勾选“生成状态变更候选”后，只生成 AIDraft，不直接修改正式状态。
10. AI 候选变更必须由 Richard 采纳后才生效。

---

# 八、对原 PRD 优先级表的修订摘要

## P0 不变

P0 仍为最小闭环：

1. 战役管理。
2. 角色卡基础系统。
3. NPC / 地点 / 任务基础资料。
4. 骰子表达式。
5. 优势 / 劣势。
6. 技能检定。
7. 豁免检定。
8. 攻击骰 / 伤害骰基础记录。
9. CampaignLog。
10. AI 草稿区与确认机制。
11. 本地保存。
12. 自动备份。
13. JSON 导入 / 导出。
14. Markdown 日志导出。
15. 软删除 / 归档。
16. Session 最小实体。

---

## P1 修订后必须包含

P1 进入 V0.1 Final 验收范围：

1. 轻量战斗记录页。
2. 添加参战者。
3. 先攻顺序。
4. 当前回合 / 当前轮。
5. HP / 临时 HP 管理。
6. 状态备注。
7. 攻击骰。
8. 伤害骰。
9. DM 命中 / 未命中确认。
10. 战斗日志。
11. 基础规则查询。
12. AI 日志总结。
13. AI 状态变更候选提取。
14. 常用规则收藏。
15. 遭遇单位手动录入基础实体。
16. 非标准行动 / 快速裁定入口。
17. AI 基于 RuleEntry 的规则解释草稿。

---

## P2 修订后明确延后

P2 不阻塞 V0.1：

1. 遭遇单位快捷模板库。
2. 常见敌人复用模板。
3. 批量添加遭遇单位。
4. 怪物图鉴。
5. 更漂亮的战斗面板。
6. 状态倒计时提醒。
7. 战斗摘要自动生成。
8. 自定义物品库。
9. 自定义法术卡片。
10. 地点关系图。

---

## P3 不变

P3 明确不做：

1. 多人在线。
2. 账号系统。
3. 云同步。
4. 完整 VTT。
5. 实时地图。
6. 战雾。
7. 完整 AI DM。
8. 完整规则引擎。
9. 完整角色构筑器。
10. 完整怪物图鉴。
11. 完整法术库。
12. 商业化系统。

---

# 九、交给规则档案 AI 的新增关注点

本补丁合并后，规则档案 AI 阶段需要重点审查：

1. Session 是否满足规则记录与日志聚合需要。
2. Encounter Creature 字段是否足够支持基础攻击、伤害、HP、状态。
3. RuleEntry 的 source_type 是否足够区分 SRD / official / homebrew / temporary_ruling / ai_explanation / note。
4. AI 规则解释是否完全受 RuleEntry 约束。
5. 查询不到规则时的固定提示是否足够安全。
6. 非标准行动的裁定结果枚举是否符合 DND 跑团习惯。
7. 哪些非标准行动应属于“必须 DM 裁定”，不能自动化。
8. 状态备注字段是否足够承载 blinded / restrained / poisoned / prone / unconscious 等低等级测试状态。
9. 攻击骰 / 伤害骰 / HP 修改 / DM 裁定之间的日志链条是否完整。
10. 是否避免了 2014 / 2024 规则混用。

---

# 十、是否可以进入规则档案 AI 阶段

## 产品经理 AI 结论

可以进入规则档案 AI 阶段。

## 理由

本次 v0.1.1 补丁已经完成 7 项必要小修：

1. 明确了 V0.1 Alpha / Beta / Final 发布门槛。
2. 将 Encounter Creature 拆分为 P1 手动基础实体与 P2 快捷模板库。
3. 新增了 Session 最小实体。
4. 将 16 个产品规格页面压缩为不超过 8 个实际 UI 主入口建议。
5. 将 CampaignLog 写入规则分成“必须写入”和“不应污染”两类。
6. 强化了 AI 规则解释必须基于 RuleEntry 的边界。
7. 新增了非标准行动 / 快速裁定入口。

## 进入规则档案 AI 的前提

规则档案 AI 不应重写产品范围，只审查：

1. 最小规则清单。
2. 字段规则含义。
3. 可自动化 / 半自动 / 必须 DM 裁定边界。
4. RuleEntry 来源标注。
5. AI 规则解释防幻觉。
6. Defiance Mission 1–3 所需检定、豁免、状态、攻击、伤害、奖励记录是否足够。

## 最终状态

PRD V0.1 + 修订补丁 v0.1.1 合并后，状态更新为：

**通过游戏设计审查的小修要求，可以移交规则档案 AI。**
