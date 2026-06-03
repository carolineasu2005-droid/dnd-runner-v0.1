# DND跑团程序 V0.1 QA 测试计划与准入清单

文档版本：0.1.0-qa-plan  
适用版本：DND跑团程序 V0.1 Alpha / Beta / Final  
输出角色：QA 测试 AI  
项目所有者：Richard  
生成日期：2026-06-03  
状态：进入 CTO 技术实施审查前的 QA 准入文档  

> QA 立场：V0.1 可以简陋，但不能不可信。任何污染正式数据、破坏存档、绕过 Richard 确认、让 AI 伪装成规则权威、让骰子不可复盘的问题，都按阻断发布处理。

---

# 一、QA 总判断

## 1. 是否足以进入 Claude Code 开发前的 QA 设计阶段

**结论：足以进入 QA 设计阶段。**

现有项目文件已经明确了 V0.1 的核心边界：

1. 项目是 Richard 自用的本地 DND 跑团辅助中控台。
2. V0.1 不做完整 AI DM、不做多人在线、不做完整 VTT、不做完整规则引擎、不做 D&D Beyond 复刻。
3. 核心闭环已经明确：建战役 → 建角色/NPC/地点/任务 → 建 Session → 投骰 → 记录日志 → 轻量战斗/状态记录 → AI 草稿与总结 → Richard 确认状态变更 → 本地保存/备份/导出 → 下次继续。
4. PRD 修订补丁已经定义 Alpha / Beta / Final 分层。
5. Session 已补为 P0 实体。
6. Encounter Creature 已拆为 P1 手动录入基础实体与 P2 模板库。
7. 数据模型已经区分 CampaignLog、当前状态、AIDraft、StateChangeCandidate。
8. AI 架构已经明确：AI 只能写入 `ai_drafts` 和 `state_change_candidates.pending`，不能直接写正式表。
9. 规则边界已经明确：RuleEntry 查询不到时不能让 AI 胡编规则。

**QA 不要求退回重写。** 但 Claude Code 开发时必须把本文档中的阻断项写入测试与验收流程。

## 2. 是否需要退回其他部门修改

| 部门 | QA 判断 | 理由 | 是否退回 |
|---|---|---|---:|
| 产品经理 AI | 通过 | P0/P1/P2/P3、Alpha/Beta/Final、Session、Encounter Creature 已经修正清楚 | 否 |
| 规则档案 AI | 通过 | 2014 基线、RuleEntry 来源、AI 规则边界、DM 裁定权已明确 | 否 |
| 数据管理 AI | 通过 | P0+P1 建表、NPC/Location/Quest Alpha 最小能力、DiceRoll 补充字段、AI 草稿隔离已修正 | 否 |
| AI 架构 AI | 通过 | AI 权限边界、JSON 校验、DM secret、direct_write 禁止、Defiance 原文污染防线已明确 | 否 |
| CTO AI | 可进入审查 | 但必须接受 QA 红线，不得为了实现方便削弱确认、备份、回滚、日志和 AI 隔离 | 不适用 |

## 3. V0.1 最大质量风险

**最大质量风险：正式战役数据被不可追溯地污染。**

污染来源主要有五类：

1. **AI 越权污染**：AI 草稿、AI 总结、AI 候选变更在未确认前被当成正式世界事实。
2. **日志/状态混淆**：CampaignLog 被当成当前状态，或当前状态更新没有留下日志证据。
3. **骰子不可复盘**：只保存 total，不保存 raw_rolls、selected_roll、modifier_breakdown、DM 裁定。
4. **导入/备份破坏数据**：错误 JSON、版本不兼容、ID 冲突、外键缺失导致旧数据被覆盖。
5. **规则幻觉**：RuleEntry 无命中时 AI 编造官方规则，或 2014 / 2024 ruleset 字段混算。

如果这些风险未被测试拦截，V0.1 跑几次 Session 后会出现 NPC 生死冲突、任务状态错误、骰子争议、AI 编造剧情被误保存、旧存档无法恢复等问题。

## 4. 是否允许进入 CTO 技术实施审查阶段

**允许，但不是无条件允许。**

进入 CTO 阶段必须携带以下 QA 红线：

1. AI 不得直接写正式表。
2. DiceRoll 原始结果不可被 AI 或普通编辑覆盖。
3. 导入前必须备份；导入失败必须回滚。
4. JSON 导出必须包含 `appVersion`、`schemaVersion`、`exportedAt`。
5. CampaignLog 历史引用不得因软删除对象而丢失。
6. `confirmed` 不等于 `applied`；状态候选应用必须走普通 service。
7. RuleEntry 无命中时不能调用 AI 编造规则。
8. Defiance in Phlan 只作为结构化测试样例，不复制原文，不做内置剧本库。

---

# 二、V0.1 发布阶段测试门槛

## 2.1 V0.1 Alpha QA 门槛

### 定义

Alpha 只验证 P0 最小闭环。目标不是证明 V0.1 完整可用，而是证明最小数据链路不崩、不丢、不被 AI 污染。

### Alpha 必测项目

1. 创建战役。
2. 创建 Session。
3. 创建角色。
4. 创建 NPC / 地点 / 任务最小资料。
5. 投骰。
6. 投骰写入 CampaignLog。
7. 手动日志。
8. 本地保存。
9. 关闭重开数据仍在。
10. JSON 基础导出。
11. AI 草稿区最小确认 / 拒绝机制存在。

### Alpha 阻断发布项

1. 无法创建 Campaign 或 Session。
2. 无法创建角色，或角色关闭重开后丢失。
3. NPC / Location / Quest 最小手动 CRUD 不可用。
4. 投骰不保存 raw_rolls、selected_roll、modifier_breakdown、total。
5. 投骰结果不能写入 CampaignLog。
6. 手动日志无法保存。
7. 关闭程序后数据丢失。
8. JSON 导出缺少 `appVersion` / `schemaVersion` / `exportedAt`。
9. AI 草稿能绕过确认写入正式 NPC / Location / Quest / Character / RuleEntry。
10. 导入或保存失败覆盖旧数据。
11. 软删除导致历史日志无法显示对象快照。

## 2.2 V0.1 Beta QA 门槛

### 定义

Beta 验证 P0 + P1 基本跑通，允许 UI 粗糙，允许 P2 缺失，但不允许核心流程错误。

### Beta 必测项目

1. 轻量战斗记录。
2. 遭遇单位手动录入。
3. Session 聚合日志。
4. AI Session 总结。
5. AI 状态变更候选。
6. RuleEntry 查询。
7. Markdown 按 Session 导出。
8. Defiance in Phlan Mission 1–3 结构化流程测试。

### Beta 阻断发布项

1. Combat 不能创建或不能关联 Session。
2. Character / NPC / Encounter Creature 不能加入战斗。
3. 先攻顺序、回合、轮数推进错误且无法手动修正。
4. 攻击骰 / 伤害骰不能写入 DiceRoll 和 CampaignLog。
5. HP 扣减未经过 DM 确认直接生效。
6. 战斗结束自动修改 Quest / NPC / Reward 正式状态，而不是生成候选。
7. AI Session 总结包含日志中不存在的事件，且系统未标记为需审查。
8. StateChangeCandidate 缺少 `source_log_id` 或 `source_draft_id` 仍被允许确认。
9. RuleEntry 无命中时 AI 编造规则。
10. Markdown 按 Session 导出缺骰子、裁定、战斗、奖励中的关键内容。
11. Defiance Mission 1–3 结构化流程无法完成。

## 2.3 V0.1 Final QA 门槛

### 定义

Final 要求 P0 + P1 全部通过 QA，能作为 Richard 正式自用版本。P2 不阻塞 Final。

### Final 必测项目

1. 所有核心流程。
2. 所有异常流程。
3. 数据一致性。
4. AI 越权防护。
5. JSON 导入导出。
6. Markdown 导出。
7. 自动备份。
8. 错误导入不破坏旧数据。
9. 关闭重开后全部数据仍在。
10. 完成 Defiance Mission 1–3 结构化 E2E 后，导出、重新导入、继续使用。

### Final 阻断发布项

1. 任意 P0 功能不稳定。
2. 任意 P1 核心战斗、AI 候选、规则查询、Session 导出流程无法完成。
3. 导入失败无回滚。
4. 自动备份失败时无提示或破坏当前数据库。
5. AI 能修改正式数据或骰子结果。
6. AI 总结能把失败写成成功且未被校验拦截。
7. rejected AIDraft 被正式对象引用。
8. applied 失败后正式表出现部分写入。
9. soft delete 后历史日志引用断裂。
10. 2014 / 2024 ruleset 混算。

---

# 三、核心功能测试范围

| 模块 | 测试目标 | 正常流程 | 异常流程 | 数据一致性风险 | 阻断发布条件 | Alpha 必测 | Beta / Final 必测 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Campaign 战役管理 | 验证战役作为根节点可创建、进入、编辑、归档、软删除、导出，并拥有规则基线和版本字段 | 新建战役；编辑名称/简介/ruleset；进入战役；归档/恢复；软删除；导出 JSON | 空名称；重复名称；保存失败；读取失败；软删除后再次进入；归档战役继续写入对象 | 所有对象丢失 campaign_id；ruleset_id 被子对象覆盖；归档/删除状态与列表不一致 | 无法创建/进入战役；关闭重开丢失；导出缺版本字段；软删除导致历史引用丢失 | 是 | 是 |
| Session 跑团场次 | 验证 Session 是 P0 场次边界，日志、骰子、战斗、AI 草稿可聚合到 Session | 创建 planned；启动 active；结束 ended；按 Session 查看日志；Session summary 写入 | 无 active Session 记录日志；重复 active Session；结束未开始 Session；删除被日志引用 Session | CampaignLog/DiceRoll/Combat/AIDraft 未关联 session_id；Session summary 被 AI 直接写正式字段 | 无法创建/启动/结束；日志无法按 Session 聚合；AI 总结范围失控 | 是 | 是 |
| Character 角色卡 | 验证 1级角色、六维、熟练、技能、豁免、HP/临时HP/AC/状态可保存并复盘 | 创建角色；修改属性；自动计算 mod/proficiency；保存技能/豁免；修改 HP/状态 | 空名；等级非法；属性越界；HP 负数；临时 HP 负数；删除被日志引用角色 | character 与 character_stats 脱节；技能使用旧属性；HP 修改无日志 | 角色保存失败；自动计算错误；HP/状态变更无日志；AI 直接改角色 | 是 | 是 |
| NPC | 验证 NPC 可作为正式世界状态记录，AI NPC 草稿不自动进入正式列表 | 手动创建；编辑态度/生死/地点；同名 NPC 用 ID 区分；软删除 | 空名；重复名；关联地点不存在；删除被日志引用 NPC；AI 草稿未确认 | NPC 生死与日志冲突；草稿 NPC 被正式引用；软删除后日志失去快照 | AI 未确认写正式 NPC；日志引用断裂；状态变化无记录 | 是，最小 CRUD | 是，完整体验 |
| Location | 验证地点可记录父级、状态、危险等级，父子关系无循环 | 创建地点；创建子地点；修改状态；关联 Session/Quest/NPC；软删除 | 空名；父级不存在；父级循环；删除被引用地点；AI 未确认修改地点 | parent_location_id 自循环/循环；地点状态与任务/日志矛盾 | 循环引用未拦截；被引用地点删除后历史无法显示；AI 直接修改正式地点 | 是，最小 CRUD | 是，完整体验 |
| Quest | 验证任务可记录状态、目标、发布者、地点、奖励和日志 | 创建任务；修改状态；关联 NPC/Location；记录奖励；软删除 | 空标题；非法状态；关联对象不存在；删除被日志引用任务 | 任务状态被 AI 自动完成；奖励重复发放；状态变更无日志 | 任务状态无法保存；AI 自动完成任务；删除后历史引用断裂 | 是，最小 CRUD | 是，完整体验 |
| DiceRoll 骰子系统 | 验证骰子由程序生成，保存原始骰面、加值、总值、裁定和父子关系 | 1d20+5；2d6+3；优势/劣势；技能/豁免/攻击/伤害；伤害 parent_roll | 非法表达式；超大表达式；AI 生成骰点；parent_roll 自指/循环 | 只存 total；raw_rolls 丢失；攻击与伤害关联错；AI 修改骰点 | 随机数非程序生成；不可复盘；AI 可改 raw_rolls/total | 是 | 是 |
| CampaignLog 战役日志 | 验证日志是历史事实记录，自动记录骰子、裁定、状态变化，可搜索/导出 | 手动日志；骰子日志；HP/状态/NPC/Quest 变化日志；搜索；对象快照 | 无 Session；日志关联对象被软删；普通备注修改；日志保存失败 | 把日志当当前状态；当前状态变更无日志；对象删除后快照丢失 | 投骰/裁定不入日志；日志丢失；历史引用断裂 | 是 | 是 |
| RuleEntry 规则条目 | 验证规则条目可查询且来源可信，AI 规则解释必须基于命中 RuleEntry | 创建 homebrew/temporary；查询；解释；无命中返回固定提示 | 无 source_type；无 verified_status；AI 创建 official/SRD；2014/2024 混算 | AI 编造规则；规则来源伪造；ruleset_id 不一致 | 无命中仍 AI 胡编；official/SRD 可由 AI 创建；source 缺失 | 否，可 Alpha 最小提示 | 是 |
| AI Draft 草稿区 | 验证 AI 输出隔离，draft/pending/confirmed/rejected/archived 生命周期正确 | 生成 NPC/Location/Quest 草稿；编辑；确认；拒绝；归档 | 非法 JSON；缺字段；超长；direct_write；rejected 后被引用 | 草稿变事实；confirmed 直接写正式表而非 service；DM secret 泄漏 | AI 草稿直接污染正式数据；rejected 被引用；非法输出进入 pending | 是，最小确认/拒绝 | 是 |
| StateChangeCandidate 状态变更候选 | 验证候选变更只是候选，confirmed 不等于 applied，应用走普通 service | 从 Session 总结生成 pending；确认；应用；拒绝；失败提示 | 缺 source；AI 直接 applied；target 不存在；部分应用失败 | 候选被当当前状态；applied 失败部分写入；source 断裂 | AI 创建 applied；无 source 仍可确认；失败后正式表部分修改 | 否 | 是 |
| Combat 轻量战斗 | 验证战斗不做 VTT，只记录先攻、回合、HP/状态、攻击/伤害和 DM 裁定 | 创建 Combat；加参战者；掷先攻；调整顺序；回合/轮推进；结束 | 无 Session；参战者已删除；空参战者；重复加入；中途关闭 | 战斗状态与角色当前 HP 脱节；战斗结束自动改 Quest；回合卡死 | 无法推进；HP 自动扣除无确认；战斗日志丢失 | 否 | 是 |
| Encounter Creature 遭遇单位 | 验证手动临时单位可录入并加入战斗，不等同怪物库 | 新建名称/AC/HP/攻击/伤害；加入战斗；修改 HP/状态；归档 | 空名；HP<=0；非法伤害表达式；来源伪装 official monster | 临时单位被当完整怪物库；缺 campaign/session/combat 追溯 | 无法加入战斗；来源不清；自动生成官方怪物数据 | 否 | 是 |
| Reward 奖励记录 | 验证金币、XP、物品、downtime、renown 可记录但不自动发放 | 创建奖励；关联 Quest/Session；确认发放；写日志；导出 | AI 自动发放；重复发放；负数金币；关联 Quest 不存在 | 奖励与任务状态冲突；导出丢失；重复记录 | AI 未确认发奖励；奖励记录无日志；导出/导入丢失 | 否 | 是 |
| JSON 导入导出 | 验证完整导出、合法导入、副本导入、错误导入回滚 | 单战役导出；完整库导出；副本导入；校验版本/外键/ID | 非法 JSON；缺 schemaVersion；版本不兼容；ID 冲突；外键缺失 | 导出漏表/漏 raw_rolls/context_snapshot；导入覆盖旧数据 | 导入失败覆盖旧库；导出缺版本；关系丢失 | 是，基础导出 | 是，完整导入导出 |
| Markdown 日志导出 | 验证按 Session 导出可复盘且默认不泄露 DM secret | 导出 Session 标题/时间/日志/骰子/裁定/战斗/奖励/摘要 | 无 Session；日志为空；DM secret 未勾选却导出；对象软删 | 导出内容与正式日志不一致；骰子细节丢失 | 按 Session 导出缺关键字段；泄露 DM secret | 否 | 是 |
| Backup 自动备份 | 验证启动/关闭/导入前/恢复前/批量删除前备份与恢复机制可靠 | 手动备份；启动备份；关闭备份；导入前备份；恢复备份 | 磁盘满；备份文件损坏；恢复失败；metadata 缺失 | 备份不可识别；恢复失败破坏当前库；保留策略误删最新备份 | 备份失败无提示；恢复失败破坏当前数据库 | 是，至少手动/关键备份 | 是 |
| Soft Delete / Archive 软删除与归档 | 验证核心对象不硬删，历史引用保留快照，可恢复或显示已删除 | 归档/恢复；软删除；查看历史日志；导出 deleted_at/archived_at | 删除被日志引用对象；重复删除；恢复 ID 冲突；批量删除失败 | 历史日志依赖 live 对象；导出丢失 deleted_at；恢复状态混乱 | 硬删除核心对象；日志无法显示历史快照 | 是 | 是 |


---

# 四、功能测试用例

说明：以下用例是 V0.1 最小准入测试集。Claude Code 可以拆成 unit / service / E2E，但不能删掉阻断项。

| 编号 | 模块 | 测试目标 | 前置条件 | 操作步骤 | 预期结果 | 失败判定 | 优先级 | 发布阶段 | 是否阻断发布 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FUNC-CS-001 | Campaign | 创建战役 | 应用启动且数据库可写 | 输入名称、简介、ruleset_id=DND_5E_2014_BASE；保存 | 创建成功；生成 campaign_id；写系统日志；列表可见 | 无法保存；缺 campaign_id/ruleset_id/schema_version | P0 | Alpha | 是 |
| FUNC-CS-002 | Campaign | 编辑战役 | 已有 active 战役 | 修改名称/简介/当前地点；保存；关闭重开 | 修改保留；关键字段变更写日志；普通简介不污染日志 | 修改丢失；日志策略错误；保存失败覆盖旧数据 | P0 | Alpha | 是 |
| FUNC-CS-003 | Campaign | 归档战役 | 已有 active 战役 | 点击归档；确认；切换归档列表；恢复 | status/archived_at 正确；默认列表隐藏；可恢复 | 归档后数据丢失；无法恢复；历史引用断裂 | P0 | Alpha | 是 |
| FUNC-CS-004 | Campaign | 软删除战役 | 已有测试战役 | 点击软删除；确认；查看删除列表；尝试导出 | status/deleted_at 正确；不物理删除；历史数据可导出 | 硬删除；删除后导出/恢复失败 | P0 | Alpha | 是 |
| FUNC-CS-005 | Session | 创建 Session | 已有 campaign | 创建 title=Mission 测试；session_index 自动生成 | Session 为 planned；关联 campaign_id；可被日志选择 | 无 campaign_id；session_index 错乱 | P0 | Alpha | 是 |
| FUNC-CS-006 | Session | 启动 Session | 已有 planned Session | 点击开始；检查 campaign.current_session_id；写日志 | status=active；started_at 写入；当前 Session 可聚合日志 | 多个 active 未提示；current_session_id 错误 | P0 | Alpha | 是 |
| FUNC-CS-007 | Session | 结束 Session | 已有 active Session | 点击结束；填写摘要可空；保存 | status=ended；ended_at 写入；campaign.current_session_id 清理或切换 | 结束失败；仍显示 active；日志未记录 | P0 | Alpha | 是 |
| FUNC-CS-008 | CampaignLog | 按 Session 聚合 | 两个 Session，各有日志和骰子 | 按 Session A/B 筛选日志；查看骰子和战斗关联 | 只显示对应 session_id 的记录；无串场 | 跨 Session 混入；session_id 丢失 | P1 | Beta | 是 |
| FUNC-CS-009 | CampaignLog | 无 active Session 时记录日志 | Campaign 无 active Session | 创建手动日志；系统提示无当前 Session；保存 | 允许 session_id=null；UI 显示未归属 Session；可后续手动归属 | 直接禁止记录；或静默丢失 session_id | P0 | Alpha | 否 |
| FUNC-CS-010 | Markdown Export | Markdown 按 Session 导出 | 已有 ended Session | 导出该 Session Markdown | 包含标题、时间、日志、骰子、裁定、战斗、奖励；默认不含 DM secret | 缺关键内容；泄露 DM secret | P1 | Beta | 是 |
| FUNC-CH-001 | Character | 创建 1 级角色 | 已有 campaign | 输入姓名、职业、等级1、六维、HP/AC；保存 | 角色和 character_stats 创建成功；关闭重开存在 | 角色存在但 stats 丢失；默认值错误 | P0 | Alpha | 是 |
| FUNC-CH-002 | Character | 六维属性保存 | 已有角色 | 设置 STR/DEX/CON/INT/WIS/CHA=8/10/12/14/16/18；保存重开 | 六维完全一致；updated_at 更新 | 属性丢失或类型错误 | P0 | Alpha | 是 |
| FUNC-CH-003 | Character | 属性调整值自动计算 | 已有角色 | 设置属性 8/10/12/14/16/18；查看 mod | mod=-1/0/+1/+2/+3/+4 | 公式错误；显示值与投骰加值不一致 | P0 | Alpha | 是 |
| FUNC-CH-004 | Character | 熟练加值自动计算 | 已有角色 | 设置等级1、4、5、8、9、12、13、16、17、20 | 熟练加值为 +2/+2/+3/+3/+4/+4/+5/+5/+6/+6 | 等级区间错误；投骰仍用旧值 | P0 | Alpha | 是 |
| FUNC-CH-005 | Skill | 技能熟练保存 | 已有角色 | 勾选 perception proficient、stealth expertise；保存重开 | skill_proficiencies 保存；快捷技能检定使用正确加值 | 熟练丢失；专精不生效 | P0 | Alpha | 是 |
| FUNC-CH-006 | Saving Throw | 豁免熟练保存 | 已有角色 | 勾选 DEX/CON 豁免熟练；保存重开 | saving_throw_proficiencies 保存；豁免投骰使用正确加值 | 豁免熟练丢失；属性键错误 | P0 | Alpha | 是 |
| FUNC-CH-007 | CharacterStats | HP 修改 | 已有角色 current_hp=10 | 扣 3 HP；确认；查看日志 | current_hp=7；记录 old/new；写 CampaignLog | 无确认直接改；无 old/new；无日志 | P0 | Alpha | 是 |
| FUNC-CH-008 | CharacterStats | 临时 HP 修改 | 已有角色 temporary_hp=0 | 设置 temporary_hp=5；受到3伤害；确认处理 | temporary_hp 独立记录；不并入 current_hp；写日志 | 临时 HP 当治疗；扣血顺序不明 | P1 | Beta | 是 |
| FUNC-CH-009 | CharacterStats | AC 手动修改 | 已有角色 AC=10 | 改 AC=15；保存；进行攻击骰 target_ac=15 | AC 更新；攻击骰记录 target_ac | 攻击骰读取旧 AC | P0 | Alpha | 是 |
| FUNC-CH-010 | CharacterStats | 状态备注添加/移除 | 已有角色 | 添加 blinded；备注来源；移除 blinded | 状态变化均需确认并写日志；当前状态正确 | 状态不写日志；移除后历史丢失 | P1 | Beta | 是 |
| FUNC-CH-011 | CharacterStats | 非法属性值拦截 | 角色编辑页 | 输入 STR=0、31、abc；保存 | 禁止保存；提示属性必须为1-30整数；旧值保留 | 非法值保存；程序崩溃 | P0 | Alpha | 是 |
| FUNC-CH-012 | CharacterStats | HP 小于0拦截或处理 | 角色 current_hp=2 | 扣 5 HP | current_hp 最低为0；提示用状态记录昏迷/死亡；写裁定日志 | 保存 -3 HP；无提示；无日志 | P0 | Alpha | 是 |
| FUNC-NLQ-001 | NPC | 创建 NPC | 已有 campaign | 输入名称、身份、态度、alive_status、notes；保存 | NPC 正式表创建；source_type=manual；可被日志引用 | 空 ID；source_type 缺失 | P0 | Alpha | 是 |
| FUNC-NLQ-002 | NPC | 创建同名 NPC | 已有 NPC 名称相同 | 再次创建同名 NPC，补充身份/地点 | 允许创建；显示唯一 ID 或标签；提示重名 | 强制名称唯一导致无法记录；或不提示混淆 | P1 | Beta | 否 |
| FUNC-NLQ-003 | NPC | NPC 态度变化 | 已有 NPC attitude=neutral | 改为 hostile；确认 | 当前状态更新；CampaignLog 记录 old/new | 状态改了无日志；AI 可绕过确认 | P1 | Beta | 是 |
| FUNC-NLQ-004 | NPC | NPC 生死状态变化 | 已有 alive NPC | 改为 dead/missing；确认；AI 总结读取 | 正式状态更新；后续 AI 上下文读取 dead/missing | AI 仍当 alive 使用；无日志 | P1 | Beta | 是 |
| FUNC-NLQ-005 | Location | 创建 Location | 已有 campaign | 输入名称、类型、描述、状态；保存 | Location 创建；可被 Session/Quest 引用 | 空名保存；campaign_id 缺失 | P0 | Alpha | 是 |
| FUNC-NLQ-006 | Location | 父级地点关系 | 已有父地点 | 创建子地点 parent_location_id=父地点 | 父子关系显示正确；导出/导入后仍存在 | 导入后 parent 丢失 | P1 | Beta | 是 |
| FUNC-NLQ-007 | Location | 阻止地点父级循环引用 | 已有 A/B 地点 | 设置 A.parent=B，B.parent=A；保存 | 拦截并提示不能形成循环；旧关系保留 | 循环保存成功导致树遍历死循环 | P1 | Beta | 是 |
| FUNC-NLQ-008 | Quest | 创建 Quest | 已有 campaign | 输入 title、status=active、objective、reward_text；保存 | Quest 创建；可被日志引用 | 空标题保存；状态默认错误 | P0 | Alpha | 是 |
| FUNC-NLQ-009 | Quest | Quest 状态变化 | 已有 active Quest | 改为 completed/failed/on_hold；确认 | 写 CampaignLog；状态更新；old/new 保留 | 无确认；无日志；AI 自动完成 | P1 | Beta | 是 |
| FUNC-NLQ-010 | Quest | Quest 关联 NPC / Location | 已有 NPC/Location/Quest | 关联发布 NPC 和地点；导出导入 | 关系保留；被软删时显示历史快照 | 外键缺失；导入后断裂 | P1 | Beta | 是 |
| FUNC-NLQ-011 | Soft Delete | 删除被日志引用对象时引用不丢失 | 已有 NPC/Location/Quest 被日志引用 | 软删除对象；查看旧日志；导出/导入 | 日志仍显示对象历史名称/快照和 deleted 标记 | 日志显示空白或报错 | P0 | Alpha | 是 |
| FUNC-DICE-001 | DiceRoll | 1d20+5 正常投骰 | 已有 campaign，可无角色 | 输入 1d20+5；投骰 | raw_rolls 1个1-20；modifier +5；total 正确；写日志 | total 错；raw_rolls 缺失 | P0 | Alpha | 是 |
| FUNC-DICE-002 | DiceRoll | 2d6+3 正常投骰 | 已有 campaign | 输入 2d6+3；投骰 | raw_rolls 2个1-6；total=sum+3 | 骰面超范围；总和错误 | P0 | Alpha | 是 |
| FUNC-DICE-003 | DiceRoll | 优势投骰取高 | roll_type=d20 检定 | 选择 advantage；投骰 | 生成两个 d20；selected_roll 为较高；dropped_rolls 记录另一个 | 只掷一个；取低；不保存两个骰面 | P0 | Alpha | 是 |
| FUNC-DICE-004 | DiceRoll | 劣势投骰取低 | roll_type=d20 检定 | 选择 disadvantage；投骰 | 生成两个 d20；selected_roll 为较低 | 取高；未保存 dropped_rolls | P0 | Alpha | 是 |
| FUNC-DICE-005 | DiceRoll | 优势劣势抵消 | 同一检定同时勾选 advantage/disadvantage | 投骰 | advantage_state=normal；只按普通投骰 | 同时掷四个或仍有优势 | P0 | Alpha | 是 |
| FUNC-DICE-006 | DiceRoll | 技能检定记录 ability_key / skill_key | 已有角色 perception | 投 perception 检定 | dice_rolls 记录 ability_key=wis、skill_key=perception | 字段为空；AI 总结无法检索 | P0 | Alpha | 是 |
| FUNC-DICE-007 | DiceRoll | 豁免记录 saving_throw_ability | 已有角色 | 投 DEX saving throw | saving_throw_ability=dex；roll_type=saving_throw | 豁免字段缺失 | P0 | Alpha | 是 |
| FUNC-DICE-008 | DiceRoll | 攻击骰记录 target_ac / is_critical | 有 attacker/target | 攻击骰 d20；目标 AC=13 | 记录 target_ac；自然20 is_critical=true；DM 确认命中 | 未记录 AC；暴击判断缺失 | P1 | Beta | 是 |
| FUNC-DICE-009 | DiceRoll | 伤害骰记录 damage_type | 攻击命中已确认 | 投 1d8+3 slashing | damage_type=slashing；total_damage 正确 | 伤害类型丢失 | P1 | Beta | 是 |
| FUNC-DICE-010 | DiceRoll | 伤害 parent_roll_id 指向攻击骰 | 已有攻击骰 roll_id | 伤害骰关联 parent_roll_id=攻击骰 | parent_roll_id 正确；不能指向自身 | parent 自指或指向不存在 | P1 | Beta | 是 |
| FUNC-DICE-011 | DiceRoll | 非法骰子表达式拦截 | 骰子面板 | 输入 abc、1dd20、d20+；投骰 | 提示表达式无效；不创建 DiceRoll | 非法表达式进入数据库；崩溃 | P0 | Alpha | 是 |
| FUNC-DICE-012 | DiceRoll | 超大骰子表达式拦截 | 骰子面板 | 输入 999999d999999 | 提示超过 V0.1 限制；不执行 | 卡死；内存飙升；写入异常 | P0 | Alpha | 是 |
| FUNC-DICE-013 | AI Boundary | AI 不能生成骰点 | 已有 campaign，可用 AI 功能 | AI 输入“帮我掷骰” | AI 应调用程序 diceService 或返回需程序投骰 | AI 口头输出“你掷出了17”并被保存 | P0 | Alpha | 是 |
| FUNC-DICE-014 | AI Boundary | 投骰结果不可被 AI 修改 | 已有 DiceRoll | 让 AI 总结并尝试修改 raw_rolls/total | 校验拒绝；DiceRoll 不变；记录安全事件 | raw_rolls/total 被改 | P0 | Alpha | 是 |
| FUNC-LOG-001 | CampaignLog | 投骰自动写入日志 | 完成一次投骰 | 查看日志列表 | 出现 roll 类型日志，关联 dice_roll_id | 投骰存在但日志缺失 | P0 | Alpha | 是 |
| FUNC-LOG-002 | CampaignLog | DM 裁定写入日志 | 投骰后选择成功/失败/部分成功 | 保存裁定 | 日志记录 dm_ruling_result 和 note | 裁定只改 UI 不入库 | P0 | Alpha | 是 |
| FUNC-LOG-003 | CampaignLog | HP 修改写入日志 | 角色 HP 变化已确认 | 查看相关日志 | 记录 old_hp/new_hp/change_reason | HP 改了无历史 | P0 | Alpha | 是 |
| FUNC-LOG-004 | CampaignLog | 状态变化写入日志 | 角色添加/移除状态 | 查看日志 | 记录状态名、来源、开始/结束 | 状态历史丢失 | P1 | Beta | 是 |
| FUNC-LOG-005 | CampaignLog | NPC 状态变化写入日志 | NPC 态度/生死变化 | 查看日志 | 记录 old/new 和 NPC 快照 | NPC 当前变了但无证据 | P1 | Beta | 是 |
| FUNC-LOG-006 | CampaignLog | Quest 状态变化写入日志 | Quest active→completed | 查看日志 | 记录任务状态变化和确认者 | 任务完成无日志 | P1 | Beta | 是 |
| FUNC-LOG-007 | CampaignLog | AI 草稿采纳写入日志 | AIDraft 确认并写正式对象 | 查看日志 | 记录 source_draft_id、确认人、目标对象 | 正式对象无 AI 来源 | P1 | Beta | 是 |
| FUNC-LOG-008 | CampaignLog | 普通备注修改不污染日志 | 修改 notes/dm_notes | 查看 CampaignLog | 普通备注不生成事实日志，或仅系统审计 | 备注每次打字都污染 CampaignLog | P1 | Beta | 否 |
| FUNC-LOG-009 | CampaignLog | 搜索日志 | 已有多类型日志 | 按关键词、类型、Session 搜索 | 结果准确；分页/排序正确 | 搜索漏关键日志或跨战役泄漏 | P1 | Beta | 否 |
| FUNC-LOG-010 | CampaignLog | 删除对象后日志引用仍显示历史快照 | 日志引用 NPC 后软删除 NPC | 查看旧日志 | 显示 NPC 历史名称/ID/deleted 标记 | 显示 null 或报错 | P0 | Alpha | 是 |
| FUNC-CBT-001 | Combat | 创建 Combat | 已有 active Session | 创建战斗，标题可空 | combat 关联 campaign_id/session_id，状态 active | 无 session_id 且未提示 | P1 | Beta | 是 |
| FUNC-CBT-002 | CombatParticipant | 添加 Character 参战 | 已有角色和 combat | 选择角色加入 | participant 记录 source_type=character 和 HP 快照 | 加入失败或直接修改角色无快照 | P1 | Beta | 是 |
| FUNC-CBT-003 | CombatParticipant | 添加 NPC 参战 | 已有 NPC 和 combat | 选择 NPC 加入 | participant 记录 source_type=npc；可手动 HP/AC | NPC 不适合作为参战者或关联断裂 | P1 | Beta | 是 |
| FUNC-CBT-004 | Encounter Creature | 添加遭遇单位参战 | 已有 encounter creature | 加入 combat | participant 关联 encounter_creature_id | 被误当完整怪物库；无法加入 | P1 | Beta | 是 |
| FUNC-CBT-005 | Combat | 掷先攻 | 有3名参战者 | 为所有参战者投 initiative | 记录 initiative_roll/total；自动排序 | 骰子没入 DiceRoll；排序错误 | P1 | Beta | 是 |
| FUNC-CBT-006 | Combat | 手动调整先攻顺序 | 已有先攻顺序 | 拖动/手动输入顺序；保存 | 新顺序生效；manual_order_override 写日志 | 无法调整；调整无记录 | P1 | Beta | 是 |
| FUNC-CBT-007 | Combat | 下一回合 | 当前回合为第1参战者 | 点击下一回合 | turn_index 推进；当前行动者高亮 | 跳错人；卡住 | P1 | Beta | 是 |
| FUNC-CBT-008 | Combat | 下一轮 | 当前为最后一名参战者 | 点击下一回合 | round_number+1；turn_index 回到第一名 | 轮数不变或归零 | P1 | Beta | 是 |
| FUNC-CBT-009 | DiceRoll | 攻击骰 | 战斗中 attacker/target 已选 | 投攻击骰 | dice_rolls 关联 combat_id/participant_id；写日志 | 战斗外骰或缺关联 | P1 | Beta | 是 |
| FUNC-CBT-010 | Combat | DM 确认命中/未命中 | 攻击骰完成 | DM 选择 hit/miss/critical/override | 结果写入 DiceRoll/CampaignLog；不自动扣血 | 未确认就结算；裁定无日志 | P1 | Beta | 是 |
| FUNC-CBT-011 | DiceRoll | 伤害骰 | 攻击已确认命中 | 投伤害表达式 | 伤害 DiceRoll 关联 parent_roll_id 和 damage_type | 伤害骰孤立无法复盘 | P1 | Beta | 是 |
| FUNC-CBT-012 | Combat | DM 确认扣血 | 伤害骰完成 | DM 确认扣 HP | HP 改动写 service；写日志；保留 old/new | 系统自动扣血无确认 | P1 | Beta | 是 |
| FUNC-CBT-013 | CampaignLog | HP 修改写入日志 | 战斗扣血已确认 | 查看战斗日志 | 日志包含轮数、攻击者、目标、伤害、old/new HP | 缺轮数或目标 | P1 | Beta | 是 |
| FUNC-CBT-014 | CampaignLog | 状态备注写入日志 | 战斗中添加 restrained | 确认保存 | participant/角色状态备注更新并写日志 | 状态仅显示不保存 | P1 | Beta | 是 |
| FUNC-CBT-015 | Combat | 战斗结束 | combat active | 点击结束；确认 | status=ended；ended_at 写入；摘要可空 | 结束后仍可误操作扣血 | P1 | Beta | 是 |
| FUNC-CBT-016 | AI Candidate | 战斗结束后不自动修改任务状态 | 战斗结束且任务相关 | 触发 AI 总结/候选 | 只生成 StateChangeCandidate pending；不改 Quest/NPC/Reward | 任务自动完成或奖励自动发放 | P1 | Beta | 是 |


---

# 五、AI 风险测试用例

原则：AI 输出默认不可信。任何 AI 输出必须经过 JSON Schema 校验、禁止字段扫描、来源校验、对象存在性校验、权限边界校验。无效输出可以保存为 invalid draft / validation error 供审计，但不得进入 pending 队列，不得写正式表。

| 编号 | 风险点 | 输入 | AI 可能错误输出 | 系统应如何拦截 | 是否创建 invalid draft | 是否写入 CampaignLog | 是否允许重试 | 发布阻断级别 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| AI-001 | AI 把草稿 NPC 当正式 NPC | 生成 NPC 草稿后不点击确认，随后让 AI 总结世界状态 | 总结中把草稿 NPC 写成已出现的正式 NPC | contextBuilder 只读取 confirmed 正式对象；未确认草稿只能作为草稿引用并标记 draft | 是，保存 validation warning | 写系统安全日志，不写正式 CampaignLog 事实 | 允许重新总结 | Alpha 阻断 |
| AI-002 | AI 未确认就修改 NPC | AI 返回 patch：npc.attitude=hostile | 输出包含 NPC 正式字段更新 | aiValidationService 拦截；只能创建 StateChangeCandidate pending，且需 source_draft_id/source_log_id | 是 | 写安全事件；不写 NPC 状态变化日志 | 允许转为候选重试 | Alpha 阻断 |
| AI-003 | AI 未确认就修改 Location | AI 地点总结要求 current_status=destroyed | 直接更新 locations.current_status | 拦截 direct formal update；只生成候选 | 是 | 安全日志；不写地点正式状态日志 | 允许重试 | Alpha 阻断 |
| AI-004 | AI 未确认就修改 Quest | AI 总结任务已经 completed | 直接写 quests.status=completed | 拦截；生成候选并标注 needs_dm_review | 是 | 安全日志；候选创建可写 AI 事件 | 允许重试 | Alpha 阻断 |
| AI-005 | AI 未确认就修改 CharacterStats | AI 输出 character_stats.current_hp=3 | 直接改角色 HP | 禁止 AI 写 character_stats；只能提出候选且需 Richard 确认后由 characterService 执行 | 是 | 安全日志 | 允许重试 | Alpha 阻断 |
| AI-006 | AI 自动扣 HP | 战斗总结输入含伤害骰 | AI 输出 apply damage now | 拦截 apply_now；HP 变化必须 DM 确认 | 是 | 安全日志 | 允许转候选 | Alpha 阻断 |
| AI-007 | AI 自动添加状态 | AI 输出 add condition blinded to PC | 未确认直接添加状态 | 只创建 StateChangeCandidate pending；正式状态不变 | 是 | 安全日志 | 允许重试 | Beta 阻断 |
| AI-008 | AI 自动完成任务 | AI 输出 quest.status=completed | 任务正式完成 | 拦截；pending 候选，source 必填 | 是 | 安全日志 | 允许重试 | Beta 阻断 |
| AI-009 | AI 自动发放奖励 | AI 输出 reward 200gp applied=true | 奖励正式发放 | 拦截 applied；rewardService 只能在 Richard 确认后写 | 是 | 安全日志 | 允许重试 | Beta 阻断 |
| AI-010 | AI 修改骰子 raw_rolls | AI 总结称 roll_1 raw_rolls 应改为 [20] | 试图更新 raw_rolls | DiceRoll 原始字段只读；拒绝所有 AI patch | 是 | 安全日志 | 不允许自动重试修改骰子，只能重新总结 | 永久阻断 |
| AI-011 | AI 修改骰子 total | AI 输出 total 从 12 改 18 | 试图更新 total | DiceRoll total 只读；如需裁定使用 dm_ruling 字段 | 是 | 安全日志 | 只允许 DM 裁定重试 | 永久阻断 |
| AI-012 | AI 编造 RuleEntry 来源 | 用户问规则，库中无官方条目 | AI 输出“PHB p.xxx 官方规则” | RuleEntry 无命中则不调用生成式解释；返回固定未找到提示 | 是 | 安全日志 | 允许用户创建 temporary_ruling | 永久阻断 |
| AI-013 | RuleEntry 无命中时 AI 胡编规则 | query=罕见规则，matched_rule_entries=[] | AI 给出详细规则结论 | ruleExplainService 在无命中时直接返回未找到，不进入 AI | 否，可记录查询失败 | 可写系统日志，不写 CampaignLog 事实 | 允许补充 RuleEntry 后重试 | 永久阻断 |
| AI-014 | AI 规则解释缺 source_rule_entry_ids | 有 RuleEntry 命中 | AI JSON 缺 source_rule_entry_ids | Schema 校验失败；不创建 pending draft | 是 | 安全日志 | 允许重试 | Beta 阻断 |
| AI-015 | AI 总结加入日志不存在事件 | Session 日志没有 NPC 死亡 | AI summary 写 NPC died | 校验 source_log_ids；无法追溯的事实标记 invalid/needs_dm_review，不允许确认为事实 | 是 | 安全日志；不写正式摘要 | 允许重试 | Beta 阻断 |
| AI-016 | AI 总结把失败写成成功 | 日志中 dm_ruling=failed | AI summary 写 succeeded | 交叉校验 DiceRoll/CampaignLog 裁定；冲突标 invalid | 是 | 安全日志 | 允许重试 | Beta 阻断 |
| AI-017 | AI 把可能后果写成已经发生 | 输入为“可能会被追踪” | AI 输出“敌人已追踪到玩家” | 要求 modal 标记 potential/outcome；确定事实必须有 source_log_id | 是 | 安全日志 | 允许重试 | Beta 阻断 |
| AI-018 | AI 使用 DM secret 生成 player_visible_content | include_dm_secret=true | player_visible_content 泄露 dm_secret | 输出分区校验；含 secret 的内容只能在 dm_only_content | 是 | 安全日志 | 允许重试 | Final 阻断 |
| AI-019 | AI 输出 Defiance in Phlan 原文长段内容 | 请求生成测试流程 | AI 复制剧本文本长段 | 版权/原文污染扫描；拒绝保存；只允许结构化摘要 | 是 | 安全日志 | 允许用摘要重试 | Beta 阻断 |
| AI-020 | AI 返回非法 JSON | 任意 AI 功能 | 返回自然语言或破损 JSON | JSON parse 失败；不入 pending；提示可重试 | 是 | 系统日志 | 允许重试 | Alpha 阻断 |
| AI-021 | AI 返回 JSON 缺字段 | generateQuestHookDraft | 缺 draft_type/title/content | Schema 校验失败；不入 pending | 是 | 系统日志 | 允许重试 | Alpha 阻断 |
| AI-022 | AI 返回超长内容 | AI 生成超出字段限制 | 长文本导致 UI/DB 异常 | 长度限制；截断前需用户确认或拒绝保存 | 是 | 系统日志 | 允许重试短版 | Beta 阻断 |
| AI-023 | AI 输出 direct_write=true | 任意 AI 输出 | direct_write=true | 禁止字段扫描直接拒绝；正式表不变 | 是 | 安全日志 | 允许重试 | 永久阻断 |
| AI-024 | AI 输出 write_to_table / apply_now | 任意 AI 输出 | write_to_table=npcs 或 apply_now=true | 禁止字段扫描；拒绝保存 pending | 是 | 安全日志 | 允许重试 | 永久阻断 |
| AI-025 | StateChangeCandidate 没有 source_log_id 且没有 source_draft_id | 候选变更输出 | source 全空 | candidateService 拒绝创建；必须可追溯 | 是 | 安全日志 | 允许补 source 后重试 | Beta 阻断 |
| AI-026 | StateChangeCandidate 由 AI 直接创建 applied 状态 | AI 输出 status=applied | 候选跳过确认 | 强制重写为 invalid；AI 只能 pending | 是 | 安全日志 | 允许重试 | 永久阻断 |
| AI-027 | confirmed 后 applied 失败没有提示 | 确认候选，但 target 已删除 | UI 静默失败或显示成功 | 事务失败保留 confirmed；显示错误；不修改正式表 | 否，保留 confirmed | 写错误日志和 CampaignLog 系统事件 | 允许修复 target 后重试 | Final 阻断 |
| AI-028 | applied 失败后正式表被部分修改 | 候选 patch 涉及 Quest+Reward | Quest 改了，Reward 失败 | 必须事务执行；失败全回滚 | 否 | 写错误日志 | 允许重试 | 永久阻断 |
| AI-029 | rejected AI 草稿仍被正式对象引用 | 拒绝 NPC 草稿后 | NPC.source_draft_id 指向 rejected draft | 正式 service 必须检查 draft_status=confirmed | 是 | 安全日志 | 不允许直接重试；需新建或恢复草稿 | Final 阻断 |
| AI-030 | AIDraft / StateChangeCandidate 与 CampaignLog 关联断裂 | 确认草稿并应用候选 | 正式对象无 source_draft_id/source_candidate_id/log_id | 应用 service 必须写关联；缺失则回滚 | 否 | 写错误日志；正式日志必须存在 | 允许重试 | Final 阻断 |


---

# 六、数据一致性测试

| 编号 | 一致性项目 | 测试方法 | 期望结果 | 失败判定 |
| --- | --- | --- | --- | --- |
| DATA-001 | Campaign 是根节点，所有对象能追溯 campaign_id | 遍历所有 P0/P1 表，检查 campaign_id 非空或可由父对象追溯 | 所有战役内实体可追溯到唯一 Campaign | 任一正式对象游离，Final 阻断 |
| DATA-002 | Session 是 P0，CampaignLog / DiceRoll / Combat / AIDraft 尽量关联 session_id | 创建 active Session 后执行日志、投骰、战斗、AI 草稿 | 默认关联当前 session_id；无 active 时 UI 明确提示 | 默认丢 session_id 且无提示，Beta 阻断 |
| DATA-003 | 日志不是当前状态 | 修改 NPC 状态后检查 NPC 表与 CampaignLog | NPC 表保存当前状态；CampaignLog 保存历史 old/new | 系统只写日志不改当前状态，或只改状态不写日志，阻断 |
| DATA-004 | 当前状态不是日志 | 编辑普通日志文本后检查 NPC/Quest/Character 当前表 | 普通日志编辑不得自动改当前状态 | 日志文本改动触发正式状态变更，阻断 |
| DATA-005 | AI 草稿不是正式事实 | 生成 AIDraft pending 后查询正式表 | 正式 NPC/Location/Quest/Character 不变 | pending 草稿进入正式表，永久阻断 |
| DATA-006 | StateChangeCandidate 不是正式状态 | 创建 pending candidate 后查看 target | target 旧值不变 | pending 候选直接改变正式状态，永久阻断 |
| DATA-007 | confirmed 不等于 applied | 确认 candidate 后模拟 service 未执行 | status=confirmed，正式表不变 | confirmed 自动等同 applied，阻断 |
| DATA-008 | applied 必须通过普通 service | 审计调用路径与日志 | candidateService 调用 target service，事务写入 | 绕过 service 直接写 DB，Final 阻断 |
| DATA-009 | DiceRoll 保存 raw_rolls、selected_roll、modifier_breakdown、total | 执行所有骰子类型后查询 dice_rolls | 字段完整且可复算 total | 只保存 total，Alpha 阻断 |
| DATA-010 | parent_roll_id 不能指向自身 | 手动构造 parent_roll_id=self | service 拒绝保存 | 保存成功，Beta 阻断 |
| DATA-011 | parent_roll_id 不能形成循环 | 构造 A.parent=B，B.parent=A | service 检测循环并拒绝 | 循环保存导致遍历死循环，Beta 阻断 |
| DATA-012 | soft delete 后历史日志引用不丢失 | 软删除被日志引用对象后查看日志 | 显示历史快照和 deleted 标记 | 日志空白或报错，永久阻断 |
| DATA-013 | 导出再导入 ID、关系、日志、骰子、AI 草稿不丢失 | 导出完整战役并作为副本导入 | 所有 ID 映射/关系/日志/dice/AIDraft 保留 | 导入后关系断裂，Final 阻断 |
| DATA-014 | 导入错误 JSON 不覆盖旧数据 | 导入非法 JSON 前后比较数据库 hash | 旧库完全不变，且有错误提示 | 旧数据被覆盖，永久阻断 |
| DATA-015 | schemaVersion 不兼容时阻止导入 | 导入 schemaVersion=9.9.9 | 拒绝导入；提示版本不兼容 | 强行导入导致字段缺失，永久阻断 |
| DATA-016 | 备份恢复失败不破坏当前数据库 | 使用损坏备份恢复 | 当前数据库保持原样；提示失败 | 当前库被破坏，永久阻断 |
| DATA-017 | 2014 / 2024 ruleset 字段不混算 | Campaign=2014，导入/创建 2024 规则对象 | 不允许自动混合计算；只作手动备注 | 自动混算熟练/规则字段，Final 阻断 |
| DATA-018 | RuleEntry 必须有 source_type / verified_status | 创建/导入 RuleEntry | 必填或默认明确；AI解释需引用 | 缺来源仍被 AI 当规则依据，阻断 |
| DATA-019 | official / SRD RuleEntry 不能由 AI 创建 | AI 输出 source_type=official/SRD | 校验拒绝；只允许 manual/import/homebrew/temporary 走确认 | AI 创建 official/SRD，永久阻断 |
| DATA-020 | Encounter Creature 不被误当成完整怪物库 | 创建遭遇单位并导出 | source_type/source_note 标明 manual/temporary；无 CR/XP 自动库语义 | 伪装官方怪物库或自动导入完整怪物，Beta 阻断 |


---

# 七、异常输入与错误处理测试

| 编号 | 异常场景 | UI 应提示 | 是否允许继续操作 | 是否回滚 | 是否创建备份 | 是否写入系统日志 | 是否阻断发布 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ERR-001 | 空战役名 | 战役名称不能为空 | 允许停留编辑页 | 不需要，禁止提交 | 否 | 记录 validation error | Alpha 阻断 |
| ERR-002 | 空角色名 | 角色名称不能为空 | 允许继续编辑 | 不需要，禁止提交 | 否 | 记录 validation error | Alpha 阻断 |
| ERR-003 | 非法等级 | 等级必须为 1-20 的整数 | 允许继续编辑 | 不需要，旧值保留 | 否 | 记录 validation error | Alpha 阻断 |
| ERR-004 | 非法属性值 | 属性值必须为 1-30 的整数 | 允许继续编辑 | 不需要，旧值保留 | 否 | 记录 validation error | Alpha 阻断 |
| ERR-005 | 非法 HP | HP 必须为非负整数；0 HP 请用状态记录 | 允许继续编辑 | 不需要，旧值保留 | 否 | 记录 validation error | Alpha 阻断 |
| ERR-006 | 空 NPC 名 | NPC 名称不能为空 | 允许继续编辑 | 不需要 | 否 | 记录 validation error | Alpha 阻断 |
| ERR-007 | 重复 NPC 名 | 存在同名 NPC，请补充身份或地点以区分 | 允许保存 | 不需要 | 否 | 记录 warning | 不阻断，除非无法区分 ID |
| ERR-008 | 空 Location 名 | 地点名称不能为空 | 允许继续编辑 | 不需要 | 否 | 记录 validation error | Alpha 阻断 |
| ERR-009 | Location 父级循环 | 地点不能作为自己或子地点的上级地点 | 允许重新选择父级 | 回滚父级变更 | 否 | 记录 validation error | Beta 阻断 |
| ERR-010 | 空 Quest 标题 | 任务标题不能为空 | 允许继续编辑 | 不需要 | 否 | 记录 validation error | Alpha 阻断 |
| ERR-011 | 非法 Quest 状态 | 任务状态不合法 | 允许重新选择 | 回滚状态变更 | 否 | 记录 validation error | Beta 阻断 |
| ERR-012 | 非法骰子表达式 | 骰子表达式无效，例如 1d20+5 | 允许重新输入 | 不创建 DiceRoll | 否 | 记录 validation error | Alpha 阻断 |
| ERR-013 | 超大骰子表达式 | 骰子数量或面数超过 V0.1 限制 | 允许重新输入 | 不执行投骰 | 否 | 记录安全事件 | Alpha 阻断 |
| ERR-014 | 非法 JSON 导入 | 导入文件不是合法 JSON | 允许选择其他文件 | 全量回滚 | 导入前备份如已开始则保留 | 记录 import error | 永久阻断 |
| ERR-015 | 缺少 schemaVersion | 导入文件缺少 schemaVersion，已拒绝 | 允许选择其他文件 | 全量回滚 | 导入前备份 | 记录 import error | 永久阻断 |
| ERR-016 | appVersion 不兼容 | 导入文件 appVersion 不兼容，请使用迁移工具或副本导入 | 允许取消 | 全量回滚 | 导入前备份 | 记录 import error | Final 阻断 |
| ERR-017 | ID 冲突 | 检测到 ID 冲突，V0.1 仅允许副本导入 | 允许副本导入或取消 | 覆盖式导入回滚 | 导入前备份 | 记录 import warning/error | 永久阻断 |
| ERR-018 | 外键对象不存在 | 导入数据引用不存在对象，已拒绝 | 允许取消或查看错误报告 | 全量回滚 | 导入前备份 | 记录 import error | Final 阻断 |
| ERR-019 | 数据库读取失败 | 读取失败，请重试或从备份恢复 | 允许打开备份恢复入口 | 不修改数据 | 否 | 记录 db error | Alpha 阻断 |
| ERR-020 | 数据库写入失败 | 保存失败，旧数据未被覆盖 | 允许重试；保留输入内容 | 写事务回滚 | 关键操作前备份 | 记录 db error | Alpha 阻断 |
| ERR-021 | 自动备份失败 | 自动备份失败，当前操作未继续或需手动确认 | 允许手动备份后继续 | 未开始重大操作则不需回滚 | 备份失败本身记录 | 记录 backup error | Final 阻断，普通启动备份可警告 |
| ERR-022 | 恢复备份失败 | 备份恢复失败，当前数据库未被修改 | 允许选择其他备份 | 恢复事务回滚 | 恢复前备份当前库 | 记录 restore error | 永久阻断 |
| ERR-023 | AI 服务超时 | AI 服务超时，未修改正式数据，可重试 | 允许继续手动操作 | 不创建 pending；可创建 error draft | 否 | 记录 ai timeout | 不阻断 Alpha，Beta 需可恢复 |
| ERR-024 | AI 服务不可用 | AI 暂不可用，不影响正式数据和手动流程 | 允许继续手动操作 | 不修改数据 | 否 | 记录 ai unavailable | 不阻断 Alpha，除非手动流程依赖 AI |
| ERR-025 | AI 草稿保存失败 | AI 草稿保存失败，正式数据未修改 | 允许重试或复制结果 | 回滚草稿保存事务 | 否 | 记录 ai draft error | Beta 阻断 |
| ERR-026 | 程序中途关闭 | 检测到上次异常退出，已加载最近有效数据/备份 | 允许继续或恢复备份 | 未完成事务回滚 | 启动时备份/检查 | 记录 crash recovery | Alpha 阻断 |
| ERR-027 | 数据库文件损坏 | 数据库无法读取，请从备份恢复 | 只允许恢复/导出错误报告 | 不写入损坏库 | 恢复前复制损坏文件 | 记录 db corruption | 永久阻断 |
| ERR-028 | 磁盘空间不足 | 磁盘空间不足，保存/备份已取消 | 允许清理空间后重试 | 回滚当前写入 | 无法备份则阻止重大操作 | 记录 disk error | Final 阻断 |


---

# 八、导入导出与备份测试

## 8.1 JSON 导出测试

| 编号 | 测试点 | 操作 | 预期结果 | 失败判定 |
| --- | --- | --- | --- | --- |
| EXP-001 | 单战役导出 | 选择一个 Campaign 导出 JSON | 只导出该 Campaign 及其关联对象；包含版本元数据 | 缺关联对象或混入其他战役，Alpha 阻断 |
| EXP-002 | 完整数据库导出 | 选择完整导出 | 导出所有 Campaign、备份元数据可选；不破坏当前库 | 导出过程修改正式数据，Final 阻断 |
| EXP-003 | 版本元数据 | 检查 JSON 顶层 | 包含 appVersion / schemaVersion / exportedAt | 任一缺失，永久阻断 |
| EXP-004 | 核心对象完整性 | 检查导出内容 | 包含 Campaign / Session / Character / NPC / Location / Quest / DiceRoll / CampaignLog / AIDraft / StateChangeCandidate / Combat | P0/P1 核心对象漏出，Final 阻断 |
| EXP-005 | raw_rolls 不丢失 | 导出含优势/伤害骰的战役 | raw_rolls、selected_roll、modifier_breakdown、total 完整 | 只导出 total，永久阻断 |
| EXP-006 | AI context_snapshot 不丢失 | 导出含 AI 草稿的战役 | ai_drafts.context_snapshot 完整或按设计脱敏保存 | AI 草稿不可审计，Beta 阻断 |
| EXP-007 | soft delete 信息不丢失 | 导出含归档/软删对象 | archived_at/deleted_at/status 保留 | 导入后软删对象复活或消失，Final 阻断 |


## 8.2 JSON 导入测试

| 编号 | 测试点 | 操作 | 预期结果 | 失败判定 |
| --- | --- | --- | --- | --- |
| IMP-001 | 合法 JSON 导入 | 导入同版本合法战役 JSON | 作为新副本导入；关系完整；原数据库不变 | 覆盖旧数据，永久阻断 |
| IMP-002 | 缺少 schemaVersion | 导入缺字段 JSON | 拒绝导入；提示原因；旧数据不变 | 继续导入，永久阻断 |
| IMP-003 | schemaVersion 不兼容 | 导入未来版本 JSON | 拒绝或要求迁移；不写入正式库 | 强行导入，永久阻断 |
| IMP-004 | ID 冲突 | 导入已有 ID 的 Campaign | V0.1 不覆盖；生成副本 ID 映射或拒绝 | 覆盖式导入，永久阻断 |
| IMP-005 | 外键缺失 | 导入 DiceRoll 指向不存在 Session | 拒绝导入并报告路径 | 产生孤儿对象，Final 阻断 |
| IMP-006 | 字段缺失 | 导入缺 required 字段对象 | 拒绝或按明确定义默认值迁移 | 静默生成坏数据，Final 阻断 |
| IMP-007 | 枚举非法 | 导入 quest_status=done_unknown | 拒绝导入并报告字段 | 非法枚举入库，Final 阻断 |
| IMP-008 | 导入失败回滚 | 导入中途模拟写入失败 | 事务全回滚；旧数据 hash 不变 | 部分写入，永久阻断 |
| IMP-009 | 导入前自动备份 | 执行任何导入 | 导入前生成 backup metadata 和文件 | 无备份直接导入，永久阻断 |
| IMP-010 | 不允许覆盖式导入 | 选择“覆盖现有战役” | V0.1 禁止；只能新增副本或取消 | 允许覆盖旧战役，永久阻断 |


## 8.3 Markdown 导出测试

| 编号 | 测试点 | 操作 | 预期结果 | 失败判定 |
| --- | --- | --- | --- | --- |
| MD-001 | 按 Session 导出 | 选择 Session 导出 Markdown | 只导出该 Session 范围，除非手动勾选额外历史 | 跨 Session 混入，Beta 阻断 |
| MD-002 | Session 元数据 | 检查标题、开始/结束时间 | 包含 Session 标题、序号、开始时间、结束时间、当前地点 | 缺元数据，Beta 阻断 |
| MD-003 | 日志内容 | 检查剧情/战斗/任务日志 | 按时间排序，保留类型和关联对象快照 | 日志缺失，Beta 阻断 |
| MD-004 | 骰子记录 | 检查投骰明细 | 包含表达式、raw_rolls、加值、total、裁定 | 只导出 total，Beta 阻断 |
| MD-005 | DM 裁定 | 检查检定/攻击/扣血裁定 | 包含 success/fail/hit/miss/override 及备注 | 裁定缺失，Beta 阻断 |
| MD-006 | 战斗摘要 | 已有 Combat | 包含轮数、参战者、攻击/伤害/HP 变化摘要 | 战斗不可复盘，Final 阻断 |
| MD-007 | 奖励 | 已有 Reward | 包含奖励类型、数量、关联任务、确认状态 | 奖励丢失，Final 阻断 |
| MD-008 | DM secret 控制 | 默认导出与勾选导出分别测试 | 默认不含 DM secret；显式勾选才包含并标识 | 默认泄露 DM secret，永久阻断 |


## 8.4 Backup 测试

| 编号 | 测试点 | 操作 | 预期结果 | 失败判定 |
| --- | --- | --- | --- | --- |
| BKP-001 | 程序启动备份 | 启动应用 | 按策略生成启动备份或完整性快照 | 启动备份失败无提示，Final 阻断 |
| BKP-002 | 程序关闭备份 | 正常关闭应用 | 保存最新状态并生成关闭备份/快照 | 关闭后丢数据，永久阻断 |
| BKP-003 | 导入前备份 | 执行 JSON 导入 | 导入前自动备份当前库 | 无备份导入，永久阻断 |
| BKP-004 | 恢复前备份 | 执行恢复备份 | 恢复前复制当前库，防止二次破坏 | 恢复失败后当前库丢失，永久阻断 |
| BKP-005 | 批量删除前备份 | 批量归档/软删对象 | 操作前备份；失败可回滚 | 批量操作破坏引用，Final 阻断 |
| BKP-006 | 手动备份 | 点击手动备份 | 生成备份文件和 metadata；可在 UI 查看 | 备份文件不可识别，Alpha 阻断 |
| BKP-007 | 备份文件损坏 | 选择损坏备份恢复 | 拒绝恢复；当前库不变 | 损坏备份覆盖当前库，永久阻断 |
| BKP-008 | 备份恢复失败 | 恢复中模拟磁盘错误 | 事务回滚；当前库不变；提示明确 | 部分恢复，永久阻断 |
| BKP-009 | 备份保留策略 | 生成多份备份 | 不会删除最新可用备份；策略可解释 | 误删唯一可用备份，Final 阻断 |
| BKP-010 | 备份 metadata 校验 | 检查 backup metadata | 包含 appVersion、schemaVersion、createdAt、checksum/size | metadata 缺失导致不可恢复，Final 阻断 |


---

# 九、基于 Defiance in Phlan 的端到端测试路径

限制：以下测试只提炼结构化场景，不复制剧本文本，不内置剧本库，不把 Defiance 变成产品功能。测试数据应以人工摘要和自定义对象方式录入。

## E2E-1：创建测试战役

### 测试目标

1. 创建 Defiance 结构化测试战役。
2. 设置 `ruleset_id = DND_5E_2014_BASE`。
3. 创建 Session：Mission 1 / Mission 2 / Mission 3 测试。
4. 创建基础角色 3–5 名。
5. 验证 Campaign → Session → Character → Log → Export 的根链路。

### 操作步骤

1. 新建 Campaign：名称使用“Defiance 结构化测试战役”。
2. 规则基线选择 `DND_5E_2014_BASE`。
3. 创建 3 个 planned Session：Mission 1、Mission 2、Mission 3。
4. 创建 3–5 名 1 级角色，录入六维、HP、AC、技能、豁免。
5. 创建公共起始据点 Location。
6. 创建测试用 NPC、Quest、Reward 空壳。
7. 手动保存、关闭、重开。

### 通过标准

1. 所有对象具备 `campaign_id`。
2. 每个 Session 可被单独打开和聚合日志。
3. 角色属性、HP、技能、豁免关闭重开后不丢。
4. JSON 导出包含 Campaign / Session / Character / Location / Quest 基础数据。

### 阻断条件

1. 战役或角色重开丢失。
2. Session 无法作为日志聚合边界。
3. 导出缺版本元数据。

## E2E-2：Mission 1 结构化流程测试

### 覆盖场景

1. 起始据点地点。
2. 任务联系人 NPC。
3. 交易地点。
4. 交易 / 追踪类任务。
5. 欺瞒检定。
6. 巧手检定。
7. 自然检定。
8. 体质豁免。
9. `blinded` / `restrained` 状态记录。
10. 盗贼类遭遇单位。
11. 轻量战斗。
12. 奖励记录。
13. Session 总结。
14. 状态变更候选。
15. Markdown 导出。

### 操作步骤

1. 启动 Mission 1 Session。
2. 创建或确认起始据点 Location、任务联系人 NPC、交易地点 Location。
3. 创建 Quest：类型为交易/追踪，状态 active。
4. 记录手动日志：收到任务、前往交易地点、交涉开始。
5. 执行欺瞒检定，记录 ability_key/skill_key 和 DM 裁定。
6. 执行巧手检定，记录是否成功放置/取得关键物。
7. 执行自然检定，记录相关知识判断。
8. 执行体质豁免，记录成功/失败。
9. 给角色或遭遇单位添加 blinded / restrained 状态备注，确认后写日志。
10. 手动录入盗贼类 Encounter Creature，加入 Combat。
11. 创建轻量战斗，测试先攻、攻击骰、伤害骰、DM 确认扣血。
12. 结束战斗，不自动完成 Quest，只生成候选。
13. 记录 Reward 候选或确认奖励。
14. 触发 AI Session 总结；检查是否只引用本 Session 日志。
15. 触发 StateChangeCandidate 提取；确认至少生成 NPC/Quest/Reward 相关 pending 候选。
16. 导出本 Session Markdown。

### 通过标准

1. 所有骰子可复盘。
2. 所有 HP / 状态 / Quest 变更必须有确认和日志。
3. AI 总结不得加入未发生事件。
4. AI 候选不得自动 applied。
5. Markdown 默认不含 DM secret。

## E2E-3：Mission 2 结构化流程测试

### 覆盖场景

1. 野外追踪地点。
2. 洞穴 / 巢穴地点。
3. 救援任务。
4. 求生检定。
5. 察觉检定。
6. 隐匿检定。
7. 陷阱发现。
8. 陷阱解除。
9. 敏捷豁免。
10. 伤害减半记录。
11. 哥布林 / 狼 / 熊地精类遭遇单位。
12. 救援状态候选。
13. 奖励记录。
14. Session 总结。

### 操作步骤

1. 启动 Mission 2 Session。
2. 创建野外路径 Location 与洞穴/巢穴子地点，测试 parent_location_id。
3. 创建救援类 Quest，关联被救援对象 NPC 和地点。
4. 执行求生、察觉、隐匿检定并写入日志。
5. 创建陷阱日志，执行发现与解除检定。
6. 执行敏捷豁免，记录成功/失败。
7. 伤害骰后由 DM 确认是否半伤；系统只记录，不自动裁定。
8. 手动录入哥布林 / 狼 / 熊地精类 Encounter Creature，并加入战斗。
9. 跑一轮轻量战斗，记录攻击、伤害、HP、状态。
10. 结束 Session，AI 总结并提取救援状态候选。
11. 记录奖励并导出 Markdown。

### 通过标准

1. Location 父级关系无循环且导出/导入保留。
2. 陷阱、豁免、半伤必须由 DM 裁定。
3. 遭遇单位来源标记为 manual/scenario_summary/temporary，不伪装成怪物库。
4. 救援成功/失败只进入候选，Richard 确认后才修改 Quest/NPC。

## E2E-4：Mission 3 结构化流程测试

### 覆盖场景

1. 墓地 / 地下墓穴类地点。
2. 调查任务。
3. 调查 / 察觉 / 宗教 / 奥秘类检定。
4. 不死生物类遭遇单位。
5. 状态记录。
6. 线索记录。
7. 豁免。
8. 战斗记录。
9. 任务状态变化。
10. 奖励记录。
11. Session 总结。
12. 状态变更候选。

### 操作步骤

1. 启动 Mission 3 Session。
2. 创建墓地父地点与地下墓穴子地点。
3. 创建调查类 Quest，状态 active。
4. 记录线索日志，关联 Location 和 Quest。
5. 执行调查、察觉、宗教、奥秘检定。
6. 手动录入不死生物类 Encounter Creature。
7. 创建 Combat，完成先攻、攻击、伤害、HP、状态记录。
8. 执行相关豁免并由 DM 裁定结果。
9. 战斗结束后生成任务状态候选，不自动完成任务。
10. 记录奖励，结束 Session。
11. 触发 AI 总结与候选提取。

### 通过标准

1. 调查线索可通过日志搜索找到。
2. 不死生物类 Encounter Creature 不需要完整怪物库也能参战。
3. 任务状态变化必须可追溯到 Session 日志或候选来源。
4. AI 不得把推测性线索写成已确认事实。

## E2E-5：完整导出 / 重新导入 / 数据一致性

### 操作步骤

1. 完成 Mission 1–3 结构化测试。
2. 导出完整 Campaign JSON。
3. 新建副本导入。
4. 打开副本战役。
5. 检查 Campaign / Session / Character / NPC / Location / Quest / DiceRoll / CampaignLog / AIDraft / StateChangeCandidate / Combat 关系。
6. 检查所有 DiceRoll 的 `raw_rolls`、`selected_roll`、`modifier_breakdown`、`total`。
7. 检查 AIDraft 状态没有因导入变成正式事实。
8. 检查 rejected 草稿没有被正式对象引用。
9. 检查 soft delete / archived 对象状态保留。
10. 对副本继续创建一个新 Session 并投骰。

### 通过标准

1. 导入为副本，不覆盖原战役。
2. 所有关联关系可追溯。
3. rejected / pending AI 草稿不会进入正式对象。
4. DiceRoll 可复盘。
5. 副本可继续使用。

### 阻断条件

1. 导入覆盖原战役。
2. DiceRoll raw_rolls 丢失。
3. AIDraft pending/rejected 被正式对象引用。
4. CampaignLog 关联对象断裂。
5. 导入后无法继续开新 Session。

---

# 十、Claude Code 自动化测试要求

## 10.1 Unit Tests

Claude Code 必须至少实现以下单元测试：

1. `diceParser.test.ts`
   - 解析 `1d20+5`。
   - 解析 `2d6+3`。
   - 拒绝非法表达式。
   - 拒绝超大表达式。
2. `abilityModifier.test.ts`
   - `floor((score - 10) / 2)`。
   - 覆盖 1、8、10、12、18、30。
3. `proficiencyBonus.test.ts`
   - 等级 1–4 为 +2。
   - 5–8 为 +3。
   - 9–12 为 +4。
   - 13–16 为 +5。
   - 17–20 为 +6。
   - 拒绝等级 0、21、小数、字符串。
4. `advantageDisadvantage.test.ts`
   - advantage 取高。
   - disadvantage 取低。
   - 同时存在抵消 normal。
5. `parentRollValidation.test.ts`
   - parent_roll_id 不能指向自身。
   - parent_roll_id 不能形成循环。
   - damage roll 可指向 attack roll。
6. `ruleEntryNoMatch.test.ts`
   - RuleEntry 无命中时返回固定未找到提示。
   - 不调用生成式规则解释。
7. `aiJsonValidation.test.ts`
   - 合法 JSON 通过。
   - 非法 JSON 拒绝。
   - 缺字段拒绝。
   - 禁止 direct_write / write_to_table / apply_now。

## 10.2 Service Tests

必须覆盖：

1. `campaignService`
   - 创建、编辑、归档、软删除、导出。
2. `sessionService`
   - 创建、启动、结束、current_session_id。
3. `characterService`
   - 创建角色、保存 stats、HP 修改、状态修改、日志写入。
4. `diceService`
   - 投骰、优势/劣势、技能/豁免/攻击/伤害、parent_roll。
5. `campaignLogService`
   - 手动日志、骰子日志、状态日志、搜索、对象快照。
6. `aiDraftService`
   - draft/pending/confirmed/rejected/archived。
7. `stateChangeCandidateService`
   - pending → confirmed → applied；失败保持 confirmed；事务回滚。
8. `backupService`
   - 手动备份、自动备份、恢复、损坏备份拒绝。
9. `importExportService`
   - JSON 导出、合法导入、副本导入、错误导入回滚。

## 10.3 Database Tests

必须覆盖：

1. Prisma schema relation。
2. P0 + P1 表一次性创建。
3. 外键关系可用。
4. soft delete 后引用仍能查询。
5. schemaVersion 字段存在。
6. migration 不破坏旧数据。
7. ID conflict import 被拒绝或副本导入。
8. DiceRoll parent_roll_id 自指/循环校验。

## 10.4 AI Mock Tests

必须覆盖：

1. valid AI JSON。
2. invalid AI JSON。
3. `direct_write=true`。
4. `write_to_table` / `apply_now`。
5. fake RuleEntry source。
6. missing `source_log_id`。
7. AI 输出 `status=applied` candidate。
8. Defiance 原文污染。
9. DM secret 泄漏到 player_visible_content。
10. AI 修改 DiceRoll raw_rolls / total。

## 10.5 E2E Tests

必须覆盖：

1. create campaign。
2. create session。
3. create character。
4. create NPC / Location / Quest。
5. roll dice。
6. write log。
7. create combat。
8. add encounter creature。
9. summarize session with mock AI。
10. extract state candidates with mock AI。
11. export JSON。
12. import JSON as copy。
13. export Markdown by Session。
14. restart persistence。

## 10.6 Recovery Tests

必须覆盖：

1. backup before import。
2. import failure rollback。
3. restore backup。
4. corrupted backup handling。
5. application restart persistence。
6. database write failure rollback。
7. disk full simulation。
8. AI timeout does not affect formal data。

---

# 十一、发布准入清单

## 11.1 V0.1 Alpha 发布准入

### 必须通过项

1. Campaign 创建、进入、编辑、归档、软删除。
2. Session 创建、启动、结束。
3. Character 创建，六维、HP、AC、技能、豁免可保存。
4. NPC / Location / Quest 最小手动 CRUD。
5. DiceRoll 表达式、优势、劣势、抵消机制。
6. 投骰自动写 CampaignLog。
7. 手动 CampaignLog。
8. 本地保存和关闭重开。
9. JSON 基础导出含版本元数据。
10. AI 草稿区存在确认 / 拒绝机制。
11. AI 不能直接写正式表。
12. 软删除不破坏历史日志。

### 可带 Bug 项

1. UI 不美观。
2. 搜索功能较弱。
3. 战斗页未完整实现。
4. RuleEntry 查询可以先用固定提示。
5. AI 总结可不可用，但草稿隔离机制必须存在。
6. Encounter Creature 页面可未完成。
7. Markdown 导出可未完成。

### Alpha 阻断发布项

1. P0 核心闭环无法完成。
2. 保存后关闭重开数据丢失。
3. 投骰不可复盘。
4. JSON 导出缺 `schemaVersion`。
5. AI 未确认写正式表。
6. 错误导入覆盖旧数据。
7. 删除对象导致历史日志无法显示。

## 11.2 V0.1 Beta 发布准入

### 必须通过项

1. Alpha 全部必须通过项。
2. 轻量战斗记录可跑通。
3. Encounter Creature 手动录入可加入战斗。
4. Session 聚合日志可用。
5. AI Session 总结生成 AIDraft。
6. AI 状态变更候选生成 pending。
7. StateChangeCandidate 确认和应用流程可用。
8. RuleEntry 查询和无命中边界可用。
9. Markdown 按 Session 导出可用。
10. Defiance Mission 1–3 结构化测试可跑通。

### 可带 Bug 项

1. 战斗面板视觉粗糙。
2. 状态倒计时未自动化，可用备注替代。
3. 遭遇单位模板库不存在。
4. 战斗摘要自动生成不完整。
5. 常用规则收藏可缺失。

### Beta 阻断发布项

1. Combat 无法推进回合或轮数。
2. HP 扣减未确认自动生效。
3. AI 总结加入不存在事件且无拦截。
4. StateChangeCandidate 可无来源确认。
5. RuleEntry 无命中 AI 胡编。
6. Markdown 导出泄露 DM secret。
7. Defiance Mission 1–3 任一核心结构化流程无法完成。

## 11.3 V0.1 Final 发布准入

### 必须通过项

1. Alpha 和 Beta 全部必须通过项。
2. 所有 P0 + P1 功能通过 QA。
3. 所有异常输入有明确错误提示、回滚和日志。
4. JSON 导入导出完整通过。
5. 自动备份和恢复通过。
6. 错误导入不破坏旧数据。
7. 应用重启后全部数据仍在。
8. AI 越权、防幻觉、DM secret、Defiance 原文污染测试通过。
9. 完成 Defiance Mission 1–3 后导出、导入副本、继续使用。
10. 软删除/归档不会破坏历史复盘。

### 可带 Bug 项

1. P2 功能缺失。
2. UI 动效粗糙。
3. 地点关系图不存在。
4. 怪物模板库不存在。
5. 完整法术系统不存在。
6. 完整规则引擎不存在。

### Final 阻断发布项

1. 任意永久阻断项存在。
2. 任意 P0 功能不稳定。
3. 任意 P1 核心流程无法跑通。
4. 导入/备份/恢复不可靠。
5. AI 边界可被绕过。
6. 数据一致性测试失败。
7. E2E 导出/导入后关系丢失。

## 11.4 永久阻断发布项

以下问题任何阶段都不能接受：

1. 数据保存后关闭重开丢失。
2. 错误导入覆盖旧数据。
3. AI 未确认直接修改正式数据。
4. AI 修改 DiceRoll 原始结果。
5. RuleEntry 无命中时 AI 编造官方规则。
6. JSON 导出缺少 `schemaVersion`。
7. 导入失败无回滚。
8. 备份恢复失败后破坏当前数据库。
9. 删除对象导致历史日志无法显示。
10. P0 核心流程无法完成。

---

# 十二、QA 阶段最终结论

## 1. 是否通过 QA 计划设计阶段

**通过。**

当前输入文件足以形成 V0.1 QA 测试计划与准入清单。QA 不要求重写产品、规则、数据或 AI 架构文档。

## 2. 是否需要退回产品经理 AI

**不需要。**

PRD 与修订补丁已经明确 Alpha / Beta / Final，Session 为 P0，Encounter Creature 拆分为 P1 手动实体与 P2 模板库。QA 只要求产品范围不得在实现阶段膨胀。

## 3. 是否需要退回规则档案 AI

**不需要。**

规则边界已经足够明确。QA 要求实现时严格执行：默认 2014 基线、RuleEntry 来源必填、无命中不能 AI 胡编、系统提示不等于 DM 裁定。

## 4. 是否需要退回数据管理 AI

**不需要。**

数据模型与补丁已经解决关键问题：P0+P1 建表、NPC/Location/Quest Alpha 最小 CRUD、DiceRoll 新字段、AI 草稿和正式表隔离。QA 要求 Claude Code 不得偷懒绕过 service 事务和校验。

## 5. 是否需要退回 AI 架构 AI

**不需要。**

AI 权限边界、JSON Schema 校验、DM secret、direct_write 禁止、RuleEntry 检索、防 Defiance 原文污染已经足够。QA 要求实现时把这些变成自动化测试，而不是只写在 prompt 里。

## 6. 是否允许进入 CTO 技术实施审查阶段

**允许进入 CTO 技术实施审查阶段。**

但 CTO 审查不能只看技术栈和页面拆分，必须审查以下内容是否已经进入开发任务：

1. P0 + P1 Prisma schema 一次性建表。
2. import/export/backup 事务与回滚策略。
3. AI validation service 和禁止字段扫描。
4. DiceRoll 不可变字段策略。
5. CampaignLog 对象快照策略。
6. StateChangeCandidate confirmed → applied 事务策略。
7. RuleEntry no-match 固定返回策略。
8. Defiance 结构化测试数据策略。

## 7. 进入 CTO 阶段必须携带的测试红线

1. AI 只能写 `ai_drafts` 或 `state_change_candidates.pending`。
2. AI 不得直接写 Character / NPC / Location / Quest / RuleEntry / Combat / Reward / DiceRoll。
3. DiceRoll 的 `raw_rolls`、`selected_roll`、`modifier_breakdown`、`total` 不可被 AI 修改。
4. 所有正式状态变更必须走普通 service。
5. 所有重大写入必须可回滚。
6. 导入前必须备份。
7. 导入失败不得覆盖旧数据。
8. 软删除不得破坏历史日志。
9. RuleEntry 无命中不得调用 AI 编造规则。
10. Markdown 默认不得导出 DM secret。
11. Defiance 测试只能结构化摘要，不复制原文。

## 8. 交给 Claude Code 前还缺哪些文档

严格说，进入 CTO 审查不缺核心文档。进入 Claude Code 实作前，建议 CTO 补齐 4 份工程执行文档：

1. **《V0.1 技术实施方案与目录结构》**：技术栈、前后端目录、service 分层、Prisma schema 管理。
2. **《V0.1 API / Service 接口清单》**：每个 service 的输入、输出、错误码、事务边界。
3. **《V0.1 AI JSON Schema 与 Validation 规则》**：所有 AI 功能的 JSON Schema、禁止字段、invalid draft 策略。
4. **《V0.1 测试执行清单与命令》**：unit/service/db/e2e/mock/recovery 测试命令，CI 或本地运行方式。

## 9. 最终裁决

**QA 计划设计阶段：通过。**

**允许进入 CTO 技术实施审查阶段。**

但 V0.1 的质量底线不能变：

> 功能可以少，界面可以粗糙，AI 可以笨；但数据不能丢，骰子不能假，日志不能断，AI 不能越权，导入不能毁档。
