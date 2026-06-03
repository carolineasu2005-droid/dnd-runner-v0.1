# DND跑团程序 V0.1 PRD 产品需求文档

文档版本：PRD V0.1  
产品阶段：范围冻结后规格化  
目标交付对象：Claude Code / CTO AI / 数据管理 AI / QA AI / AI 架构 AI  
产品负责人：产品经理 AI  
项目所有者：Richard  

---

# 一、PRD 总览

## 1. 产品名称

**DND跑团程序 V0.1**

建议 UI 展示名：

**DND 跑团中控台**

## 2. 版本

**V0.1 本地自用版**

## 3. 目标用户

### 第一目标用户

Richard 本人。

### 次级潜在用户

DM、小型跑团用户、单人跑团用户。

### V0.1 用户优先级

V0.1 只优先服务 Richard 自用，不为商业化、多用户协作、公开部署做额外设计。

## 4. 产品定位

DND跑团程序 V0.1 是一个 **本地 DND 跑团辅助中控台**。

它用于支持 Richard 在跑团中完成：

建战役 → 建角色/NPC/地点/任务 → 投骰 → 记录日志 → 轻量战斗/状态记录 → AI 草稿与总结 → Richard 确认状态变更 → 本地保存/备份/导出 → 下次继续。

## 5. V0.1 成功标准

V0.1 成功不以功能数量衡量，而以以下结果衡量：

1. Richard 能创建并进入一个战役。
2. Richard 能创建角色、NPC、地点、任务。
3. Richard 能投骰，看到原始骰面、加值、总值，并自动写入日志。
4. Richard 能记录剧情日志、战斗日志、任务变化、NPC 状态变化。
5. Richard 能建立一次轻量战斗，记录参战者、先攻、当前回合、HP、状态、攻击骰、伤害骰、DM 裁定。
6. AI 能生成 NPC、地点、任务钩子草稿，并且不能直接污染正式数据。
7. AI 能总结 Session 日志，并提取候选状态变更。
8. Richard 能采纳、修改、拒绝 AI 候选变更。
9. 数据能本地保存、自动备份、JSON 导入导出、Markdown 日志导出。
10. 关闭程序后重新打开，战役状态仍然存在。
11. 错误导入不会破坏旧数据。

## 6. 明确不做内容

V0.1 明确不做：

1. 完整 AI DM。
2. 多人在线。
3. 账号系统。
4. 云同步。
5. 完整 VTT。
6. 实时地图。
7. 战雾。
8. 自动测距。
9. 完整规则引擎。
10. 完整角色构筑器。
11. 自动升级系统。
12. 完整法术库。
13. 完整怪物图鉴。
14. 完整物品数据库。
15. 商业化系统。
16. 插件市场。
17. 大型世界模拟。
18. AI 自动修改正式世界状态。
19. AI 自动判定剧情结果。
20. AI 自动裁定规则争议。

---

# 二、V0.1 功能优先级总表

## P0：必须完成，阻塞 V0.1 基础发布

| 功能名称 | 用户价值 | 是否阻塞 V0.1 发布 | 是否用于 Defiance in Phlan 测试 |
|---|---|---:|---:|
| 战役管理 | 建立所有数据的根节点，避免角色、日志、NPC 混乱 | 是 | 是 |
| 角色卡基础系统 | 支持 1 级角色录入、HP/AC/技能/豁免查看 | 是 | 是 |
| NPC 基础资料 | 记录任务发布者、敌对单位、可交互角色 | 是 | 是 |
| 地点基础资料 | 记录茶馆、谷仓、洞穴、墓穴、房间等地点结构 | 是 | 是 |
| 任务基础资料 | 支持多个小任务状态推进 | 是 | 是 |
| 骰子表达式 | 支持 `1d20+5`、`2d6+3` 等核心操作 | 是 | 是 |
| 优势/劣势投骰 | 支持 DND 高频 d20 机制 | 是 | 是 |
| 技能检定快捷投骰 | 支持潜行、察觉、欺瞒、巧手等检定 | 是 | 是 |
| 豁免检定快捷投骰 | 支持体质、敏捷等豁免流程 | 是 | 是 |
| 攻击骰 / 伤害骰基础记录 | 支持战斗最小结算 | 是 | 是 |
| CampaignLog 战役日志 | 保存跑团历史、骰子结果、裁定和状态变更 | 是 | 是 |
| DM 手动裁定记录 | 保留 Richard 作为 DM 的最终确认权 | 是 | 是 |
| AI 草稿区与确认机制 | 防止 AI 草稿直接变成正式设定 | 是 | 是 |
| 本地保存 | 自用工具的可信基础 | 是 | 是 |
| 自动备份 | 防止跑团资料丢失 | 是 | 是 |
| JSON 导入/导出 | 支持迁移、恢复、备份 | 是 | 是 |
| Markdown 日志导出 | 方便复盘、分享、归档 | 是 | 是 |
| 软删除/归档 | 防止误删核心资料 | 是 | 是 |

## P1：进入 V0.1 完整版，但允许在 P0 跑通后实现

| 功能名称 | 用户价值 | 是否阻塞 V0.1 发布 | 是否用于 Defiance in Phlan 测试 |
|---|---|---:|---:|
| 轻量战斗记录页 | 支持真实低等级遭遇战，不做完整 VTT | 是，阻塞完整 V0.1 验收 | 是 |
| 添加参战者 | 将角色、NPC、遭遇单位加入战斗 | 是，战斗验收必需 | 是 |
| 先攻顺序 | 防止战斗轮次混乱 | 是，战斗验收必需 | 是 |
| 当前回合 / 当前轮 | 记录当前行动者和轮数 | 是，战斗验收必需 | 是 |
| HP / 临时 HP 管理 | 记录受伤、治疗、临时 HP | 是，战斗验收必需 | 是 |
| 状态备注 | 记录目盲、束缚、中毒、倒地等状态 | 是，战斗验收必需 | 是 |
| 攻击骰 | 支持命中判断辅助 | 是，战斗验收必需 | 是 |
| 伤害骰 | 支持伤害计算与日志 | 是，战斗验收必需 | 是 |
| DM 命中/未命中确认 | 防止系统强行裁定 | 是，战斗验收必需 | 是 |
| 战斗日志 | 支持战斗复盘和 AI 总结 | 是，战斗验收必需 | 是 |
| 基础规则查询 | 快速查询检定、状态、攻击、休息等规则摘要 | 否，但应进入 V0.1 | 是 |
| AI 日志总结 | 减少 Session 后整理负担 | 否，但应进入 V0.1 | 是 |
| AI 状态变更候选提取 | 从日志中提取 NPC、任务、地点变化候选 | 否，但应进入 V0.1 | 是 |
| 常用规则收藏 | 跑团时快速打开高频规则 | 否 | 是 |

## P2：可延后，不阻塞 V0.1

| 功能名称 | 用户价值 | 是否阻塞 V0.1 发布 | 是否用于 Defiance in Phlan 测试 |
|---|---|---:|---:|
| 遭遇单位简表 / Encounter Creature 快捷模板库 | 快速复用常见敌人简表 | 否 | 是，可手动录入替代 |
| 更漂亮的战斗面板 | 提升视觉体验 | 否 | 否 |
| 状态倒计时提醒 | 减少状态遗忘 | 否 | 是，但 V0.1 可用手动备注替代 |
| 战斗摘要自动生成 | 提高复盘效率 | 否 | 是，但可由 Session 总结替代 |
| 自定义物品库 | 记录奖励、药水、卷轴、战利品 | 否 | 是，但 V0.1 用任务奖励/备注替代 |
| 自定义法术卡片 | 记录法术名称、伤害、豁免类型 | 否 | 可选 |
| 地点关系图 | 显示父级地点和子地点 | 否 | 可选 |

## P3：明确不做

| 功能名称 | 用户价值 | 是否阻塞 V0.1 发布 | 是否用于 Defiance in Phlan 测试 |
|---|---|---:|---:|
| 多人在线 | 后期小队协作 | 否 | 否 |
| 账号系统 | 后期用户管理 | 否 | 否 |
| 云同步 | 后期多设备同步 | 否 | 否 |
| 实时地图/VTT | 后期地图战斗 | 否 | 否 |
| 战雾 | 后期 VTT 体验 | 否 | 否 |
| 完整 AI DM | 后期实验功能 | 否 | 否 |
| 完整规则引擎 | 后期规则自动化 | 否 | 否 |
| 完整角色构筑器 | 后期角色创建体验 | 否 | 否 |
| 完整怪物图鉴 | 后期资料库 | 否 | 否 |
| 完整法术库 | 后期资料库 | 否 | 否 |
| 商业化系统 | 商业平台需求 | 否 | 否 |

---

# 三、页面清单

## 1. 战役列表页

### 页面目的

显示所有战役，支持创建、进入、归档、恢复、软删除。

### 显示内容

- 战役名称
- 简介
- 当前状态：active / archived / deleted
- 最近更新时间
- 当前 Session 摘要
- 角色数量
- NPC 数量
- 任务数量
- 日志数量
- 最近备份时间

### 输入字段

- 战役名称
- 战役简介
- 规则版本，默认 `DND_5E_2014`
- 起始地点，可空
- DM 备注，可空

### 主要按钮

- 新建战役
- 进入战役
- 编辑战役
- 归档
- 恢复
- 软删除
- 导出战役 JSON

### 成功状态

- 新战役创建成功并出现在列表。
- 进入战役后打开战役首页。
- 归档后不在默认 active 列表显示，但可切换查看。
- 软删除后进入回收/删除列表，不物理删除数据。

### 失败状态

- 名称为空：提示“战役名称不能为空”。
- 名称重复：提示“已存在同名战役，可继续创建但建议修改名称”，允许创建但自动显示唯一 ID。
- 保存失败：提示“保存失败，旧数据未被覆盖”。
- 数据库读取失败：提示“读取战役列表失败，请尝试从备份恢复”。

### 是否写入 CampaignLog

- 创建战役：写入系统日志。
- 编辑战役关键字段：写入系统日志。
- 归档/恢复/软删除：写入系统日志。

### 是否影响当前世界状态

是。创建、归档、恢复会影响战役可用状态。

### 是否需要 Richard / DM 确认

- 创建：不需要二次确认。
- 归档：需要确认。
- 软删除：需要确认。
- 恢复：需要确认。

## 2. 战役首页 / 中控台

### 页面目的

作为当前战役的总入口，让 Richard 跑团时不频繁跳页面。

### 显示内容

- 战役名称
- 当前 Session
- 当前队伍位置
- 当前游戏内时间，可空
- 活跃角色列表
- 活跃任务
- 重要 NPC
- 重要地点
- 最近日志
- 待处理 AI 草稿
- 待确认状态变更候选
- 快捷骰子面板
- 轻量战斗入口
- 最近备份状态

### 输入字段

- 当前队伍位置
- 当前游戏内时间
- 本次 Session 标题
- 快速日志正文
- DM 临时备注

### 主要按钮

- 新建 Session
- 继续 Session
- 快速记录日志
- 快速投骰
- 新建角色
- 新建 NPC
- 新建地点
- 新建任务
- 打开战斗记录
- AI 总结本 Session
- 导出日志
- 手动保存
- 手动备份

### 成功状态

- 快速日志成功写入 CampaignLog。
- Session 成功创建或继续。
- 当前状态修改后保存成功。
- AI 草稿数量展示正确。

### 失败状态

- 无当前战役：返回战役列表。
- 保存失败：提示并保留输入内容。
- AI 草稿加载失败：提示“不影响正式数据”。

### 是否写入 CampaignLog

是。快速日志、状态变更、Session 开始/结束、手动保存、备份事件写入。

### 是否影响当前世界状态

是。队伍位置、当前 Session、任务/NPC/地点状态入口会影响当前世界状态。

### 是否需要 Richard / DM 确认

- 手动状态修改：保存前确认。
- AI 候选变更：必须确认。
- 快速日志：不需要二次确认，但可编辑。

## 3. 角色卡列表页

### 页面目的

管理当前战役下所有玩家角色。

### 显示内容

- 角色名
- 玩家名
- 种族/物种
- 职业
- 等级
- HP 当前/最大/临时
- AC
- 先攻
- 状态标签
- 是否归档

### 输入字段

- 搜索关键词
- 职业筛选
- 状态筛选
- 是否显示归档角色

### 主要按钮

- 新建角色
- 查看详情
- 编辑
- 归档
- 恢复
- 软删除
- 快速投技能检定
- 快速修改 HP

### 成功状态

- 列表显示当前战役所有角色。
- 搜索和筛选能返回正确结果。
- 角色归档后从默认列表隐藏。

### 失败状态

- 无角色：显示“暂无角色，请新建角色”。
- 读取失败：提示“角色列表读取失败”。

### 是否写入 CampaignLog

- 新建角色：写入。
- 归档/恢复/软删除：写入。
- 快速修改 HP：写入。

### 是否影响当前世界状态

是。角色当前 HP、状态、归档状态属于当前状态。

### 是否需要 Richard / DM 确认

- 归档、软删除需要确认。
- 快速 HP 修改需要确认或撤销入口。

## 4. 角色卡详情页

### 页面目的

查看和编辑角色基础信息、属性、技能、豁免、HP、AC、先攻、备注。

### 显示内容

- 基础信息
- 六维属性
- 自动计算属性调整值
- 熟练加值
- 技能熟练状态
- 豁免熟练状态
- HP / 临时 HP / AC / 先攻 / 速度
- 装备文本
- 法术文本
- 当前状态
- 角色备注
- 最近相关日志

### 输入字段

- name
- player_name
- race_or_species
- class_name
- level
- background
- alignment
- str_score / dex_score / con_score / int_score / wis_score / cha_score
- max_hp
- current_hp
- temporary_hp
- armor_class
- initiative_bonus
- speed
- skills
- saving_throws
- inventory_text
- spells_text
- notes

### 主要按钮

- 编辑
- 保存
- 取消
- 投属性检定
- 投技能检定
- 投豁免
- 修改 HP
- 添加状态
- 移除状态
- 记录到日志
- 归档
- 软删除

### 成功状态

- 修改保存后重新计算调整值、熟练加值、技能/豁免加值。
- HP 修改写入日志。
- 检定结果写入日志。

### 失败状态

- 名称为空：禁止保存。
- 等级非法：提示“等级必须为 1-20 的整数”。
- 属性非法：提示“属性值必须为 1-30 的整数”。
- HP 非法：提示“HP 不能小于 0；如需死亡/昏迷，请使用状态标记”。
- 保存失败：保留编辑内容。

### 是否写入 CampaignLog

是。创建、关键字段修改、HP 修改、状态变更、检定、归档/删除写入。

### 是否影响当前世界状态

是。角色卡详情页直接影响角色当前状态。

### 是否需要 Richard / DM 确认

- 保存角色：需要点击保存。
- HP 修改：需要确认。
- 状态变更：需要确认。
- AI 不允许直接修改角色卡。

## 5. NPC 列表页

### 页面目的

管理当前战役 NPC，支持按身份、地点、态度、状态搜索。

### 显示内容

- NPC 名称
- 身份/类型
- 所在地点
- 阵营/态度
- 生死状态
- 是否玩家已知
- 来源：manual / ai_confirmed / imported
- 最近更新时间

### 输入字段

- 搜索关键词
- 地点筛选
- 态度筛选
- 状态筛选
- 来源筛选

### 主要按钮

- 新建 NPC
- AI 生成 NPC 草稿
- 查看详情
- 编辑
- 归档
- 软删除

### 成功状态

- NPC 成功创建。
- AI 生成结果进入草稿区，不进入正式 NPC 列表，除非采纳。
- 同名 NPC 显示唯一 ID 或标签区分。

### 失败状态

- 名称为空：禁止保存。
- 同名 NPC：允许保存，但提示“存在同名 NPC，请补充身份或地点以区分”。
- 读取失败：提示“不影响其他模块”。

### 是否写入 CampaignLog

创建、编辑关键状态、归档、删除写入。

### 是否影响当前世界状态

是。NPC 状态、态度、生死、地点影响世界状态。

### 是否需要 Richard / DM 确认

- 新建手动 NPC：保存即确认。
- AI NPC：必须采纳/修改后确认。
- 删除/归档：需要确认。

## 6. NPC 详情页

### 页面目的

记录 NPC 的正式设定、玩家已知信息、DM 秘密、关系、任务关联、状态变化。

### 显示内容

- 名称
- 身份
- 类型
- 所在地点
- 态度
- 生死状态
- 性格
- 目标
- 关系
- 玩家已知信息
- DM 秘密
- 相关任务
- 相关日志
- 来源记录

### 输入字段

- name
- npc_type
- identity
- faction
- attitude
- location_id
- alive_status
- personality
- goal
- relationships_text
- player_known_info
- dm_secret
- notes
- source

### 主要按钮

- 编辑
- 保存
- 添加关系
- 关联任务
- 状态变化
- 记录到日志
- 从 AI 草稿更新
- 归档
- 软删除

### 成功状态

- NPC 状态修改成功。
- 状态变化写入 CampaignLog。
- AI 草稿采纳后写入 NPC，并保留草稿来源。

### 失败状态

- 必填字段缺失。
- 关联任务不存在。
- 关联地点已删除：提示“目标地点已删除，可重新选择或保留历史引用”。

### 是否写入 CampaignLog

是。创建、态度变化、生死变化、地点变化、关联任务变化、AI 草稿采纳写入。

### 是否影响当前世界状态

是。

### 是否需要 Richard / DM 确认

所有关键状态变更需要保存确认。AI 草稿必须确认。

## 7. 地点列表页

### 页面目的

管理当前战役地点，包括城市、建筑、房间、洞穴、墓穴、战斗场地等。

### 显示内容

- 地点名称
- 地点类型
- 父级地点
- 当前状态
- 危险等级
- 玩家是否知道
- 相关 NPC 数
- 相关任务数

### 输入字段

- 搜索关键词
- 类型筛选
- 父级地点筛选
- 状态筛选
- 玩家已知筛选

### 主要按钮

- 新建地点
- AI 生成地点草稿
- 查看详情
- 编辑
- 归档
- 软删除

### 成功状态

- 地点创建成功。
- 父子地点关系保存成功。
- 地点状态能被任务和日志引用。

### 失败状态

- 名称为空。
- 父级地点不存在。
- 循环父级引用：提示“地点不能作为自己的上级地点”。

### 是否写入 CampaignLog

创建、状态变化、归档、删除写入。

### 是否影响当前世界状态

是。地点当前状态属于世界状态。

### 是否需要 Richard / DM 确认

创建、编辑保存确认。AI 地点必须确认。

## 8. 地点详情页

### 页面目的

记录地点描述、子地点、重要人物、危险、当前状态、事件历史。

### 显示内容

- 地点名称
- 类型
- 父级地点
- 描述
- 当前状态
- 危险等级
- 玩家是否知道
- 重要 NPC
- 相关任务
- 子地点
- 相关日志
- DM 秘密

### 输入字段

- name
- location_type
- parent_location_id
- description
- current_status
- danger_level
- is_known_to_players
- important_npcs
- dm_secret
- notes

### 主要按钮

- 编辑
- 保存
- 新建子地点
- 关联 NPC
- 关联任务
- 记录事件
- 从 AI 草稿更新
- 归档
- 软删除

### 成功状态

- 地点详情保存成功。
- 子地点正确显示。
- 相关日志可追溯。

### 失败状态

- 父级地点非法。
- 保存失败。
- 删除被任务/NPC引用地点时提示引用关系。

### 是否写入 CampaignLog

是。创建、当前状态变化、重要事件写入。

### 是否影响当前世界状态

是。

### 是否需要 Richard / DM 确认

是。AI 草稿必须确认。

## 9. 任务列表页

### 页面目的

管理所有任务状态，支持多小任务结构。

### 显示内容

- 任务名称
- 状态：not_started / active / completed / failed / on_hold
- 发布 NPC
- 相关地点
- 奖励摘要
- 更新时间
- 是否主线/支线/临时任务

### 输入字段

- 搜索关键词
- 状态筛选
- 发布 NPC 筛选
- 地点筛选
- 任务类型筛选

### 主要按钮

- 新建任务
- AI 生成任务钩子草稿
- 查看详情
- 修改状态
- 完成任务
- 失败任务
- 搁置任务
- 归档
- 软删除

### 成功状态

- 任务创建成功。
- 任务状态变化写入日志。
- 奖励可记录。

### 失败状态

- 名称为空。
- 状态非法。
- 关联 NPC/地点不存在。
- 删除被日志引用任务时提示。

### 是否写入 CampaignLog

创建、状态变化、奖励记录、归档、删除写入。

### 是否影响当前世界状态

是。任务状态是世界状态核心部分。

### 是否需要 Richard / DM 确认

任务状态变化需要确认。AI 任务必须确认。

## 10. 任务详情页

### 页面目的

记录任务目标、线索、相关 NPC/地点、奖励、后果、状态变化历史。

### 显示内容

- 任务名称
- 任务类型
- 当前状态
- 目标
- 线索
- 发布 NPC
- 相关 NPC
- 相关地点
- 奖励
- 后果
- DM 备注
- 状态变化历史
- 相关日志

### 输入字段

- title
- quest_type
- status
- objective
- clues_text
- giver_npc_id
- related_npc_ids
- related_location_ids
- reward_text
- consequence_text
- dm_notes

### 主要按钮

- 编辑
- 保存
- 修改状态
- 添加线索
- 记录奖励
- 记录后果
- 关联日志
- 从 AI 草稿更新
- 归档
- 软删除

### 成功状态

- 任务状态成功更新。
- 奖励和后果写入日志。
- AI 候选变更采纳后更新任务状态。

### 失败状态

- 状态不合法。
- 关联对象不存在。
- 保存失败。

### 是否写入 CampaignLog

是。

### 是否影响当前世界状态

是。

### 是否需要 Richard / DM 确认

是。尤其是 completed / failed / reward 发放需要确认。

## 11. 骰子面板

### 页面目的

支持自由投骰、技能检定、豁免、攻击骰、伤害骰，并自动记录。

### 显示内容

- 自定义骰子表达式输入框
- 骰子类型快捷按钮
- 角色选择
- 目标选择，可选
- 投骰类型
- 优势/劣势/普通
- 临时加值
- DC，可选
- 结果展示：原始骰面、加值、总值、暴击/大失败、是否达成 DC
- DM 裁定按钮
- 最近投骰记录

### 输入字段

- dice_expression
- roll_type
- actor_id
- target_id
- advantage_state
- modifier
- dc
- reason
- manual_note

### 主要按钮

- 投骰
- 优势投骰
- 劣势投骰
- 技能检定
- 豁免检定
- 攻击骰
- 伤害骰
- 记录到日志
- DM 判定成功
- DM 判定失败
- DM 判定部分成功
- DM 覆盖结果
- 清空

### 成功状态

- 骰子表达式合法并返回结果。
- 结果自动写入 DiceRoll 和 CampaignLog。
- DM 裁定写入日志。

### 失败状态

- 非法表达式：提示“骰子表达式无效，例如 1d20+5”。
- 超大表达式：提示“骰子数量或面数超过 V0.1 限制”。
- 未选择角色但非必需：允许 custom roll。
- 保存日志失败：显示结果并提示“日志保存失败，可手动重试”。

### 是否写入 CampaignLog

是。所有投骰默认写入 CampaignLog，除非 Richard 明确选择“不记录”。

### 是否影响当前世界状态

普通投骰不影响。攻击/伤害/HP 修改在 DM 确认后影响。

### 是否需要 Richard / DM 确认

- 投骰不需要确认。
- 成功/失败/命中/扣血需要确认。

## 12. 战役日志页

### 页面目的

查看、搜索、编辑、导出 CampaignLog。

### 显示内容

- 日志列表
- 时间戳
- Session
- 类型：story / combat / check / save / attack / damage / npc / quest / item / system / note / ai
- 正文
- 关联对象
- 骰子结果
- DM 裁定
- 是否 AI 生成
- 是否已确认
- 搜索结果

### 输入字段

- 日志正文
- 日志类型
- 关联角色
- 关联 NPC
- 关联地点
- 关联任务
- 标签
- 搜索关键词
- 日期范围

### 主要按钮

- 新建日志
- 编辑日志
- 保存
- 软删除
- 恢复
- 搜索
- 按 Session 筛选
- AI 总结 Session
- 导出 Markdown

### 成功状态

- 日志保存成功。
- 搜索返回匹配日志。
- Markdown 导出成功。
- AI 总结生成草稿。

### 失败状态

- 正文为空：提示“日志正文不能为空”。
- 搜索无结果：显示“无匹配日志”。
- 导出失败：提示“导出失败，日志未被修改”。

### 是否写入 CampaignLog

日志自身写入 CampaignLog。编辑日志应保留修改记录或 updated_at。

### 是否影响当前世界状态

默认不影响。只有从日志提取并确认状态变更后才影响。

### 是否需要 Richard / DM 确认

- 手动日志保存不需要额外确认。
- AI 总结和状态候选必须确认。

## 13. 轻量战斗记录页

### 页面目的

记录战斗过程，不做地图，不做完整自动战斗，不替代 DM。

### 显示内容

- 战斗名称
- 当前轮数
- 当前行动者
- 参战者列表
- 阵营：party / ally / enemy / neutral
- 先攻值
- AC
- HP / 临时 HP
- 状态备注
- 攻击骰记录
- 伤害骰记录
- DM 命中/未命中确认
- 战斗日志
- 结束战斗按钮

### 输入字段

- encounter_name
- participant_type
- participant_id
- display_name
- initiative
- armor_class
- current_hp
- max_hp
- temporary_hp
- condition_notes
- attack_bonus
- damage_expression
- damage_type
- combat_note

### 主要按钮

- 新建战斗
- 添加参战者
- 从角色添加
- 从 NPC 添加
- 从遭遇单位简表添加
- 投先攻
- 手动调整先攻
- 下一回合
- 下一轮
- 攻击骰
- 伤害骰
- DM 确认命中
- DM 确认未命中
- 修改 HP
- 添加状态
- 移除状态
- 记录战斗日志
- 结束战斗
- 写入 CampaignLog

### 成功状态

- 战斗创建成功。
- 参战者按先攻排序。
- 当前行动者高亮。
- HP 和状态变化写入日志。
- 结束战斗后生成战斗结束日志。

### 失败状态

- 无参战者不能开始战斗。
- HP 输入非法。
- 先攻非法。
- 攻击骰表达式非法。
- 伤害骰表达式非法。
- 保存失败时不推进回合。

### 是否写入 CampaignLog

是。战斗开始、添加参战者、回合推进、攻击、伤害、HP 修改、状态变化、DM 裁定、战斗结束写入。

### 是否影响当前世界状态

是。HP、状态、NPC 生死、任务进度可能受影响，但正式任务/NPC/地点变更仍需 Richard 确认。

### 是否需要 Richard / DM 确认

是。命中、未命中、扣血、死亡、任务后果都需要 DM 确认。

## 14. 规则查询页

### 页面目的

轻量规则条目管理和检索，不做完整规则引擎。

### 显示内容

- 搜索框
- 分类筛选
- 规则标题
- 规则摘要
- 来源类型
- 规则版本
- 标签
- 是否房规
- 是否 AI 解释
- 是否需要 DM 裁定
- 收藏状态

### 输入字段

- title
- category
- content_summary
- source_type
- source_reference
- ruleset_id
- tags
- requires_dm_judgment
- notes

### 主要按钮

- 搜索
- 新建规则条目
- 编辑
- 收藏
- 取消收藏
- AI 解释规则
- 记录为临时裁定
- 软删除

### 成功状态

- 能搜索到匹配规则条目。
- 查询不到时明确显示“未找到明确规则依据”。
- AI 解释只能作为草稿或 ai_explanation，不覆盖正式规则。

### 失败状态

- 搜索无结果。
- 规则来源为空时禁止标记为 official/SRD。
- AI 返回空内容时提示。

### 是否写入 CampaignLog

- 新建房规/临时裁定：写入。
- 查询动作默认不写入。
- 将规则解释用于 DM 裁定时写入。

### 是否影响当前世界状态

默认不影响。临时裁定可影响当前 Session 规则状态。

### 是否需要 Richard / DM 确认

- AI 规则解释需要确认。
- 临时裁定保存需要确认。

## 15. AI 草稿区

### 页面目的

集中管理 AI 生成内容和状态变更候选，防止 AI 直接污染正式数据。

### 显示内容

- 草稿列表
- 类型：npc / location / quest_hook / session_summary / state_change_candidate / rule_explanation
- 状态：draft / pending / confirmed / rejected / archived
- 生成时间
- 输入上下文
- AI 输出内容
- 关联 CampaignLog
- 关联 Session
- 关联对象
- 采纳目标模块
- 操作历史

### 输入字段

- draft_type
- prompt
- context_scope
- generated_content
- target_module
- related_ids
- Richard 修改内容
- rejection_reason

### 主要按钮

- AI 生成
- AI 总结
- AI 提取状态变更
- 采纳 AI 草稿
- 修改 AI 草稿
- 拒绝 AI 草稿
- 归档 AI 草稿
- 创建正式 NPC
- 创建正式地点
- 创建正式任务
- 应用状态变更

### 成功状态

- AI 输出进入草稿区。
- 采纳后写入正式模块。
- 修改后保留原始 AI 内容和 Richard 修改内容。
- 拒绝后保留记录但不影响正式数据。

### 失败状态

- AI 返回空内容。
- AI 返回超长内容。
- 采纳目标模块缺失。
- 关联对象不存在。
- 保存草稿失败。

### 是否写入 CampaignLog

- AI 生成草稿：可写系统日志，默认不写剧情日志。
- AI 草稿被采纳：必须写入。
- AI 状态变更候选被采纳/拒绝：必须写入。
- AI 总结被确认：写入。

### 是否影响当前世界状态

草稿不影响。confirmed 后影响。

### 是否需要 Richard / DM 确认

必须需要。

## 16. 导入 / 导出 / 备份页

### 页面目的

保护本地数据，支持导出、导入、恢复和备份记录查看。

### 显示内容

- 当前数据库版本
- schemaVersion
- appVersion
- 最近自动备份
- 备份列表
- 导出记录
- 导入预览
- 校验结果
- 错误信息

### 输入字段

- 导入 JSON 文件
- 导出范围：完整数据库 / 单战役 / 单 Session 日志
- 备份备注
- 恢复目标备份

### 主要按钮

- 导出完整战役 JSON
- 导出完整数据库 JSON
- 导出 Session 日志 Markdown
- 导入战役 JSON
- 校验导入文件
- 创建手动备份
- 从备份恢复
- 删除旧备份
- 打开备份目录

### 成功状态

- JSON 导出成功。
- Markdown 导出成功。
- 导入前成功预览对象数量。
- 导入成功后生成导入日志。
- 恢复备份成功后重新加载数据。

### 失败状态

- JSON 格式错误。
- 版本不兼容。
- 必填字段缺失。
- 导入对象 ID 冲突。
- 备份失败。
- 恢复失败。
- 数据库读取失败。

### 是否写入 CampaignLog

是。导入、导出、备份、恢复事件写入系统日志。

### 是否影响当前世界状态

导入和恢复会影响。导出不影响。

### 是否需要 Richard / DM 确认

- 导出不需要。
- 导入需要确认。
- 恢复备份需要二次确认。
- 覆盖式导入不允许；V0.1 只允许新增导入或生成副本导入。

---

# 四、核心用户流程

## 1. 创建新战役

1. Richard 打开战役列表页。
2. 点击“新建战役”。
3. 输入战役名称、简介、规则版本。
4. 点击“保存”。
5. 系统创建 Campaign，生成 campaign_id。
6. 系统写入 CampaignLog：创建战役。
7. 系统跳转战役首页。
8. 成功：显示战役首页。
9. 失败：名称为空禁止保存；数据库失败不覆盖旧数据。

## 2. 创建 1 级角色

1. 进入角色卡列表页。
2. 点击“新建角色”。
3. 输入角色名、玩家名、种族、职业、等级 1。
4. 输入六维属性。
5. 输入 HP、AC、速度、先攻修正。
6. 勾选技能熟练和豁免熟练。
7. 系统自动计算属性调整值和熟练加值。
8. 点击保存。
9. 系统写入 Character、CharacterStats、Skill/Saving Throw 数据。
10. 系统写入 CampaignLog：创建角色。
11. 成功：角色出现在列表。
12. 失败：属性非法、等级非法、名称为空时提示。

## 3. 创建 NPC

1. 进入 NPC 列表页。
2. 点击“新建 NPC”。
3. 输入名称、身份、阵营/态度、地点、性格、目标、玩家已知信息、DM 秘密。
4. 点击保存。
5. 系统创建 NPC。
6. 系统写入 CampaignLog：创建 NPC。
7. 成功：NPC 出现在列表。
8. 失败：名称为空禁止保存；同名提示但允许保存。

## 4. 创建地点

1. 进入地点列表页。
2. 点击“新建地点”。
3. 输入名称、类型、父级地点、描述、当前状态、危险等级。
4. 点击保存。
5. 系统创建 Location。
6. 系统写入 CampaignLog：创建地点。
7. 成功：地点可被 NPC、任务、日志引用。
8. 失败：父级地点非法或循环引用时禁止保存。

## 5. 创建任务

1. 进入任务列表页。
2. 点击“新建任务”。
3. 输入任务名称、类型、目标、状态、发布 NPC、相关地点、奖励、备注。
4. 点击保存。
5. 系统创建 Quest。
6. 系统写入 CampaignLog：创建任务。
7. 成功：任务显示为未开始或进行中。
8. 失败：状态非法或名称为空时禁止保存。

## 6. 执行一次普通骰子表达式

1. 打开骰子面板。
2. 输入 `1d20+5`。
3. 输入用途备注，如“普通检定”。
4. 点击“投骰”。
5. 系统解析表达式。
6. 系统生成随机骰面，计算总值。
7. 系统保存 DiceRoll。
8. 系统自动写入 CampaignLog。
9. 成功：显示原始骰面、加值、总值。
10. 失败：非法表达式提示示例格式。

## 7. 执行一次技能检定

1. 打开角色卡详情页或骰子面板。
2. 选择角色。
3. 选择技能，如 Stealth / Perception / Deception / Sleight of Hand。
4. 选择普通 / 优势 / 劣势。
5. 输入临时加值和 DC，可空。
6. 点击“投技能检定”。
7. 系统根据角色属性、熟练、专精、临时加值计算最终修正。
8. 系统投 d20。
9. 显示总值和是否达到 DC。
10. Richard 点击成功 / 失败 / 部分成功 / 无效。
11. 系统写入 DiceRoll 和 CampaignLog。
12. 成功：结果可在日志搜索。
13. 失败：角色数据缺失时提示。

## 8. 执行一次豁免检定

1. 选择角色。
2. 选择豁免类型：STR / DEX / CON / INT / WIS / CHA。
3. 选择普通 / 优势 / 劣势。
4. 输入 DC 和用途。
5. 点击“投豁免”。
6. 系统计算属性调整值、熟练加值、临时加值。
7. 系统投 d20。
8. Richard 确认成功/失败。
9. 系统写入 DiceRoll 和 CampaignLog。
10. 如豁免失败导致状态，Richard 点击“添加状态”。

## 9. 执行一次攻击骰和伤害骰

1. 进入轻量战斗记录页。
2. 选择攻击者。
3. 选择目标。
4. 输入攻击加值，或使用遭遇单位简表/角色字段。
5. 点击“攻击骰”。
6. 系统投 `1d20 + attack_bonus`。
7. 系统显示目标 AC 和命中提示。
8. Richard 点击“命中”或“未命中”。
9. 若命中，输入伤害表达式，如 `1d8+3`。
10. 点击“伤害骰”。
11. 系统显示伤害结果。
12. Richard 确认是否扣血。
13. 系统更新 HP。
14. 系统写入战斗日志和 CampaignLog。

## 10. 记录一次剧情日志

1. 在战役首页或日志页输入正文。
2. 选择类型 story。
3. 关联 NPC/地点/任务，可空。
4. 点击保存。
5. 系统写入 CampaignLog。
6. 成功：日志显示在最近日志中。
7. 失败：正文为空禁止保存。

## 11. 建立一次轻量战斗

1. 打开轻量战斗记录页。
2. 点击“新建战斗”。
3. 输入战斗名称、地点、备注。
4. 添加角色、NPC、遭遇单位。
5. 输入或投掷先攻。
6. 系统按先攻排序。
7. 系统设置第 1 轮、第 1 个行动者。
8. 系统写入 CampaignLog：战斗开始。
9. 成功：显示战斗面板。
10. 失败：无参战者不能开始。

## 12. 修改 HP 和状态

1. 在战斗页选择参战者。
2. 点击“修改 HP”。
3. 输入伤害或治疗数值。
4. 系统预览 HP 变化。
5. Richard 确认。
6. 系统更新 HP。
7. 点击“添加状态”。
8. 输入状态名称、来源、备注、持续时间。
9. 系统保存状态。
10. 系统写入 CampaignLog。

## 13. 结束一次战斗并写入日志

1. 点击“结束战斗”。
2. 系统弹出战斗摘要预览：参战者、轮数、HP 变化、状态、死亡/逃跑/胜利结果。
3. Richard 修改摘要。
4. 点击确认结束。
5. 系统将 Combat 状态设为 ended。
6. 系统写入 CampaignLog：战斗结束。
7. 若涉及 NPC 生死或任务变化，系统生成待确认状态变更候选，不直接修改正式任务状态。

## 14. AI 生成 NPC 草稿

1. 进入 AI 草稿区或 NPC 列表页。
2. 点击“AI 生成 NPC 草稿”。
3. 输入需求：身份、地点、阵营、用途、风格。
4. 系统读取当前战役摘要、相关地点、已有 NPC 名称，避免重复。
5. AI 生成 NPC 草稿。
6. 草稿状态为 pending。
7. Richard 选择采纳 / 修改 / 拒绝。
8. 采纳后写入 NPC 模块，并写入 CampaignLog。
9. 拒绝后草稿保留为 rejected，不影响正式数据。

## 15. AI 生成地点草稿

1. 点击“AI 生成地点草稿”。
2. 输入地点类型、氛围、危险等级、相关 NPC。
3. AI 生成地点描述、可交互元素、潜在线索。
4. 草稿进入 AI 草稿区。
5. Richard 采纳/修改/拒绝。
6. 采纳后写入 Location。

## 16. AI 生成任务钩子草稿

1. 点击“AI 生成任务钩子”。
2. 输入任务类型、发布 NPC、地点、玩家等级。
3. AI 生成任务目标、冲突、线索、奖励建议、失败后果。
4. 草稿进入 AI 草稿区。
5. Richard 采纳后写入 Quest。

## 17. AI 总结 Session 日志

1. 进入战役日志页。
2. 选择一个 Session。
3. 点击“AI 总结 Session”。
4. 系统读取该 Session 的 CampaignLog。
5. AI 输出摘要草稿：
   - 本次剧情摘要
   - 关键事件
   - 重要骰子结果
   - 战斗结果
   - NPC 状态候选
   - 任务状态候选
   - 地点变化候选
   - 下次开团提醒
6. 草稿进入 AI 草稿区。
7. Richard 修改并确认。
8. 确认后写入 CampaignLog，类型 ai_summary。

## 18. AI 提取状态变更候选

1. AI 总结完成后，点击“提取状态变更候选”。
2. 系统基于日志生成候选变更列表。
3. 每条候选变更包含：
   - 目标对象
   - 变更类型
   - 原状态
   - 新状态
   - 证据日志
   - AI 置信说明
4. 所有候选状态为 pending。
5. 不自动写入正式模块。

## 19. Richard 采纳 / 修改 / 拒绝 AI 候选变更

1. 打开 AI 草稿区。
2. 查看候选变更。
3. 选择：
   - 采纳：写入正式对象。
   - 修改：编辑后写入正式对象。
   - 拒绝：标记 rejected。
   - 归档：标记 archived。
4. 系统写入 CampaignLog。
5. 正式对象 updated_at 更新。
6. 原始 AI 输出保留。

## 20. 导出完整战役 JSON

1. 打开导入/导出/备份页。
2. 选择当前战役。
3. 点击“导出战役 JSON”。
4. 系统生成包含 appVersion、schemaVersion、exportedAt、campaign 数据的 JSON。
5. 成功后显示保存路径。
6. 系统写入 CampaignLog：导出事件。
7. 失败时不修改数据。

## 21. 导出 Session 日志 Markdown

1. 打开战役日志页。
2. 选择 Session。
3. 点击“导出 Markdown”。
4. 系统生成 Markdown 文件。
5. 内容包含日志时间、类型、正文、骰子结果、DM 裁定、关联对象。
6. 成功后显示保存路径。
7. 写入系统日志。

## 22. 导入战役 JSON

1. 打开导入页。
2. 选择 JSON 文件。
3. 系统校验 JSON 格式。
4. 系统校验 appVersion、schemaVersion。
5. 系统预览对象数量。
6. Richard 确认导入。
7. 系统先创建自动备份。
8. 系统导入为新战役或合并副本，不覆盖现有数据。
9. 成功后写入 CampaignLog。
10. 失败时恢复到导入前状态。

## 23. 自动备份与恢复

1. 程序启动时检查最近备份时间。
2. 若超过阈值，自动创建备份。
3. 重大操作前创建备份：导入、恢复、批量删除。
4. 备份页显示备份记录。
5. Richard 选择备份并点击恢复。
6. 系统二次确认。
7. 系统恢复备份并重新加载数据。
8. 恢复失败时保留当前数据库。

---

# 五、字段需求

说明：

- 字段类型使用产品层类型，不限定具体数据库实现。
- “是否进入日志”指字段被创建或关键变更时是否应写入 CampaignLog。
- “是否需要确认”指用户操作层面是否需要 Richard/DM 明确保存或确认。
- 所有核心实体必须包含 `id`、`campaign_id`、`created_at`、`updated_at`、`archived_at`、`deleted_at` 或等价字段。

## 1. Campaign 战役

| 字段名 | 中文名 | 字段类型 | 必填 | 默认值 | 可编辑 | 进入日志 | 需要确认 | 备注 |
|---|---|---|---:|---|---:|---:|---:|---|
| id | 战役 ID | string/uuid | 是 | 自动生成 | 否 | 是 | 否 | 全局唯一 |
| name | 战役名称 | string | 是 | 空 | 是 | 是 | 是 | 空名称禁止保存 |
| description | 战役简介 | text | 否 | 空 | 是 | 是 | 是 | 支持 Markdown |
| ruleset_id | 规则集 ID | string | 是 | DND_5E_2014 | 是 | 是 | 是 | V0.1 不混用规则 |
| schema_version | 数据结构版本 | string | 是 | 0.1.0 | 否 | 否 | 否 | 导入导出校验 |
| current_session_id | 当前 Session | string/null | 否 | null | 是 | 是 | 是 | 指向当前跑团场次 |
| current_location_id | 当前队伍位置 | string/null | 否 | null | 是 | 是 | 是 | 关联 Location |
| world_summary | 当前世界摘要 | text | 否 | 空 | 是 | 是 | 是 | 给 AI 读取用 |
| dm_notes | DM 备注 | text | 否 | 空 | 是 | 否 | 是 | 不一定写入历史 |
| status | 战役状态 | enum | 是 | active | 是 | 是 | 是 | active/archived/deleted |
| created_at | 创建时间 | datetime | 是 | now | 否 | 否 | 否 | 系统生成 |
| updated_at | 更新时间 | datetime | 是 | now | 否 | 否 | 否 | 自动更新 |
| archived_at | 归档时间 | datetime/null | 否 | null | 否 | 是 | 是 | 软归档 |
| deleted_at | 删除时间 | datetime/null | 否 | null | 否 | 是 | 是 | 软删除 |

## 2. Character 角色

| 字段名 | 中文名 | 字段类型 | 必填 | 默认值 | 可编辑 | 进入日志 | 需要确认 | 备注 |
|---|---|---|---:|---|---:|---:|---:|---|
| id | 角色 ID | string/uuid | 是 | 自动生成 | 否 | 是 | 否 | 全局唯一 |
| campaign_id | 所属战役 | string | 是 | 当前战役 | 否 | 否 | 否 | 外键 |
| name | 角色名 | string | 是 | 空 | 是 | 是 | 是 | 空名称禁止 |
| player_name | 玩家名 | string | 否 | 空 | 是 | 是 | 是 | Richard 自用可空 |
| race_or_species | 种族/物种 | string | 否 | 空 | 是 | 是 | 是 | 不做构筑器 |
| class_name | 职业 | string | 否 | 空 | 是 | 是 | 是 | 可文本 |
| level | 等级 | integer | 是 | 1 | 是 | 是 | 是 | 1-20 |
| background | 背景 | string | 否 | 空 | 是 | 是 | 是 | 文本 |
| alignment | 阵营 | string | 否 | 空 | 是 | 否 | 是 | 可空 |
| notes | 备注 | text | 否 | 空 | 是 | 否 | 是 | 支持 Markdown |
| source | 来源 | enum | 是 | manual | 否 | 是 | 否 | manual/imported |
| status | 角色状态 | enum | 是 | active | 是 | 是 | 是 | active/archived/deleted |
| created_at | 创建时间 | datetime | 是 | now | 否 | 否 | 否 | 系统生成 |
| updated_at | 更新时间 | datetime | 是 | now | 否 | 否 | 否 | 自动更新 |

## 3. CharacterStats 角色状态

| 字段名 | 中文名 | 字段类型 | 必填 | 默认值 | 可编辑 | 进入日志 | 需要确认 | 备注 |
|---|---|---|---:|---|---:|---:|---:|---|
| id | 状态 ID | string/uuid | 是 | 自动生成 | 否 | 否 | 否 | 可与角色一对一 |
| character_id | 角色 ID | string | 是 | 无 | 否 | 否 | 否 | 外键 |
| str_score | 力量 | integer | 是 | 10 | 是 | 是 | 是 | 1-30 |
| dex_score | 敏捷 | integer | 是 | 10 | 是 | 是 | 是 | 1-30 |
| con_score | 体质 | integer | 是 | 10 | 是 | 是 | 是 | 1-30 |
| int_score | 智力 | integer | 是 | 10 | 是 | 是 | 是 | 1-30 |
| wis_score | 感知 | integer | 是 | 10 | 是 | 是 | 是 | 1-30 |
| cha_score | 魅力 | integer | 是 | 10 | 是 | 是 | 是 | 1-30 |
| str_mod | 力量调整值 | integer | 是 | 自动计算 | 否 | 否 | 否 | floor((score-10)/2) |
| dex_mod | 敏捷调整值 | integer | 是 | 自动计算 | 否 | 否 | 否 | 同上 |
| con_mod | 体质调整值 | integer | 是 | 自动计算 | 否 | 否 | 否 | 同上 |
| int_mod | 智力调整值 | integer | 是 | 自动计算 | 否 | 否 | 否 | 同上 |
| wis_mod | 感知调整值 | integer | 是 | 自动计算 | 否 | 否 | 否 | 同上 |
| cha_mod | 魅力调整值 | integer | 是 | 自动计算 | 否 | 否 | 否 | 同上 |
| proficiency_bonus | 熟练加值 | integer | 是 | 自动计算 | 可手动覆盖 | 是 | 是 | 依据等级 |
| max_hp | 最大 HP | integer | 是 | 1 | 是 | 是 | 是 | >0 |
| current_hp | 当前 HP | integer | 是 | max_hp | 是 | 是 | 是 | 可为 0 |
| temporary_hp | 临时 HP | integer | 是 | 0 | 是 | 是 | 是 | 单独字段 |
| armor_class | AC | integer | 是 | 10 | 是 | 是 | 是 | V0.1 手填 |
| initiative_bonus | 先攻修正 | integer | 是 | dex_mod | 是 | 是 | 是 | 可手动修正 |
| speed | 速度 | integer | 否 | 30 | 是 | 否 | 是 | 英尺 |
| death_save_successes | 死亡豁免成功数 | integer | 是 | 0 | 是 | 是 | 是 | 0-3 |
| death_save_failures | 死亡豁免失败数 | integer | 是 | 0 | 是 | 是 | 是 | 0-3 |
| conditions_json | 当前状态 | json | 否 | [] | 是 | 是 | 是 | V0.1 手动记录 |
| inventory_text | 装备文本 | text | 否 | 空 | 是 | 否 | 是 | 不做完整装备规则 |
| spells_text | 法术文本 | text | 否 | 空 | 是 | 否 | 是 | 不做完整法术引擎 |

## 4. Skill / Saving Throw 熟练项

| 字段名 | 中文名 | 字段类型 | 必填 | 默认值 | 可编辑 | 进入日志 | 需要确认 | 备注 |
|---|---|---|---:|---|---:|---:|---:|---|
| id | 熟练项 ID | string/uuid | 是 | 自动生成 | 否 | 否 | 否 | 通用结构 |
| character_id | 角色 ID | string | 是 | 无 | 否 | 否 | 否 | 外键 |
| entry_type | 条目类型 | enum | 是 | skill | 否 | 否 | 否 | skill/save |
| name | 名称 | string | 是 | 无 | 否 | 是 | 是 | 如 perception / dex_save |
| linked_ability | 关联属性 | enum | 是 | 无 | 是 | 是 | 是 | STR/DEX/CON/INT/WIS/CHA |
| proficiency_state | 熟练状态 | enum | 是 | none | 是 | 是 | 是 | none/proficient/expertise/half/custom |
| custom_bonus | 自定义加值 | integer | 是 | 0 | 是 | 是 | 是 | 长期修正 |
| temporary_bonus | 临时加值 | integer | 是 | 0 | 是 | 否 | 是 | 单次可覆盖 |
| final_modifier | 最终修正 | integer | 是 | 自动计算 | 否 | 否 | 否 | 投骰时记录快照 |
| notes | 备注 | text | 否 | 空 | 是 | 否 | 是 | 可说明来源 |

## 5. NPC

| 字段名 | 中文名 | 字段类型 | 必填 | 默认值 | 可编辑 | 进入日志 | 需要确认 | 备注 |
|---|---|---|---:|---|---:|---:|---:|---|
| id | NPC ID | string/uuid | 是 | 自动生成 | 否 | 是 | 否 | 唯一 ID |
| campaign_id | 所属战役 | string | 是 | 当前战役 | 否 | 否 | 否 | 外键 |
| name | 名称 | string | 是 | 空 | 是 | 是 | 是 | 同名允许但提示 |
| npc_type | NPC 类型 | string | 否 | 空 | 是 | 是 | 是 | 任务发布者/商人/敌人/平民等 |
| identity | 身份 | string | 否 | 空 | 是 | 是 | 是 | 职业/角色定位 |
| faction | 阵营/组织 | string | 否 | 空 | 是 | 是 | 是 | 非 DND 阵营也可 |
| attitude | 态度 | enum/string | 否 | neutral | 是 | 是 | 是 | friendly/neutral/hostile/custom |
| location_id | 所在地点 | string/null | 否 | null | 是 | 是 | 是 | 外键 |
| alive_status | 生死状态 | enum | 是 | alive | 是 | 是 | 是 | alive/dead/missing/unknown |
| personality | 性格 | text | 否 | 空 | 是 | 否 | 是 | AI 草稿常用 |
| goal | 目标 | text | 否 | 空 | 是 | 是 | 是 | 影响任务 |
| relationships_text | 关系 | text | 否 | 空 | 是 | 是 | 是 | 轻量记录 |
| player_known_info | 玩家已知信息 | text | 否 | 空 | 是 | 是 | 是 | 与 DM 秘密分离 |
| dm_secret | DM 秘密 | text | 否 | 空 | 是 | 否 | 是 | 不默认导出给玩家 |
| source | 来源 | enum | 是 | manual | 否 | 是 | 否 | manual/ai_confirmed/imported |
| source_draft_id | 来源草稿 | string/null | 否 | null | 否 | 否 | 否 | 可追溯 |
| notes | 备注 | text | 否 | 空 | 是 | 否 | 是 | 支持 Markdown |
| status | 数据状态 | enum | 是 | active | 是 | 是 | 是 | active/archived/deleted |

## 6. Location 地点

| 字段名 | 中文名 | 字段类型 | 必填 | 默认值 | 可编辑 | 进入日志 | 需要确认 | 备注 |
|---|---|---|---:|---|---:|---:|---:|---|
| id | 地点 ID | string/uuid | 是 | 自动生成 | 否 | 是 | 否 | 唯一 ID |
| campaign_id | 所属战役 | string | 是 | 当前战役 | 否 | 否 | 否 | 外键 |
| name | 地点名称 | string | 是 | 空 | 是 | 是 | 是 | 空名称禁止 |
| location_type | 地点类型 | string | 否 | generic | 是 | 是 | 是 | city/building/room/cave/crypt/battlefield |
| parent_location_id | 父级地点 | string/null | 否 | null | 是 | 是 | 是 | 禁止循环引用 |
| description | 描述 | text | 否 | 空 | 是 | 否 | 是 | 可 AI 生成 |
| current_status | 当前状态 | text | 否 | 空 | 是 | 是 | 是 | 世界状态 |
| danger_level | 危险等级 | enum/string | 否 | unknown | 是 | 是 | 是 | safe/low/medium/high/unknown |
| is_known_to_players | 玩家是否知道 | boolean | 是 | true | 是 | 是 | 是 | 用于信息隔离 |
| important_npc_ids | 重要 NPC | json array | 否 | [] | 是 | 是 | 是 | 关联 NPC |
| dm_secret | DM 秘密 | text | 否 | 空 | 是 | 否 | 是 | 不自动进玩家摘要 |
| source | 来源 | enum | 是 | manual | 否 | 是 | 否 | manual/ai_confirmed/imported |
| source_draft_id | 来源草稿 | string/null | 否 | null | 否 | 否 | 否 | 可追溯 |
| notes | 备注 | text | 否 | 空 | 是 | 否 | 是 | 轻量记录 |
| status | 数据状态 | enum | 是 | active | 是 | 是 | 是 | active/archived/deleted |

## 7. Quest 任务

| 字段名 | 中文名 | 字段类型 | 必填 | 默认值 | 可编辑 | 进入日志 | 需要确认 | 备注 |
|---|---|---|---:|---|---:|---:|---:|---|
| id | 任务 ID | string/uuid | 是 | 自动生成 | 否 | 是 | 否 | 唯一 ID |
| campaign_id | 所属战役 | string | 是 | 当前战役 | 否 | 否 | 否 | 外键 |
| title | 任务名称 | string | 是 | 空 | 是 | 是 | 是 | 空名称禁止 |
| quest_type | 任务类型 | enum/string | 否 | side | 是 | 是 | 是 | main/side/mini/random |
| status | 任务状态 | enum | 是 | not_started | 是 | 是 | 是 | not_started/active/completed/failed/on_hold |
| objective | 目标 | text | 否 | 空 | 是 | 是 | 是 | 任务核心 |
| clues_text | 线索 | text | 否 | 空 | 是 | 是 | 是 | 支持多线索 |
| giver_npc_id | 发布 NPC | string/null | 否 | null | 是 | 是 | 是 | 可空 |
| related_npc_ids | 相关 NPC | json array | 否 | [] | 是 | 是 | 是 | 多 NPC |
| related_location_ids | 相关地点 | json array | 否 | [] | 是 | 是 | 是 | 多地点 |
| reward_text | 奖励 | text | 否 | 空 | 是 | 是 | 是 | GP/物品/声望/经验 |
| consequence_text | 后果 | text | 否 | 空 | 是 | 是 | 是 | 成功/失败后果 |
| dm_notes | DM 备注 | text | 否 | 空 | 是 | 否 | 是 | 不默认暴露 |
| source | 来源 | enum | 是 | manual | 否 | 是 | 否 | manual/ai_confirmed/imported |
| source_draft_id | 来源草稿 | string/null | 否 | null | 否 | 否 | 否 | 可追溯 |
| status_flag | 数据状态 | enum | 是 | active | 是 | 是 | 是 | active/archived/deleted |

## 8. DiceRoll

| 字段名 | 中文名 | 字段类型 | 必填 | 默认值 | 可编辑 | 进入日志 | 需要确认 | 备注 |
|---|---|---|---:|---|---:|---:|---:|---|
| id | 投骰 ID | string/uuid | 是 | 自动生成 | 否 | 是 | 否 | 唯一 ID |
| campaign_id | 所属战役 | string | 是 | 当前战役 | 否 | 否 | 否 | 外键 |
| session_id | Session ID | string/null | 否 | 当前 Session | 否 | 否 | 否 | 可空 |
| encounter_id | 战斗 ID | string/null | 否 | null | 否 | 否 | 否 | 战斗中投骰 |
| actor_type | 行动者类型 | enum | 否 | custom | 是 | 是 | 是 | character/npc/creature/custom |
| actor_id | 行动者 ID | string/null | 否 | null | 是 | 是 | 是 | 可空 |
| target_type | 目标类型 | enum/null | 否 | null | 是 | 是 | 是 | 可空 |
| target_id | 目标 ID | string/null | 否 | null | 是 | 是 | 是 | 可空 |
| roll_type | 投骰类型 | enum | 是 | custom | 是 | 是 | 是 | ability_check/skill_check/saving_throw/attack/damage/custom |
| dice_expression | 骰子表达式 | string | 是 | 空 | 否 | 是 | 否 | 原始输入 |
| advantage_state | 优劣势 | enum | 是 | normal | 否 | 是 | 否 | normal/advantage/disadvantage |
| raw_rolls_json | 原始骰面 | json | 是 | [] | 否 | 是 | 否 | 不可编辑 |
| modifier | 总加值 | integer | 是 | 0 | 否 | 是 | 否 | 快照 |
| modifier_breakdown_json | 加值来源 | json | 否 | {} | 否 | 是 | 否 | 属性/熟练/临时 |
| total | 最终总值 | integer | 是 | 0 | 否 | 是 | 否 | 自动计算 |
| dc | DC | integer/null | 否 | null | 是 | 是 | 是 | 可空 |
| dm_result | DM 裁定 | enum/null | 否 | null | 是 | 是 | 是 | success/failure/partial/hit/miss/critical/invalid |
| dm_override_total | DM 覆盖总值 | integer/null | 否 | null | 是 | 是 | 是 | 需要理由 |
| dm_note | DM 备注 | text | 否 | 空 | 是 | 是 | 是 | 裁定说明 |
| reason | 用途 | text | 否 | 空 | 是 | 是 | 是 | 如“察觉检定” |
| created_at | 投骰时间 | datetime | 是 | now | 否 | 是 | 否 | 系统生成 |

## 9. CampaignLog

| 字段名 | 中文名 | 字段类型 | 必填 | 默认值 | 可编辑 | 进入日志 | 需要确认 | 备注 |
|---|---|---|---:|---|---:|---:|---:|---|
| id | 日志 ID | string/uuid | 是 | 自动生成 | 否 | 否 | 否 | 唯一 ID |
| campaign_id | 所属战役 | string | 是 | 当前战役 | 否 | 否 | 否 | 外键 |
| session_id | Session ID | string/null | 否 | 当前 Session | 是 | 否 | 是 | 可空 |
| log_type | 日志类型 | enum | 是 | note | 是 | 否 | 是 | story/combat/check/save/attack/damage/npc/quest/item/system/ai/note |
| title | 日志标题 | string | 否 | 空 | 是 | 否 | 是 | 可空 |
| content | 正文 | text | 是 | 空 | 是 | 否 | 是 | 正文为空禁止 |
| related_character_ids | 关联角色 | json array | 否 | [] | 是 | 否 | 是 | 可多选 |
| related_npc_ids | 关联 NPC | json array | 否 | [] | 是 | 否 | 是 | 可多选 |
| related_location_ids | 关联地点 | json array | 否 | [] | 是 | 否 | 是 | 可多选 |
| related_quest_ids | 关联任务 | json array | 否 | [] | 是 | 否 | 是 | 可多选 |
| dice_roll_id | 关联投骰 | string/null | 否 | null | 否 | 否 | 否 | 自动记录 |
| encounter_id | 关联战斗 | string/null | 否 | null | 否 | 否 | 否 | 可空 |
| source_type | 来源类型 | enum | 是 | manual | 否 | 否 | 否 | manual/system/ai_confirmed/import |
| is_confirmed | 是否确认 | boolean | 是 | true | 是 | 否 | 是 | AI 内容需要确认 |
| tags_json | 标签 | json array | 否 | [] | 是 | 否 | 是 | 搜索 |
| created_at | 创建时间 | datetime | 是 | now | 否 | 否 | 否 | 系统生成 |
| updated_at | 更新时间 | datetime | 是 | now | 否 | 否 | 否 | 自动更新 |
| deleted_at | 删除时间 | datetime/null | 否 | null | 否 | 否 | 是 | 软删除 |

## 10. Encounter / Combat

| 字段名 | 中文名 | 字段类型 | 必填 | 默认值 | 可编辑 | 进入日志 | 需要确认 | 备注 |
|---|---|---|---:|---|---:|---:|---:|---|
| id | 战斗 ID | string/uuid | 是 | 自动生成 | 否 | 是 | 否 | 唯一 ID |
| campaign_id | 所属战役 | string | 是 | 当前战役 | 否 | 否 | 否 | 外键 |
| session_id | Session ID | string/null | 否 | 当前 Session | 否 | 否 | 否 | 可空 |
| name | 战斗名称 | string | 是 | 未命名战斗 | 是 | 是 | 是 | 可编辑 |
| location_id | 战斗地点 | string/null | 否 | null | 是 | 是 | 是 | 可空 |
| status | 战斗状态 | enum | 是 | preparing | 是 | 是 | 是 | preparing/active/ended/archived |
| round_number | 当前轮数 | integer | 是 | 1 | 是 | 是 | 是 | >=1 |
| current_turn_index | 当前回合序号 | integer | 是 | 0 | 是 | 是 | 是 | 指向排序后参战者 |
| participants_json | 参战者快照 | json | 否 | [] | 否 | 是 | 是 | 可拆表实现 |
| summary | 战斗摘要 | text | 否 | 空 | 是 | 是 | 是 | 结束后生成 |
| dm_notes | DM 备注 | text | 否 | 空 | 是 | 否 | 是 | 可空 |
| started_at | 开始时间 | datetime/null | 否 | null | 否 | 是 | 是 | 开始战斗写入 |
| ended_at | 结束时间 | datetime/null | 否 | null | 否 | 是 | 是 | 结束战斗写入 |

## 11. Encounter Creature / 遭遇单位简表

| 字段名 | 中文名 | 字段类型 | 必填 | 默认值 | 可编辑 | 进入日志 | 需要确认 | 备注 |
|---|---|---|---:|---|---:|---:|---:|---|
| id | 遭遇单位 ID | string/uuid | 是 | 自动生成 | 否 | 是 | 否 | 不是完整怪物库 |
| campaign_id | 所属战役 | string | 是 | 当前战役 | 否 | 否 | 否 | 自建数据 |
| name | 名称 | string | 是 | 空 | 是 | 是 | 是 | 如“盗贼”“狼”等 |
| armor_class | AC | integer | 是 | 10 | 是 | 是 | 是 | 手动录入 |
| max_hp | 最大 HP | integer | 是 | 1 | 是 | 是 | 是 | >0 |
| current_hp | 当前 HP | integer | 是 | max_hp | 是 | 是 | 是 | 战斗内可变 |
| temporary_hp | 临时 HP | integer | 是 | 0 | 是 | 是 | 是 | 战斗内可变 |
| attack_bonus | 攻击加值 | integer | 否 | 0 | 是 | 是 | 是 | 简表字段 |
| damage_expression | 伤害表达式 | string | 否 | 空 | 是 | 是 | 是 | 如 1d6+2 |
| damage_type | 伤害类型 | string | 否 | 空 | 是 | 否 | 是 | 可空 |
| conditions_json | 状态 | json | 否 | [] | 是 | 是 | 是 | 手动记录 |
| source | 来源 | string | 否 | manual | 是 | 是 | 是 | manual/imported/user_note |
| notes | 备注 | text | 否 | 空 | 是 | 否 | 是 | 不内置完整图鉴 |
| status | 数据状态 | enum | 是 | active | 是 | 是 | 是 | active/archived/deleted |

## 12. RuleEntry

| 字段名 | 中文名 | 字段类型 | 必填 | 默认值 | 可编辑 | 进入日志 | 需要确认 | 备注 |
|---|---|---|---:|---|---:|---:|---:|---|
| id | 规则 ID | string/uuid | 是 | 自动生成 | 否 | 是 | 否 | 唯一 ID |
| campaign_id | 所属战役 | string/null | 否 | null | 否 | 否 | 否 | null 表示全局 |
| title | 标题 | string | 是 | 空 | 是 | 是 | 是 | 空名称禁止 |
| category | 分类 | enum/string | 是 | general | 是 | 是 | 是 | combat/check/status/rest/spell/equipment |
| content_summary | 规则摘要 | text | 是 | 空 | 是 | 是 | 是 | 不要求全文 |
| source_type | 来源类型 | enum | 是 | note | 是 | 是 | 是 | SRD/official/homebrew/temporary_ruling/ai_explanation/note |
| source_reference | 来源备注 | string | 否 | 空 | 是 | 是 | 是 | 书名/页码/链接/自定义 |
| ruleset_id | 规则集 | string | 是 | DND_5E_2014 | 是 | 是 | 是 | 避免混用 |
| is_homebrew | 是否房规 | boolean | 是 | false | 是 | 是 | 是 | 房规标记 |
| requires_dm_judgment | 需要 DM 裁定 | boolean | 是 | false | 是 | 是 | 是 | 查询时提示 |
| tags_json | 标签 | json array | 否 | [] | 是 | 否 | 是 | 搜索 |
| is_favorite | 收藏 | boolean | 是 | false | 是 | 否 | 否 | 快捷入口 |
| verified_status | 核验状态 | enum | 是 | unverified | 是 | 是 | 是 | verified/unverified/needs_review |
| notes | 备注 | text | 否 | 空 | 是 | 否 | 是 | 可空 |
| status | 数据状态 | enum | 是 | active | 是 | 是 | 是 | active/archived/deleted |

## 13. AIDraft

| 字段名 | 中文名 | 字段类型 | 必填 | 默认值 | 可编辑 | 进入日志 | 需要确认 | 备注 |
|---|---|---|---:|---|---:|---:|---:|---|
| id | 草稿 ID | string/uuid | 是 | 自动生成 | 否 | 是 | 否 | 唯一 ID |
| campaign_id | 所属战役 | string | 是 | 当前战役 | 否 | 否 | 否 | 外键 |
| session_id | Session ID | string/null | 否 | 当前 Session | 否 | 否 | 否 | 可空 |
| draft_type | 草稿类型 | enum | 是 | npc | 否 | 是 | 否 | npc/location/quest_hook/session_summary/state_change_candidate/rule_explanation |
| status | 草稿状态 | enum | 是 | draft | 是 | 是 | 是 | draft/pending/confirmed/rejected/archived |
| prompt | 用户输入 | text | 否 | 空 | 否 | 否 | 否 | 保留上下文 |
| context_snapshot_json | 上下文快照 | json | 否 | {} | 否 | 否 | 否 | 防止日后难追溯 |
| generated_content | AI 原始输出 | text/json | 是 | 空 | 否 | 否 | 否 | 不直接改 |
| edited_content | Richard 修改后内容 | text/json | 否 | 空 | 是 | 是 | 是 | 采纳时使用 |
| target_module | 目标模块 | enum/null | 否 | null | 是 | 是 | 是 | npc/location/quest/log/rule/state |
| target_object_id | 目标对象 ID | string/null | 否 | null | 是 | 是 | 是 | 状态变更目标 |
| related_log_ids | 关联日志 | json array | 否 | [] | 是 | 否 | 是 | 总结依据 |
| confirmed_by | 确认人 | string/null | 否 | null | 否 | 是 | 是 | Richard |
| confirmed_at | 确认时间 | datetime/null | 否 | null | 否 | 是 | 是 | 采纳时写入 |
| rejected_reason | 拒绝原因 | text | 否 | 空 | 是 | 是 | 是 | 可空 |
| created_at | 创建时间 | datetime | 是 | now | 否 | 否 | 否 | 系统生成 |
| updated_at | 更新时间 | datetime | 是 | now | 否 | 否 | 否 | 自动更新 |

## 14. Backup / Export

| 字段名 | 中文名 | 字段类型 | 必填 | 默认值 | 可编辑 | 进入日志 | 需要确认 | 备注 |
|---|---|---|---:|---|---:|---:|---:|---|
| id | 记录 ID | string/uuid | 是 | 自动生成 | 否 | 是 | 否 | 唯一 ID |
| campaign_id | 战役 ID | string/null | 否 | null | 否 | 否 | 否 | 完整数据库导出可空 |
| record_type | 记录类型 | enum | 是 | backup | 否 | 是 | 否 | backup/export/import/restore |
| file_path | 文件路径 | string | 是 | 空 | 否 | 是 | 否 | 本地路径 |
| file_format | 文件格式 | enum | 是 | json | 否 | 是 | 否 | json/markdown/sqlite |
| app_version | 应用版本 | string | 是 | 0.1.0 | 否 | 是 | 否 | 导入校验 |
| schema_version | 数据版本 | string | 是 | 0.1.0 | 否 | 是 | 否 | 导入校验 |
| exported_at | 导出时间 | datetime/null | 否 | null | 否 | 是 | 否 | export 用 |
| imported_at | 导入时间 | datetime/null | 否 | null | 否 | 是 | 是 | import 用 |
| object_counts_json | 对象数量 | json | 否 | {} | 否 | 是 | 否 | 预览和审计 |
| checksum | 校验值 | string/null | 否 | null | 否 | 否 | 否 | 防损坏 |
| status | 操作状态 | enum | 是 | success | 否 | 是 | 否 | success/failed/pending |
| error_message | 错误信息 | text | 否 | 空 | 否 | 是 | 否 | 失败记录 |
| notes | 备注 | text | 否 | 空 | 是 | 否 | 否 | 手动备份说明 |

---

# 六、按钮与操作设计

## 1. 通用按钮

| 按钮 | 适用模块 | 操作结果 | 是否写日志 | 是否需要确认 |
|---|---|---|---:|---:|
| 新建 | Campaign/Character/NPC/Location/Quest/Rule/Combat | 打开创建表单 | 否 | 否 |
| 编辑 | 所有详情页 | 进入编辑态 | 否 | 否 |
| 保存 | 所有表单 | 保存字段 | 关键字段写入 | 是 |
| 取消 | 所有表单 | 放弃未保存修改 | 否 | 否 |
| 软删除 | 核心对象 | 设置 deleted_at | 是 | 是 |
| 归档 | Campaign/Character/NPC/Location/Quest/Rule/AIDraft | 设置 archived_at 或 status=archived | 是 | 是 |
| 恢复 | 被归档/软删除对象 | 恢复 active | 是 | 是 |
| 搜索 | 列表页/规则页/日志页 | 返回筛选结果 | 否 | 否 |

## 2. 骰子操作按钮

| 按钮 | 模块 | 操作结果 | 是否写日志 | 是否需要确认 |
|---|---|---|---:|---:|
| 投骰 | DiceRoll | 解析表达式并生成结果 | 是 | 否 |
| 优势投骰 | DiceRoll | 2d20 取高 | 是 | 否 |
| 劣势投骰 | DiceRoll | 2d20 取低 | 是 | 否 |
| 技能检定 | Character/DiceRoll | 根据技能计算并投骰 | 是 | 否 |
| 豁免检定 | Character/DiceRoll | 根据豁免计算并投骰 | 是 | 否 |
| 攻击骰 | Combat/DiceRoll | 投 d20+攻击加值 | 是 | 否 |
| 伤害骰 | Combat/DiceRoll | 投伤害表达式 | 是 | 否 |
| 记录到日志 | DiceRoll | 将结果写入 CampaignLog | 是 | 否 |
| DM 覆盖结果 | DiceRoll | 写入 dm_override_total | 是 | 是 |
| DM 裁定成功/失败/部分成功 | DiceRoll | 写入 dm_result | 是 | 是 |
| DM 裁定命中/未命中 | Combat | 写入攻击结果 | 是 | 是 |

## 3. 战斗操作按钮

| 按钮 | 操作结果 | 是否写日志 | 是否需要确认 |
|---|---|---:|---:|
| 新建战斗 | 创建 Encounter | 是 | 是 |
| 添加参战者 | 添加角色/NPC/遭遇单位到战斗 | 是 | 否 |
| 投先攻 | 为参战者投先攻 | 是 | 否 |
| 手动调整先攻 | 修改排序 | 是 | 是 |
| 下一回合 | current_turn_index + 1 | 是 | 否 |
| 下一轮 | round_number + 1 | 是 | 否 |
| 修改 HP | 更新 current_hp / temporary_hp | 是 | 是 |
| 添加状态 | 添加 condition | 是 | 是 |
| 移除状态 | 移除 condition | 是 | 是 |
| 记录战斗日志 | 写入 combat log | 是 | 否 |
| 结束战斗 | status=ended，生成摘要 | 是 | 是 |

## 4. AI 操作按钮

| 按钮 | 操作结果 | 是否写日志 | 是否需要确认 |
|---|---|---:|---:|
| AI 生成 | 生成 NPC/地点/任务草稿 | 系统日志可选 | 否 |
| AI 总结 | 生成 Session 总结草稿 | 系统日志可选 | 否 |
| AI 提取状态变更 | 生成候选变更 | 系统日志可选 | 否 |
| 采纳 AI 草稿 | 写入正式模块 | 是 | 是 |
| 修改 AI 草稿 | 保存 edited_content | 是 | 是 |
| 拒绝 AI 草稿 | status=rejected | 是 | 是 |
| 归档 AI 草稿 | status=archived | 是 | 是 |

## 5. 导入导出备份按钮

| 按钮 | 操作结果 | 是否写日志 | 是否需要确认 |
|---|---|---:|---:|
| 导出完整战役 JSON | 生成单战役 JSON | 是 | 否 |
| 导出完整数据库 JSON | 生成全量 JSON | 是 | 否 |
| 导出 Session Markdown | 生成日志 Markdown | 是 | 否 |
| 校验导入文件 | 解析并预览 | 否 | 否 |
| 导入战役 JSON | 导入为新战役/副本 | 是 | 是 |
| 创建手动备份 | 保存备份文件 | 是 | 否 |
| 自动备份 | 后台创建备份 | 是 | 否 |
| 从备份恢复 | 恢复数据库 | 是 | 是 |

---

# 七、日志规则

## 1. 必须自动写入 CampaignLog 的操作

| 操作 | 日志类型 | 日志内容要求 |
|---|---|---|
| 创建角色 | system/character | 角色名、等级、职业、创建时间 |
| 修改角色关键状态 | character | 修改字段、旧值、新值 |
| 修改 HP | combat/character | 对象、旧 HP、新 HP、原因 |
| 添加/移除状态 | combat/character | 状态名称、来源、持续时间、备注 |
| 创建 NPC | npc | NPC 名称、身份、来源 |
| NPC 状态变化 | npc | 旧状态、新状态、原因 |
| 创建地点 | location/system | 地点名称、类型、父级地点 |
| 地点状态变化 | location | 旧状态、新状态 |
| 创建任务 | quest | 任务名称、初始状态 |
| 任务状态变化 | quest | 旧状态、新状态、原因 |
| 投骰结果 | check/save/attack/damage/custom | 表达式、原始骰面、加值、总值、用途 |
| DM 手动裁定 | ruling | 裁定类型、说明、关联骰子/日志 |
| 战斗开始 | combat | 战斗名称、地点、参战者 |
| 添加参战者 | combat | 参战者名称、阵营、先攻 |
| 攻击骰 | attack | 攻击者、目标、攻击结果、DM 裁定 |
| 伤害骰 | damage | 攻击者、目标、伤害表达式、伤害结果 |
| 战斗结束 | combat | 战斗名称、轮数、结果摘要 |
| AI 草稿被采纳 | ai | 草稿类型、目标模块、写入对象 |
| AI 草稿被拒绝 | ai | 草稿类型、拒绝原因 |
| AI 总结被确认 | ai | Session、摘要标题 |
| 导出事件 | system | 导出类型、文件路径、时间 |
| 导入事件 | system | 导入文件、对象数量、结果 |
| 备份事件 | system | 备份类型、路径、结果 |
| 恢复事件 | system | 备份来源、结果 |

## 2. 不默认写入 CampaignLog 的操作

| 操作 | 原因 |
|---|---|
| 普通搜索 | 无需污染日志 |
| 打开页面 | 无需记录 |
| AI 草稿生成但未采纳 | 默认只进 AIDraft，不进入剧情日志 |
| 编辑草稿但未确认 | 只记录在 AIDraft |
| 修改普通备注 | 可选，不强制写日志 |

## 3. 日志不可替代当前状态

CampaignLog 是历史记录，不是当前状态。  
NPC 当前态度、任务当前状态、地点当前状态、角色当前 HP 必须保存在正式模块字段中。  
AI 从日志提取状态变更时，必须形成候选项，Richard 确认后才写入正式模块。

---

# 八、AI 草稿确认流程

## 1. AI 草稿状态

| 状态 | 含义 | 是否影响正式数据 |
|---|---|---:|
| draft | 初始草稿，尚未提交确认 | 否 |
| pending | 待 Richard 处理 | 否 |
| confirmed | 已被采纳或修改后采纳 | 是 |
| rejected | 已拒绝 | 否 |
| archived | 已归档，不再处理 | 否 |

## 2. 哪些 AI 输出进入草稿区

以下 AI 输出必须进入 AIDraft：

1. NPC 草稿。
2. 地点草稿。
3. 任务钩子草稿。
4. Session 总结草稿。
5. 状态变更候选。
6. 规则解释草稿。
7. 下次开团提醒。
8. 伏笔整理。
9. 奖励/物品整理候选。

## 3. 哪些需要 Richard 确认

所有 AI 输出只要进入正式模块，必须确认。

必须确认的操作：

1. 创建正式 NPC。
2. 创建正式 Location。
3. 创建正式 Quest。
4. 修改 NPC 状态。
5. 修改 Location 状态。
6. 修改 Quest 状态。
7. 写入 Session 总结。
8. 记录奖励。
9. 添加角色/NPC 状态。
10. 保存临时规则裁定。

## 4. 采纳后写入哪个正式模块

| AI 草稿类型 | 采纳后写入 |
|---|---|
| npc | NPC |
| location | Location |
| quest_hook | Quest |
| session_summary | CampaignLog |
| state_change_candidate:npc | NPC |
| state_change_candidate:location | Location |
| state_change_candidate:quest | Quest |
| state_change_candidate:character | CharacterStats |
| rule_explanation | RuleEntry，source_type=ai_explanation，必须标记未核验 |
| next_session_reminder | CampaignLog 或 Campaign.world_summary |

## 5. 拒绝后如何保留

拒绝后：

1. AIDraft.status = rejected。
2. 保留 generated_content。
3. 可填写 rejected_reason。
4. 不写入正式模块。
5. 写入 CampaignLog：AI 草稿被拒绝。
6. 默认不再出现在待处理列表，可在 rejected 筛选中查看。

## 6. 修改后如何记录

修改后：

1. 原始 AI 内容保留在 generated_content。
2. Richard 修改内容保留在 edited_content。
3. 采纳时以 edited_content 为准。
4. CampaignLog 记录“AI 草稿经修改后采纳”。
5. 正式对象记录 source_draft_id。

## 7. 是否写入 CampaignLog

| AI 操作 | 是否写入 CampaignLog |
|---|---:|
| AI 生成草稿 | 可选，默认不写剧情日志 |
| AI 草稿进入 pending | 可选 |
| AI 草稿被采纳 | 必须 |
| AI 草稿被修改后采纳 | 必须 |
| AI 草稿被拒绝 | 必须 |
| AI 总结被确认 | 必须 |
| AI 状态候选被应用 | 必须 |
| AI 规则解释被保存 | 必须 |

---

# 九、Defiance in Phlan 测试路径

## 重要边界

Defiance in Phlan 只用于 V0.1 产品流程测试和数据结构验证。

禁止：

1. 不复制剧本文本原文。
2. 不内置 Defiance 剧本库。
3. 不把 PDF 内容作为程序正式内容分发。
4. 不将完整怪物图鉴内置进系统。

允许：

1. 手动录入结构化摘要。
2. 使用 NPC 类型、地点类型、任务类型、检定类型、战斗流程、奖励记录进行测试。
3. 用 Mission 1、Mission 2、Mission 3 验证 V0.1 闭环。

## 1. 需要录入的 NPC 类型

| NPC 类型 | 用于测试的产品能力 |
|---|---|
| 任务发布者 | 创建 NPC、创建任务、关联任务发布者 |
| 中介/线人 | 记录隐藏身份、DM 秘密、玩家已知信息 |
| 商人/交易对象 | 社交检定、欺瞒检定、态度变化 |
| 守卫/雇佣兵 | 遭遇单位简表、攻击/伤害记录 |
| 盗贼/伏击者 | 战斗开始、状态、先攻 |
| 求助平民 | 任务触发、任务目标、奖励记录 |
| 被救援者/俘虏 | NPC 状态变化、任务完成条件 |
| 邪教相关线索人物 | 阵营/组织、伏笔、AI 总结 |
| 牧师/墓园管理者 | 地点任务、调查、地下地点 |
| 不死生物/构装敌人 | 遭遇单位简表、战斗流程 |

## 2. 需要录入的地点类型

| 地点类型 | 用于测试的产品能力 |
|---|---|
| 安全起点/旅店/茶馆 | 战役首页当前位置、任务入口 |
| 城市街道 | 临时事件日志 |
| 谷仓/交易场地 | 社交、埋伏、战斗地点 |
| 荒野/沼泽路径 | 求生检定、旅行日志 |
| 洞穴入口 | 地点父子结构 |
| 洞穴房间 | 子地点、陷阱、战斗 |
| 囚禁区域 | 任务目标、被救 NPC |
| 墓园 | 地点类型、任务入口 |
| 墓穴/地下室 | 多房间地点、陷阱、解谜 |
| 实验室/仪式房 | 线索记录、危险状态 |

## 3. 需要录入的任务类型

| 任务类型 | 用于测试的产品能力 |
|---|---|
| 交易/潜入型任务 | 社交检定、巧手检定、任务状态 |
| 救援型任务 | 任务目标、被救 NPC、奖励 |
| 调查型任务 | 线索、地点、知识检定 |
| 陷阱/解谜型任务 | 豁免、状态、DM 裁定 |
| 清理遭遇任务 | 战斗记录、HP/状态管理 |
| 阵营委托任务 | NPC 组织、声望/奖励备注 |
| 多结局任务 | 任务完成/失败/部分完成 |

## 4. 需要的检定类型

| 检定类型 | 产品测试点 |
|---|---|
| Charisma Deception | 技能检定、DC、DM 成功/失败裁定 |
| Dexterity Sleight of Hand | 技能检定、目标 NPC、任务条件 |
| Intelligence Nature | 知识检定、线索发现 |
| Wisdom Survival | 追踪检定、结果影响遭遇难度 |
| Wisdom Perception | 发现陷阱、伏兵、隐藏门 |
| Dexterity Stealth | 潜行绕过敌人 |
| Intelligence Investigation | 搜索机关/隐藏物 |
| Intelligence Arcana | 识别魔法、解除魔法机关 |
| Wisdom Medicine | 救助/判断状态 |
| Strength Athletics | 摆脱束缚或强行处理障碍 |

## 5. 需要的豁免类型

| 豁免类型 | 产品测试点 |
|---|---|
| Constitution save | 毒气、闪光、毒针等效果 |
| Dexterity save | 陷阱、网、落石、躲避 |
| Strength save/check | 解除束缚或推开障碍 |
| Wisdom save，可选 | 恐惧/精神类效果预留 |
| Death save，可选 | 角色濒死流程预留 |

## 6. 需要的战斗记录能力

| 战斗能力 | 产品测试点 |
|---|---|
| 添加多个敌方参战者 | Encounter Creature 创建与加入 |
| 添加玩家角色 | Character 加入战斗 |
| 投先攻 | 排序和当前行动者 |
| 手动调整先攻 | DM 覆盖 |
| 当前轮/当前回合 | 下一回合、下一轮 |
| 攻击骰 | 攻击者、目标、攻击加值 |
| 伤害骰 | 伤害表达式、伤害类型 |
| DM 命中确认 | 程序提示但不强制裁定 |
| HP 扣减 | 当前 HP 更新 |
| 临时 HP | 字段验证 |
| 战斗日志 | 每轮记录可复盘 |
| 结束战斗 | 摘要和奖励候选 |

## 7. 需要的状态记录

| 状态 | 产品测试点 |
|---|---|
| blinded / 目盲 | 状态添加、持续到下回合备注 |
| restrained / 束缚 | 状态添加、解除条件备注 |
| poisoned / 中毒 | 状态添加、豁免关联 |
| prone / 倒地 | 状态添加/移除 |
| unconscious / 昏迷 | HP 归零或剧情状态 |
| dead / 死亡 | NPC/角色状态变化 |
| captured / 被俘 | NPC 状态、任务目标 |
| alarmed / 警戒 | 遭遇状态备注 |
| hidden / 隐藏 | 敌人状态备注 |

## 8. 需要的奖励/物品记录

V0.1 不做完整物品库，奖励以任务字段和日志记录实现。

| 奖励类型 | 产品测试点 |
|---|---|
| 金币奖励 | Quest.reward_text，CampaignLog item |
| 药水 | reward_text 文本记录 |
| 卷轴 | reward_text 文本记录 |
| 宝石 | reward_text 文本记录 |
| 特殊盾牌/纪念物 | reward_text + item log |
| 声望/阵营奖励 | Quest.reward_text / NPC faction notes |
| downtime | Quest.reward_text 或 Session summary |
| XP | Quest.reward_text / Session summary |

## 9. 需要的日志类型

| 日志类型 | 用途 |
|---|---|
| story | 剧情推进 |
| check | 技能/属性检定 |
| save | 豁免 |
| attack | 攻击骰 |
| damage | 伤害骰 |
| combat | 战斗开始/结束/回合摘要 |
| npc | NPC 态度/状态变化 |
| location | 地点状态变化 |
| quest | 任务状态变化 |
| item | 奖励/物品 |
| ruling | DM 临时裁定 |
| ai | AI 总结/候选变更 |
| system | 导入导出/备份 |

## 10. 需要的 AI 总结能力

AI 总结必须能从测试日志中提取：

1. 本次任务目标。
2. 关键 NPC。
3. 关键地点。
4. 成功/失败/部分成功结果。
5. 使用过的重要检定。
6. 战斗参与者和结果。
7. HP/状态变化。
8. 获得奖励。
9. 未解决线索。
10. 下次开团提醒。
11. NPC 状态变更候选。
12. 任务状态变更候选。
13. 地点状态变更候选。

## Mission 1 结构化测试流程

### 测试目标

验证社交伪装任务、交易场景、伏击战斗、状态记录、奖励记录。

### 需要手动录入

#### NPC 类型

- 起点地点经营者/服务者。
- 阵营代理人。
- 交易卖家。
- 卖家护卫。
- 伏击者首领。
- 伏击者小兵。

#### 地点类型

- 安全起点地点。
- 城市外围交易地点。
- 建筑内部空间。
- 高处/阁楼区域。
- 隐藏出口。

#### 任务类型

- 阵营委托任务。
- 伪装交易任务。
- 暗中放置信物/标记物任务。
- 可战斗或非战斗解决任务。

### 需要测试的检定

- Deception：伪装身份。
- Sleight of Hand：暗中放置标记。
- Nature：识别物品真假。
- Perception：发现隐藏敌人。
- Dexterity save：躲避束缚类效果。
- Constitution save：抵抗闪光/致盲类效果。

### 需要测试的战斗能力

- 添加敌人首领和多个小兵。
- 记录高处隐藏敌人。
- 记录伏击者加入战斗。
- 投先攻。
- 攻击骰。
- 伤害骰。
- HP 修改。
- 添加 restrained / blinded 状态。
- 结束战斗后记录结果。

### 任务状态测试

- not_started → active：接到委托。
- active → completed：完成交易目标并返回。
- active → failed：未取得目标且未完成标记。
- active → completed_with_complication，可作为备注而非状态枚举。

### 奖励记录测试

- 金币奖励。
- 消耗品奖励。
- 任务条件影响奖励。
- 阵营相关奖励备注。

### AI 总结测试

AI 应生成：

- 任务是否完成。
- 标记是否放置成功。
- 关键交易对象是否逃走/被追踪。
- 是否发生战斗。
- 获得奖励候选。
- 后续龙相关线索候选。

## Mission 2 结构化测试流程

### 测试目标

验证救援任务、追踪检定、洞穴地点结构、陷阱、囚犯救援、多房间战斗。

### 需要手动录入

#### NPC 类型

- 求助者。
- 家属/被救援者。
- 城市守卫/委托转交者。
- 被俘的情报 NPC。
- 敌方小型生物。
- 敌方首领。
- 动物/怪物遭遇单位。

#### 地点类型

- 城市街道。
- 农场/荒野地点。
- 沼泽路径。
- 洞穴入口。
- 陷阱房。
- 守卫房。
- Boss/囚犯房。

#### 任务类型

- 救援任务。
- 追踪任务。
- 调查敌方活动任务。
- 限时撤离任务。

### 需要测试的检定

- Survival：追踪，结果影响遭遇敌人数量。
- Perception：发现陷阱、观察敌人。
- Stealth：潜行进入洞穴。
- Dexterity check：解除陷阱。
- Thieves’ tools，可作为备注字段。
- Athletics 或 Dexterity：开锁/处理笼子，可手动备注。

### 需要测试的豁免

- Dexterity save：陷阱伤害减半。
- Strength save：被狼类攻击击倒，可用状态备注记录。
- Death save，可选，如角色倒地。

### 需要测试的战斗能力

- 多房间连续战斗。
- 敌人数量根据检定结果调整。
- 敌方单位释放动物同伴。
- 添加 Boss。
- 敌人投降/逃跑备注。
- 俘虏 NPC 状态从 captured → rescued。
- 战斗结束后生成救援结果摘要。

### 状态记录

- captured。
- rescued。
- prone。
- alarmed。
- dead/unconscious。
- hidden/stealth。

### 奖励记录

- 金币。
- 药水。
- 特殊纪念物/盾牌类奖励。
- XP。
- 阵营奖励。
- downtime。

### AI 总结测试

AI 应识别：

- 被救援 NPC 是否全部获救。
- 陷阱是否被发现/解除。
- 哪些敌人被击败。
- 是否触发警报。
- 任务是否完成。
- 发现的龙相关线索和阵营线索。
- 下次需要追踪的未解决信息。

## Mission 3 结构化测试流程

### 测试目标

验证调查任务、墓穴/地下地点、机关谜题、毒气/毒针/魔法效果、亡灵遭遇、地点状态变化。

### 需要手动录入

#### NPC 类型

- 牧师/墓园管理者。
- 上级组织成员，可只在备注中记录。
- 已故人物/墓穴主人。
- 亡灵遭遇单位。
- 可疑施法者/幕后线索人物，可作为 DM 秘密。

#### 地点类型

- 墓园。
- 地上墓室。
- 地下通道。
- 机关房。
- 实验室。
- 传送/仪式房。
- 秘密门。

#### 任务类型

- 调查尸骸任务。
- 机关解谜任务。
- 清理墓穴任务。
- 识别魔法/仪式线索任务。

### 需要测试的检定

- Perception：发现秘密门、机关、陷阱。
- Investigation：搜索暗格、分析环境。
- Arcana：识别魔法、解除符文/魔法机关。
- Constitution save：毒气/毒针/危险物质。
- Dexterity check：解除陷阱。
- Nature/Religion，可选，识别遗骸或亡灵线索。

### 需要测试的战斗能力

- 未激活敌人变为 active。
- 多个亡灵加入战斗。
- 特定机关影响战斗。
- 战斗中地点互动。
- 状态和 HP 管理。
- 战斗结束后地点状态更新。

### 状态记录

- poisoned。
- blinded。
- animated/inactive，可作为遭遇单位备注。
- trapped。
- force_field_active，可作为地点状态备注。
- secret_door_found。

### 奖励记录

- 金币。
- 宝石。
- 卷轴。
- 任务完成奖励。
- 阵营奖励。
- XP/downtime。

### AI 总结测试

AI 应识别：

- 墓穴调查完成情况。
- 发现的龙/亡灵相关线索。
- 被清理的房间。
- 解除或触发的机关。
- 获得奖励。
- 地点状态变更候选。
- 后续幕后组织线索候选。

---

# 十、异常状态与错误提示

## 1. 空名称

### 触发场景

创建 Campaign / Character / NPC / Location / Quest / RuleEntry 时名称为空。

### 提示

“名称不能为空。”

### 系统行为

禁止保存。保留用户已输入内容。

## 2. 重复名称

### 触发场景

同一战役下存在同名 NPC、地点、任务或角色。

### 提示

“当前战役中已存在同名对象。可以继续保存，但建议补充身份、地点或备注以区分。”

### 系统行为

允许保存，但显示唯一 ID 或副标题。

## 3. 非法属性值

### 触发场景

角色属性不是整数，或超出 1-30。

### 提示

“属性值必须是 1 到 30 之间的整数。”

### 系统行为

禁止保存。

## 4. 非法等级

### 触发场景

等级不是 1-20 整数。

### 提示

“等级必须是 1 到 20 之间的整数。”

### 系统行为

禁止保存。

## 5. 非法 HP / AC / 先攻

### 触发场景

HP、AC、先攻输入非数字或超出合理范围。

### 提示

“数值格式不正确，请输入整数。”

### 系统行为

禁止保存。HP 归零应通过 HP 字段和状态记录，不自动删除对象。

## 6. 非法骰子表达式

### 触发场景

输入 `abc`、`1dd20`、`9999d9999`、`1d0` 等。

### 提示

“骰子表达式无效。示例：1d20+5、2d6+3。”

### 系统行为

不投骰，不写日志。

## 7. 导入错误 JSON

### 触发场景

JSON 格式损坏或不是 V0.1 导出格式。

### 提示

“导入失败：文件不是有效的 V0.1 存档 JSON。现有数据未被修改。”

### 系统行为

中止导入。不覆盖旧数据。写入系统错误记录。

## 8. 版本不兼容

### 触发场景

schemaVersion 高于当前程序支持版本，或缺失版本号。

### 提示

“导入失败：存档版本不兼容。请使用兼容版本或先升级程序。”

### 系统行为

中止导入。不覆盖旧数据。

## 9. AI 返回空内容

### 触发场景

AI 调用成功但返回空字符串或空 JSON。

### 提示

“AI 未返回有效内容，请重试或修改输入。”

### 系统行为

不创建正式对象。可创建 failed AIDraft 记录。

## 10. AI 返回超长内容

### 触发场景

AI 输出超过 V0.1 字段长度或 UI 可处理范围。

### 提示

“AI 返回内容过长，已截断为草稿，请编辑后再采纳。”

### 系统行为

保存为草稿，不允许直接采纳，必须编辑。

## 11. 删除被引用对象

### 触发场景

删除被日志、任务、战斗、AI 草稿引用的角色/NPC/地点/任务。

### 提示

“该对象已被日志或其他数据引用。V0.1 只允许软删除，不会物理删除。”

### 系统行为

执行软删除。保留引用显示为“已删除对象”。

## 12. 数据库读取失败

### 触发场景

SQLite 文件无法读取或连接失败。

### 提示

“数据库读取失败。请检查文件权限，或从最近备份恢复。”

### 系统行为

进入安全模式，只显示备份恢复入口。

## 13. 保存失败

### 触发场景

数据库写入失败。

### 提示

“保存失败。当前修改未写入数据库，旧数据未被覆盖。”

### 系统行为

保留表单内容。允许重试。写错误日志。

## 14. 备份失败

### 触发场景

备份目录无权限、磁盘空间不足、文件写入失败。

### 提示

“备份失败。请检查磁盘空间和备份目录权限。”

### 系统行为

不阻塞普通查看，但阻塞导入/恢复/批量删除等高风险操作。

## 15. AI 采纳目标不存在

### 触发场景

AI 状态候选指向已删除或不存在对象。

### 提示

“采纳失败：目标对象不存在或已被删除。”

### 系统行为

不应用变更。保留草稿为 pending。

## 16. 战斗无参战者

### 触发场景

创建战斗后未添加参战者就点击开始。

### 提示

“至少添加一名参战者后才能开始战斗。”

### 系统行为

保持 preparing 状态。

## 17. 回合推进失败

### 触发场景

参战者列表为空或当前索引异常。

### 提示

“无法推进回合：参战者列表异常，请重新排序或恢复战斗。”

### 系统行为

不修改 round/current_turn。

---

# 十一、验收标准

## 1. 创建战役

- 能创建新战役。
- 战役名称不能为空。
- 创建后 1 分钟内可进入战役首页。
- 战役有唯一 ID、schemaVersion、created_at、updated_at。
- 创建事件写入 CampaignLog。

## 2. 创建角色

- 能创建 1 级角色。
- 能保存基础信息、六维属性、HP、AC、先攻、技能熟练、豁免熟练。
- 属性调整值自动计算正确。
- 熟练加值自动计算正确。
- 非法属性值不能保存。
- 创建角色写入 CampaignLog。

## 3. 投骰并写入日志

- 能输入 `1d20+5`。
- 能显示原始骰面、加值、总值。
- 能执行优势/劣势。
- 非法表达式不投骰、不写日志。
- 投骰结果自动写入 DiceRoll 和 CampaignLog。

## 4. 创建 NPC / 地点 / 任务

- 能创建 NPC，并记录身份、态度、地点、玩家已知信息、DM 秘密。
- 能创建地点，并记录类型、父级地点、当前状态、危险等级。
- 能创建任务，并记录状态、目标、发布 NPC、相关地点、奖励。
- 三类对象都能软删除、归档、恢复。
- 创建和状态变化写入 CampaignLog。

## 5. 轻量战斗记录

- 能新建战斗。
- 能添加角色、NPC、Encounter Creature 作为参战者。
- 能记录先攻顺序。
- 能显示当前回合和当前轮。
- 能执行攻击骰。
- 能执行伤害骰。
- 能由 DM 确认命中/未命中。
- 能修改 HP / 临时 HP。
- 能添加/移除状态备注。
- 能记录战斗日志。
- 能结束战斗并写入 CampaignLog。

## 6. AI 草稿确认

- AI 能生成 NPC 草稿。
- AI 能生成地点草稿。
- AI 能生成任务钩子草稿。
- AI 草稿默认不进入正式模块。
- Richard 可采纳、修改、拒绝。
- 采纳后写入正式模块。
- 拒绝后不影响正式数据。
- 采纳/拒绝写入 CampaignLog。

## 7. Session 总结

- 能选择一个 Session。
- AI 能基于该 Session 的日志生成摘要草稿。
- 摘要可编辑。
- 确认后写入 CampaignLog。
- AI 不能改写历史日志原文。
- AI 只能提出状态变更候选。

## 8. JSON 导出

- 能导出完整战役 JSON。
- JSON 包含 appVersion、schemaVersion、exportedAt。
- JSON 包含 Campaign、Character、NPC、Location、Quest、DiceRoll、CampaignLog、AIDraft、Backup 相关数据。
- 导出事件写入 CampaignLog。

## 9. Markdown 日志导出

- 能导出单个 Session 日志 Markdown。
- Markdown 包含时间、类型、正文、骰子结果、DM 裁定、关联对象。
- 导出失败不影响原数据。

## 10. 错误导入不破坏旧数据

- 导入错误 JSON 时显示错误提示。
- 导入版本不兼容 JSON 时中止导入。
- 导入失败时旧数据仍存在。
- 导入前自动备份。
- 导入成功后写入 CampaignLog。

## 11. 关闭重开数据仍在

- 创建战役、角色、NPC、地点、任务、日志、骰子记录后关闭程序。
- 重新打开后数据仍存在。
- 当前战役状态仍存在。
- 当前任务状态仍存在。
- 最近备份记录仍存在。

## 12. 软删除与恢复

- 删除角色/NPC/地点/任务时只做软删除。
- 被日志引用对象删除后，历史日志仍可查看。
- 可以恢复软删除对象。
- 删除和恢复都写入 CampaignLog。

## 13. 规则查询

- 能创建规则条目。
- 能按关键词搜索。
- 能区分 SRD / official / homebrew / temporary_ruling / ai_explanation / note。
- 查询不到时显示“未找到明确规则依据”。
- AI 不得凭空补成官方规则。

## 14. Defiance in Phlan 测试通过标准

Mission 1、Mission 2、Mission 3 的结构化测试流程至少能验证：

1. 多 NPC 录入。
2. 多地点录入。
3. 多任务状态变化。
4. 技能检定。
5. 豁免检定。
6. 轻量战斗。
7. HP 修改。
8. 状态记录。
9. 奖励记录。
10. AI Session 总结。
11. AI 状态变更候选。
12. Richard 确认后正式写入状态。

---

# 十二、Claude Code 开发任务拆分建议

## 第一批：P0 数据与基础页面

1. 初始化本地项目。
2. 建立 Campaign 数据模型。
3. 建立 Character / CharacterStats / Skill 数据模型。
4. 建立 NPC / Location / Quest 数据模型。
5. 建立 CampaignLog 数据模型。
6. 建立 DiceRoll 数据模型。
7. 建立 AIDraft 数据模型。
8. 建立 Backup/Export 数据模型。
9. 实现战役列表页。
10. 实现战役首页。

## 第二批：P0 跑团核心闭环

1. 角色卡列表页。
2. 角色卡详情页。
3. NPC 列表/详情页。
4. 地点列表/详情页。
5. 任务列表/详情页。
6. 骰子表达式解析。
7. 优势/劣势投骰。
8. 投骰写入 DiceRoll。
9. 投骰自动写入 CampaignLog。
10. 战役日志页。

## 第三批：P1 轻量战斗

1. Encounter 数据模型。
2. Encounter Creature 简表。
3. 添加参战者。
4. 先攻排序。
5. 当前回合/当前轮。
6. 攻击骰。
7. 伤害骰。
8. DM 命中/未命中确认。
9. HP/临时 HP 修改。
10. 状态备注。
11. 战斗日志。
12. 结束战斗。

## 第四批：AI 草稿与总结

1. AI 草稿区。
2. generateNPC。
3. generateLocation。
4. generateQuestHook。
5. summarizeSession。
6. extractStateChanges。
7. 采纳/修改/拒绝流程。
8. AI 草稿写入正式模块。
9. AI 采纳写入 CampaignLog。

## 第五批：导入导出备份

1. 导出战役 JSON。
2. 导出完整数据库 JSON。
3. 导出 Session Markdown。
4. 导入 JSON 校验。
5. 导入预览。
6. 导入前备份。
7. 自动备份。
8. 从备份恢复。
9. 错误导入保护。

---

# 十三、最终产品边界

V0.1 的本质是：

**记录可信、骰子可靠、状态可追踪、AI 受控、数据可恢复。**

V0.1 不追求：

1. 全自动。
2. 全规则。
3. 全地图。
4. 全 AI。
5. 全平台。

只要 Richard 能用它跑完一场低等级 DND Session，并在下次打开时完整接续，V0.1 就达标。
