# DND跑团程序 V0.1 AI 功能规格与防幻觉机制文档

文档版本：0.1.0-ai-architecture  
适用 Schema Version：0.1.0  
输出角色：AI 架构 AI  
项目所有者：Richard  
日期：2026-06-03  
目标交付对象：Claude Code / CTO AI / QA 测试 AI / 数据管理 AI / 规则档案 AI

> 本文档只定义 V0.1 的 AI 辅助能力，不扩张为完整 AI DM、自动剧情主持、多智能体剧情系统、完整规则引擎、完整 VTT 或 D&D Beyond 复刻。Defiance in Phlan 只用于结构化测试流程与样例，不内置原文。

---

## 一、AI 架构总判断

### 1. 是否足以进入 AI 功能规格设计

**结论：足以进入 AI 功能规格设计。**

当前《立项决议》《PRD》《PRD 修订补丁》《规则边界文档》《数据模型文档》《数据模型修订补丁》已经明确了 V0.1 的核心闭环、AI 权限边界、RuleEntry 规则检索边界、AIDraft 隔离区、StateChangeCandidate 候选变更机制，以及 AI 不得直接写入正式表的硬约束。

V0.1 的 AI 架构可以进入规格化阶段，目标是把“AI 草稿、AI 总结、规则解释、候选变更提取”转成 Claude Code 可实现的 service、JSON Schema、状态流转、校验规则和异常处理。

### 2. 是否需要退回其他部门修改

**不需要退回产品经理 AI、规则档案 AI 或数据管理 AI 重写。**

但 AI 架构阶段提出两项实现层补充，建议 Claude Code 或数据管理 AI 在实现时确认：

| 项目 | 原因 | 处理意见 |
|---|---|---|
| `ai_drafts.draft_status` 增补 `draft` | 需求要求 AIDraft 生命周期包含 `draft / pending / confirmed / rejected / archived`，原数据模型默认偏向 `pending` | 不打回；实现时 enum 增加 `draft` |
| `state_change_candidates.status` 增补 `applied` | 需求要求候选变更有 `confirmed → applied` 流程，原数据模型偏向 `pending / confirmed / rejected / archived` | 不打回；实现时 enum 增加 `applied` |

这两项属于 AI 工作流落地所需的状态枚举补丁，不改变产品范围，不扩大 V0.1。

### 3. AI 架构阶段最大风险

**最大风险：AI 污染正式战役记忆。**

具体表现包括：

1. AI 把草稿 NPC 当成正式 NPC。
2. AI 把日志中没有发生的事件写入 Session summary。
3. AI 把“可能的任务后果”写成“已经发生的任务状态”。
4. AI 根据模型记忆编造官方规则来源。
5. AI 在未确认的情况下生成 HP 变化、状态变化、任务完成、奖励发放。
6. AI 把 DM secret 暴露进玩家可见内容。
7. AI 用 Defiance in Phlan 原文作为内置内容或输出长段复述。

核心防线：**AI 只能创建 `ai_drafts` 与 `state_change_candidates.pending`；正式写入必须由 Richard 确认后通过普通 service 层完成。**

### 4. 是否允许进入 QA 测试 AI 阶段

**允许。**

完成本文档后，可以进入 QA 测试 AI 阶段。QA 必须重点测试 AI 幻觉、越权写入、状态污染、规则来源伪造、非法 JSON、DM secret 泄漏和 Defiance 原文污染。

---

## 二、V0.1 AI 总原则

### 1. 最高原则

1. **AI 是副驾驶，不是 DM。**
2. **AI 是秘书，不是裁判。**
3. **AI 输出默认是草稿，不是事实。**
4. **AI 可以建议，但不能自动裁定。**
5. **AI 可以总结日志，但不能改写历史。**
6. **AI 可以提取状态变更候选，但不能自动应用。**
7. **AI 可以解释规则，但必须基于 RuleEntry。**
8. **AI 不能凭记忆冒充官方规则。**
9. **AI 不能口头生成骰点。**
10. **AI 不能绕过 Richard 的确认机制。**
11. **AI 输出必须可查看、可编辑、可拒绝、可归档。**
12. **AI 调用必须可追溯输入上下文和输出内容。**

### 2. 可写入系统提示词的 AI 总红线声明

```text
你是 DND 跑团程序 V0.1 的 AI 辅助服务。你不是 DM，不是裁判，不是规则权威，也不是正式数据库写入者。

你只能基于系统传入的 context_snapshot 工作，不能声称访问了未传入的数据。

你的输出默认是草稿或候选变更，不是正式世界事实。你不得直接修改 campaign、session、character、NPC、location、quest、combat、reward、rule_entry、dice_roll 或 backup 等正式数据。

你可以生成 NPC、地点、任务钩子、日志总结、下次准备建议和规则解释草稿，但正式保存必须由 Richard 确认，并由普通 service 层写入正式表。

规则解释必须基于传入的 RuleEntry。RuleEntry 未命中时，你必须返回“当前规则库未找到明确规则依据，请由 DM 临时裁定。”不得凭模型记忆补充、伪造或冒充官方规则。

你不能生成随机骰点，不能修改骰子原始结果，不能自动判定攻击命中、伤害扣血、HP 变化、状态变化、任务完成或奖励发放。

你必须输出符合指定 JSON Schema 的 JSON。不得输出 direct_write=true，不得请求写入 official / SRD RuleEntry，不得复制或长段复述 Defiance in Phlan 剧本文本原文。

不确定时必须明确说明不确定，并设置 needs_dm_review=true 或 requires_dm_judgment=true。
```

---

## 三、V0.1 AI 功能清单

### 1. P0 功能

P0 是 Alpha 阶段必须具备或至少可跑通的 AI 能力。Alpha 对部分功能可只要求最小可用，但接口、状态、确认机制必须先定。

| 功能名称 | 功能目的 | 进入阶段 | 读取上下文 | 输出目标 | Richard 确认 | 确认后正式写入 | Defiance 测试 | 防幻觉风险 |
|---|---|---|---|---|---|---|---|---|
| `generateNPCDraft` | 生成 NPC 草稿 | Alpha 最小可用；Beta/Final 完整 | campaign、current_session 可选、related_location、related_quest、existing_npcs、用户要求 | `ai_drafts` | 是 | `npcService → npcs` | 是 | 高：可能伪装成剧本 NPC 或冲突 NPC |
| `generateLocationDraft` | 生成地点草稿 | Alpha 最小可用；Beta/Final 完整 | campaign、parent_location、related_npcs、related_quests、current_session、用户要求 | `ai_drafts` | 是 | `locationService → locations` | 是 | 高：可能复制剧本文本或直接改地点状态 |
| `generateQuestHookDraft` | 生成任务钩子草稿 | Alpha 最小可用；Beta/Final 完整 | campaign、current_session、active_quests、related_npcs、related_locations、recent_logs、用户方向 | `ai_drafts` | 是 | `questService → quests` | 是 | 高：可能自动决定剧情后果 |
| `summarizeSessionLog` | 总结指定 Session 日志 | Beta 必须可用；Final QA 通过 | campaign、session、logs、dice_rolls、combats、participants、rewards、相关正式对象 | `ai_drafts` | 是 | `sessionService → sessions.summary` | 是 | 极高：可能加入未发生事件 |
| `explainRuleFromRuleEntry` | 基于 RuleEntry 解释规则 | Alpha 可固定提示；Beta/Final 完整 | user_query、matched_rule_entries、ruleset_id、相关场景可选 | `ai_drafts` | 规则解释本身不自动保存 | 如保存临时裁定：`ruleEntryService → rule_entries(source_type=temporary_ruling)` | 是 | 极高：可能编造官方规则 |

### 2. P1 功能

| 功能名称 | 功能目的 | 进入阶段 | 读取上下文 | 输出目标 | Richard 确认 | 确认后正式写入 | Defiance 测试 | 防幻觉风险 |
|---|---|---|---|---|---|---|---|---|
| `extractStateChangeCandidates` | 从日志/总结提取状态变更候选 | Beta 必须；Final QA 通过 | session_summary_draft、logs、dice_rolls、combats、当前正式状态 | `state_change_candidates` | 是 | 对应普通 service：character/npc/location/quest/reward/session/combat | 是 | 极高：可能把猜测变成候选 |
| `suggestNextSessionPrep` | 生成下次开团准备草稿 | Beta 可做；Final 建议 | campaign、last_session、confirmed summary、未解决任务、活跃 NPC/地点、未处理候选 | `ai_drafts` | 是 | 通常不写正式表；Richard 可手动拆分为任务/NPC/地点 | 是 | 中高：可能宣布新事实 |
| `rewriteOrPolishLogText` | 润色日志，不改事实 | Alpha 可做；Beta/Final 完整 | original_log_text、log_type、可选 campaign context、style | `ai_drafts` | 是 | `campaignLogService` 在 Richard 确认后更新日志文本 | 是 | 中：可能改写成败或新增事实 |

### 3. P2 功能

| 功能名称 | 功能目的 | 进入阶段 | 读取上下文 | 输出目标 | Richard 确认 | 确认后正式写入 | Defiance 测试 | 防幻觉风险 |
|---|---|---|---|---|---|---|---|---|
| `worldStateSummaryDraft` | 生成世界状态摘要草稿 | V0.2 或 V0.1 Final 后期可选 | 跨 Session 正式对象、已确认 summaries、活动任务、重要 NPC/地点 | `ai_drafts` | 是 | 可选：`worldStateSummaryService`，若 P2 表启用 | 否 | 高：可能压缩错误导致长期记忆污染 |
| `combatSummaryDraft` | 生成战斗摘要草稿 | V0.2；V0.1 可由 Session 总结覆盖 | combat、participants、dice_rolls、combat logs、HP/status 变更 | `ai_drafts` | 是 | 可选写入 `combats.summary`，若字段存在 | 可选 | 高：可能误报命中、伤害和死亡 |
| `recurringNPCConsistencyCheck` | 检查 NPC 长期一致性 | V0.2 | NPC 正式档案、相关日志、历史摘要、草稿历史 | `ai_drafts` | 是 | 不自动写入；只生成问题清单 | 否 | 中高：可能过度推断冲突 |
| `ruleConflictCheck` | 检查 RuleEntry 冲突 | V0.2 | rule_entries、ruleset_id、source_type、source_reference | `ai_drafts` | 是 | 不自动修改 RuleEntry；Richard 裁定后 ruleEntryService 处理 | 可选 | 高：可能误判规则冲突 |

---

## 四、AI 服务总体架构

### 1. 模块职责

#### `aiService`

统一 AI 调用入口。

职责：

1. 接收业务 service 发起的 AI 请求。
2. 接收 `contextBuilder` 生成的上下文。
3. 选择 prompt 模板。
4. 调用模型。
5. 返回原始 AI 响应给 `aiValidationService`。
6. 不直接操作正式表。
7. 不直接创建 NPC、Location、Quest、RuleEntry、Session summary 等正式数据。

#### `aiDraftService`

管理 `ai_drafts`。

职责：

1. 创建 AIDraft。
2. 保存 `input_prompt`、`context_snapshot`、`generated_content`。
3. 保存 Richard 的 `edited_content`。
4. 在确认时生成 `confirmed_content`。
5. 管理 `draft_status`：`draft / pending / confirmed / rejected / archived`。
6. 记录确认人、确认时间、拒绝原因。
7. 必要时写入 CampaignLog 的 AI 草稿事件。

#### `stateChangeCandidateService`

管理 `state_change_candidates`。

职责：

1. 创建 `pending` 候选。
2. 记录 `source_draft_id`、`source_log_id`、`target_type`、`target_id`、`old_value_snapshot`、`new_value_candidate`。
3. Richard 确认后进入 `confirmed`。
4. 调用对应普通 service 应用。
5. 应用成功后进入 `applied`。
6. 应用失败则保留 `confirmed`，写错误日志，不污染正式表。
7. 拒绝时保存 `rejected_reason`。

#### `ruleExplainService`

规则解释入口。

职责：

1. 接收用户规则问题。
2. 根据 `campaign.ruleset_id` 检索 `RuleEntry`。
3. 有命中时构造规则上下文并调用 AI。
4. 无命中时默认不调用 AI，直接返回固定提示。
5. 校验 AI 输出必须包含 `source_rule_entry_ids`、`ruleset_id`、`source_type_list`、`source_reference_list`。
6. 禁止 AI 创建 official / SRD RuleEntry。

#### `contextBuilder`

上下文组装器。

职责：

1. 根据功能类型读取最小必要上下文。
2. 控制上下文大小。
3. 区分玩家可见信息与 DM secret。
4. 生成 `context_snapshot`。
5. 保存所有读取对象的 ID、摘要、更新时间和敏感标记。
6. 不把未授权 DM secret 放入玩家可见输出上下文。

#### `aiValidationService`

AI 输出校验器。

职责：

1. 校验返回是否为 JSON。
2. 校验 required fields。
3. 校验枚举值。
4. 校验 `source_log_ids`、`source_rule_entry_ids`、`target_id` 是否存在。
5. 校验是否包含禁止字段，如 `direct_write=true`、`write_to_table`、`official` 写入请求等。
6. 校验是否包含 Defiance 原文长段复述。
7. 输出 `validated_payload` 或 `validation_error`。

### 2. 推荐模块关系图

```text
UI / Page Action
  │
  ▼
Feature Service
(npcService / locationService / questService / sessionService / ruleExplainService)
  │
  ├─ read-only request ──────────────┐
  ▼                                  │
contextBuilder                       │
  │                                  │
  ├─ reads formal tables only         │
  ├─ builds context_snapshot          │
  ▼                                  │
aiService                             │
  │                                  │
  ├─ promptTemplateRegistry           │
  ├─ modelClient                      │
  ▼                                  │
aiValidationService                   │
  │                                  │
  ├─ invalid → ai error record / UI retry
  │
  ├─ valid draft output ─────────────► aiDraftService → ai_drafts
  │
  └─ valid state candidates ─────────► stateChangeCandidateService → state_change_candidates.pending

Richard confirms / edits / rejects
  │
  ├─ AIDraft confirmed ──────────────► ordinary service writes formal table
  │                                     npcService / locationService / questService / sessionService / ruleEntryService
  │
  └─ Candidate confirmed ────────────► ordinary service applies patch
                                        characterService / npcService / locationService / questService / rewardService / combatService
```

---

## 五、上下文读取顺序

### 1. 统一读取优先级

| 优先级 | 上下文 | 用途 | 读取原则 |
|---:|---|---|---|
| 1 | Campaign 基础信息 | 确定战役根节点 | 必读 |
| 2 | Campaign `ruleset_id` | 确定规则基线 | 必读 |
| 3 | 当前 Session | 限定日志范围 | Session 类功能必读 |
| 4 | 当前 Session 的 CampaignLog | 总结和候选变更来源 | 总结/候选提取必读 |
| 5 | 当前 Session 的 DiceRoll | 投骰复盘 | 总结/战斗/候选提取必读 |
| 6 | 当前 Session 的 Combat / CombatParticipant | 战斗复盘 | 战斗相关功能必读 |
| 7 | 当前角色状态 | 角色剧情钩子、HP/status 候选 | 只读正式状态 |
| 8 | 相关 NPC | NPC 草稿去重、关系、状态变化 | 默认不读 DM secret |
| 9 | 相关 Location | 地点草稿、地点状态候选 | 默认不读 DM secret |
| 10 | 相关 Quest | 任务钩子、任务状态候选 | 默认不读 DM secret |
| 11 | 相关 Reward | 奖励候选、Session 总结 | 只读已记录奖励 |
| 12 | RuleEntry | 规则解释 | 规则类功能必须读取 |
| 13 | AIDraft 历史 | 避免重复草稿和追踪来源 | 只读同 campaign/session 相关草稿 |
| 14 | StateChangeCandidate 历史 | 避免重复候选 | 只读 pending/confirmed/applied 状态 |
| 15 | 最近 N 条历史日志 | 跨 Session 连续性 | 默认 N=20，可配置 |
| 16 | Richard 手动输入的额外上下文 | 补充意图 | 优先级最高，但仍不能覆盖正式事实 |

### 2. 只读取当前 Session 的功能

默认只读取当前 Session，除非 Richard 手动勾选额外历史：

1. `summarizeSessionLog`
2. `extractStateChangeCandidates`
3. `combatSummaryDraft`
4. `rewriteOrPolishLogText`

### 3. 可以读取跨 Session 历史的功能

允许读取最近 N 条历史日志和已确认摘要：

1. `generateQuestHookDraft`
2. `suggestNextSessionPrep`
3. `worldStateSummaryDraft`
4. `recurringNPCConsistencyCheck`
5. `ruleConflictCheck`

### 4. 必须读取 RuleEntry 的功能

1. `explainRuleFromRuleEntry`
2. `ruleConflictCheck`
3. `suggestNextSessionPrep.rules_to_review` 只可列出已有 RuleEntry，不得补写规则。
4. 任何输出 `rule_entry_id` 或 `source_rule_entry_ids` 的功能。

### 5. DM secret 读取规则

默认所有 AI 功能 **不能读取 DM secret**，除非 Richard 在 UI 中明确勾选：

```text
include_dm_secret = true
```

处理方式：

| 信息类型 | 字段示例 | 默认是否进入 AI 上下文 | 是否可进入玩家可见输出 |
|---|---|---:|---:|
| 玩家可见信息 | `player_known_info`, `player_visible_summary` | 是 | 是 |
| DM 私密信息 | `dm_secret`, `dm_notes`, hidden clues | 否 | 否 |
| 系统事实 | ID、状态、日志、骰子结果 | 是 | 视内容而定 |
| AI 草稿 | generated/edited/confirmed content | 相关时可读 | 未确认不作为事实 |

若 `include_dm_secret=true`，AI 输出必须区分：

```json
{
  "player_visible_content": "可以直接展示给玩家的内容",
  "dm_only_content": "仅 Richard / DM 可见内容",
  "needs_dm_review": true
}
```

### 6. `context_snapshot` 保存结构

每次 AI 调用必须保存 `context_snapshot`。

```json
{
  "context_version": "0.1.0",
  "built_at": "2026-06-03T00:00:00Z",
  "feature_name": "summarizeSessionLog",
  "campaign": {
    "id": "camp_001",
    "name": "...",
    "ruleset_id": "DND_5E_2014_BASE",
    "updated_at": "..."
  },
  "session": {
    "id": "sess_001",
    "title": "...",
    "status": "active"
  },
  "included_entities": {
    "campaign_log_ids": ["log_001"],
    "dice_roll_ids": ["roll_001"],
    "combat_ids": [],
    "npc_ids": [],
    "location_ids": [],
    "quest_ids": [],
    "rule_entry_ids": []
  },
  "visibility": {
    "include_dm_secret": false,
    "player_visible_only": true
  },
  "limits": {
    "max_logs": 100,
    "max_tokens_estimate": 12000
  },
  "manual_context": "Richard provided extra notes here",
  "content_hashes": {
    "logs_hash": "sha256:...",
    "rule_entries_hash": "sha256:..."
  }
}
```

---

## 六、AIDraft 状态流转设计

### 1. 状态含义

| 状态 | 含义 | 是否可编辑 | 是否可作为正式事实 | 是否可写入正式表 |
|---|---|---:|---:|---:|
| `draft` | AI 已生成草稿，但尚未进入正式采纳流程 | 是 | 否 | 否 |
| `pending` | AI 输出已进入待确认队列，等待 Richard 采纳/修改/拒绝 | 是 | 否 | 否 |
| `confirmed` | Richard 已确认最终内容 | 否，需新建修订草稿 | 仍不是事实，直到普通 service 写入正式表 | 只能由普通 service 写入 |
| `rejected` | Richard 拒绝该草稿 | 否，保留审计 | 否 | 否 |
| `archived` | 草稿不再活跃，但保留 | 否或只允许恢复 | 否 | 否 |

### 2. 哪些 AI 输出进入 `draft`

默认进入 `draft`：

1. `generateNPCDraft`
2. `generateLocationDraft`
3. `generateQuestHookDraft`
4. `suggestNextSessionPrep`
5. `rewriteOrPolishLogText`
6. `worldStateSummaryDraft`
7. `combatSummaryDraft`
8. `recurringNPCConsistencyCheck`
9. `ruleConflictCheck`

### 3. 哪些 AI 输出进入 `pending`

默认进入 `pending`：

1. `summarizeSessionLog`，因为确认后可能写入 `sessions.summary`。
2. `explainRuleFromRuleEntry`，如果 Richard 选择“保存为临时裁定草稿”。
3. 从 AIDraft 手动点击“准备采纳”后的任何草稿。

注意：`extractStateChangeCandidates` 不进入 AIDraft 主生命周期，它直接生成 `state_change_candidates.pending`，但必须可关联 `source_draft_id`。

### 4. `generated_content`、`edited_content`、`confirmed_content`

| 字段 | 含义 | 谁写入 | 是否可覆盖 |
|---|---|---|---:|
| `generated_content` | AI 原始结构化输出 | `aiDraftService` | 不覆盖；重生成则创建新 draft 或版本记录 |
| `edited_content` | Richard 编辑后的版本 | Richard / UI | 可多次编辑，保留 updated_at |
| `confirmed_content` | Richard 最终确认用于正式写入的内容快照 | `aiDraftService.confirmDraft()` | 不覆盖；确认后锁定 |

### 5. confirmed 后是否自动写正式表

**不自动写正式表。**

`AIDraft.draft_status=confirmed` 只表示 Richard 接受了这份草稿作为正式写入依据。真正写入必须由对应普通 service 完成：

| draft_type | confirmed 后 service | 正式表 |
|---|---|---|
| `npc` | `npcService.createFromAIDraft()` | `npcs` |
| `location` | `locationService.createFromAIDraft()` | `locations` |
| `quest_hook` | `questService.createFromAIDraft()` | `quests` |
| `session_summary` | `sessionService.updateSummaryFromAIDraft()` | `sessions.summary` |
| `rule_explanation` | 默认不写；若 Richard 保存为临时裁定，用 `ruleEntryService.createTemporaryRuling()` | `rule_entries(source_type=temporary_ruling)` |
| `log_rewrite` | `campaignLogService.updateTextFromAIDraft()` | `campaign_logs` |

### 6. rejected 与 archived

| 状态 | 用途 | 是否表示 AI 错误 | 是否可恢复 |
|---|---|---:|---:|
| `rejected` | Richard 明确拒绝，不应再被正式引用 | 不一定 | 可作为历史查看，不建议恢复为活跃 |
| `archived` | 暂时不用、旧版本、已过期 | 否 | 可恢复或复制为新草稿 |

`rejected` 后必须保留，不得物理删除。若后续要重新使用，应复制为新 AIDraft。

### 7. AIDraft 关联字段

1. `session_id`：Session 总结、日志润色、下次准备建议应关联。
2. `related_log_ids`：Session 总结、日志润色、状态候选来源必须保存。
3. `source_rule_entry_ids`：规则解释必须保存；无来源不得通过规则解释校验。
4. `target_module`：如 npc/location/quest/session_summary/rule_entry/state_change。
5. `target_object_id`：用于更新已有对象；新建草稿可为空。

### 8. AIDraft 是否写入 CampaignLog

AIDraft 创建不必每次写入 CampaignLog，否则会污染跑团事实日志。以下操作必须写入 CampaignLog：

1. AI 草稿被 `confirmed`。
2. AI 草稿被正式 service 应用到 NPC/Location/Quest/Session/RuleEntry。
3. AI 草稿被 `rejected`，可写系统日志。
4. AI 草稿应用失败。
5. AI 规则解释被保存为 temporary_ruling。
6. AI 日志润色替换正式 CampaignLog 文本。

---

## 七、StateChangeCandidate 状态流转设计

### 1. 状态含义

| 状态 | 含义 | 谁可创建/更新 | 是否写正式表 |
|---|---|---|---:|
| `pending` | AI 识别出的候选变化 | AI 可创建；Richard 可编辑 | 否 |
| `confirmed` | Richard 已确认候选变化 | Richard / UI | 否 |
| `applied` | 普通 service 已成功写入正式表 | 普通 service | 是，已经完成 |
| `rejected` | Richard 拒绝候选变化 | Richard / UI | 否 |
| `archived` | 归档保留，不再活跃 | Richard / UI | 否 |

**AI 只能创建 `pending`，不能创建 `confirmed` 或 `applied`。**

### 2. 字段关系

| 字段 | 用途 | 规则 |
|---|---|---|
| `source_draft_id` | 关联来源 AIDraft | 从 AI 总结草稿提取时必填；直接从日志提取可为空但不推荐 |
| `source_log_id` | 关联来源 CampaignLog | 每个候选尽量必须有；无法对应单条日志时使用 related log ids 或 source_draft_id |
| `target_type` | 指向正式对象类型 | character/npc/location/quest/reward/session/combat |
| `target_id` | 指向正式对象 ID | 更新已有对象必填；新建 reward 或 custom 可为空 |
| `old_value_snapshot` | AI 生成候选时读取的旧值 | 必须保存，用于冲突检测 |
| `new_value_candidate` | AI 提出的候选值 | pending 阶段可编辑 |
| `final_value` | Richard 最终确认值 | confirmed 时生成，applied 后锁定 |
| `reason` | 候选原因 | 必填，必须追溯到日志/摘要 |
| `rule_entry_id` | 关联规则 | 可空；规则驱动变化时必须有 |
| `rejected_reason` | 拒绝原因 | rejected 时可选但建议填写 |

### 3. 流转流程

```text
AI 提取
  ↓
state_change_candidates.pending
  ↓
Richard 审查
  ├─ 拒绝 → rejected → 可归档 archived
  └─ 修改/确认 → confirmed
           ↓
    stateChangeCandidateService.applyCandidate()
           ↓
    ordinary service transaction
           ├─ 成功 → applied + 写 CampaignLog
           └─ 失败 → 保持 confirmed + 写错误 CampaignLog + UI 提示可重试
```

### 4. 应用过程

`confirmed → applied` 必须由普通 service 完成。

| target_type | change_type 示例 | 应用 service | 正式写入 |
|---|---|---|---|
| character | hp_change / condition_change | `characterService` | `character_stats` |
| npc | npc_alive_status_change / npc_attitude_change | `npcService` | `npcs` |
| location | location_status_change | `locationService` | `locations` |
| quest | quest_status_change | `questService` | `quests` |
| reward | reward_granted | `rewardService` | `rewards` |
| session | session_summary_update | `sessionService` | `sessions.summary` |
| combat | custom / combat_status | `combatService` | `combats` / `combat_participants` |

### 5. 应用失败处理

应用失败时：

1. 不改正式表。
2. `status` 保持 `confirmed`。
3. `final_value` 保留 Richard 确认值。
4. 写入 CampaignLog：`log_type=system` 或 `ai`，说明应用失败。
5. UI 提示：“候选变更已确认，但应用到正式数据失败，正式数据未被修改，可重试或手动处理。”
6. 允许重试。
7. 若出现旧值冲突，必须提示 Richard 比较 `old_value_snapshot` 与当前正式值。

### 6. 是否写入 CampaignLog

必须写入 CampaignLog 的事件：

1. 候选被 confirmed。
2. 候选被 applied。
3. 候选被 rejected。
4. 候选应用失败。
5. 候选涉及 HP、状态、任务完成、奖励发放、NPC 生死、地点状态变化。

---

## 八、每个 AI 功能的详细规格

### 1. `generateNPCDraft`

| 项目 | 规格 |
|---|---|
| 功能名 | `generateNPCDraft` |
| 用户入口 | NPC 列表页 / 世界资料库 → “AI 生成 NPC 草稿” |
| 使用场景 | Richard 需要快速生成任务发布者、路人、敌对联系人、阵营代理人、临时可交互 NPC |
| 读取上下文 | campaign、current_session 可选、related_location 可选、related_quest 可选、existing_npcs、Richard 输入要求 |
| 写入目标表 | `ai_drafts` |
| 默认 draft_type | `npc` |
| 默认 draft_status | `draft` |
| 是否需要 RuleEntry | 否，除非生成内容涉及规则能力 |
| 是否需要 Richard 确认 | 是 |
| 确认后写入 | `npcService.createFromAIDraft() → npcs` |

#### 输入 JSON Schema

```json
{
  "feature": "generateNPCDraft",
  "campaign_id": "string",
  "session_id": "string|null",
  "related_location_id": "string|null",
  "related_quest_id": "string|null",
  "user_requirements": "string",
  "include_dm_secret": false,
  "tone": "neutral|dark|heroic|custom",
  "count": 1
}
```

#### 输出 JSON Schema

```json
{
  "draft_type": "npc",
  "needs_dm_review": true,
  "npcs": [
    {
      "name": "string",
      "npc_type": "string|null",
      "identity": "string|null",
      "faction": "string|null",
      "attitude": "unknown|friendly|neutral|hostile|custom",
      "location_id": "string|null",
      "alive_status": "unknown|alive|dead|missing|custom",
      "personality": "string",
      "goal": "string",
      "relationships_text": "string",
      "player_known_info": "string",
      "dm_secret": "string",
      "notes": "string",
      "source_type": "ai_explanation",
      "confidence_note": "string",
      "needs_dm_review": true
    }
  ]
}
```

#### source_type 裁决

正式写入 `npcs.source_type` 时使用 `ai_explanation`，并在 `source_reference` 中保存 `ai_draft_id`。不新增 `manual_after_ai_confirmed`，避免扩大 source_type 枚举。正式写入由 `npcService` 完成，不是 AI 直接写表。

#### 失败处理

1. existing_npcs 读取失败：允许生成，但标记 `confidence_note` 提醒未做重名检查。
2. 输出缺少 `name`：校验失败，不创建 AIDraft 或创建 failed draft 记录。
3. 输出 location_id 不存在：置为 null，并写 validation warning。

#### 防幻觉要求

1. 不得声称 NPC 来自官方剧本，除非 Richard 提供结构化摘要。
2. 不得复制 Defiance in Phlan 原文。
3. 不得自动设为正式 NPC。
4. 不得创建 NPC 的“已发生历史事件”，除非上下文日志已有。
5. `dm_secret` 不得进入玩家可见信息。

#### Claude Code 实现建议

1. `npcAiController.generateDraft()` 调用 `contextBuilder.buildNpcDraftContext()`。
2. `aiService.run('generateNPCDraft', context)` 返回原始 JSON。
3. `aiValidationService.validateNpcDraft()` 校验。
4. `aiDraftService.createDraft()` 保存。
5. Richard 确认后 `npcService.createFromAIDraft(draftId)` 写入正式表。

---

### 2. `generateLocationDraft`

| 项目 | 规格 |
|---|---|
| 功能名 | `generateLocationDraft` |
| 用户入口 | 地点列表页 / 世界资料库 → “AI 生成地点草稿” |
| 使用场景 | 生成城市区域、建筑、房间、洞穴、墓穴、交易地点、临时战斗场地 |
| 读取上下文 | campaign、parent_location 可选、related_npcs、related_quests、current_session、用户地点要求 |
| 写入目标表 | `ai_drafts` |
| 默认 draft_type | `location` |
| 默认 draft_status | `draft` |
| 是否需要 RuleEntry | 否 |
| 是否需要 Richard 确认 | 是 |
| 确认后写入 | `locationService.createFromAIDraft() → locations` |

#### 输入 JSON Schema

```json
{
  "feature": "generateLocationDraft",
  "campaign_id": "string",
  "session_id": "string|null",
  "parent_location_id": "string|null",
  "related_npc_ids": ["string"],
  "related_quest_ids": ["string"],
  "user_requirements": "string",
  "include_dm_secret": false
}
```

#### 输出 JSON Schema

```json
{
  "draft_type": "location",
  "needs_dm_review": true,
  "locations": [
    {
      "name": "string",
      "location_type": "city|building|room|dungeon|wilderness|custom",
      "parent_location_id": "string|null",
      "description": "string",
      "current_status": "unknown|safe|risky|dangerous|changed|custom",
      "danger_level": "unknown|safe|risky|dangerous",
      "is_known_to_players": false,
      "important_npc_ids": ["string"],
      "related_quest_ids": ["string"],
      "dm_secret": "string",
      "notes": "string",
      "source_type": "ai_explanation",
      "confidence_note": "string",
      "needs_dm_review": true
    }
  ]
}
```

#### 失败处理

1. parent_location_id 不存在：校验失败或置 null，由 UI 提醒。
2. important_npc_ids / related_quest_ids 不存在：剔除无效 ID，保留 warning。
3. 输出描述过长：截断前提示 Richard 或要求 AI 重试。

#### 防幻觉要求

1. 不得自动创建地图、战斗网格、测距系统。
2. 不得输出完整剧本文本。
3. 不得把地点状态直接写入正式 Location。
4. 不得把 DM secret 混入 `description`。
5. 不得创造已发生的地点毁坏/占领事实，除非日志已有。

#### Claude Code 实现建议

`locationDraftSchema` 应强制 `needs_dm_review=true`，并校验 `parent_location_id !== current location id`，防止循环引用在正式写入时发生。

---

### 3. `generateQuestHookDraft`

| 项目 | 规格 |
|---|---|
| 功能名 | `generateQuestHookDraft` |
| 用户入口 | 任务列表页 / 世界资料库 → “AI 生成任务钩子草稿” |
| 使用场景 | 为当前地点、NPC、角色背景或未解决伏笔生成任务灵感 |
| 读取上下文 | campaign、current_session、active_quests、related_npcs、related_locations、recent_campaign_logs、用户任务方向 |
| 写入目标表 | `ai_drafts` |
| 默认 draft_type | `quest_hook` |
| 默认 draft_status | `draft` |
| 是否需要 RuleEntry | 否 |
| 是否需要 Richard 确认 | 是 |
| 确认后写入 | `questService.createFromAIDraft() → quests` |

#### 输入 JSON Schema

```json
{
  "feature": "generateQuestHookDraft",
  "campaign_id": "string",
  "session_id": "string|null",
  "related_npc_ids": ["string"],
  "related_location_ids": ["string"],
  "quest_direction": "string",
  "include_recent_logs": true,
  "include_dm_secret": false
}
```

#### 输出 JSON Schema

```json
{
  "draft_type": "quest_hook",
  "needs_dm_review": true,
  "quests": [
    {
      "title": "string",
      "quest_type": "main|side|temporary|custom",
      "objective_text": "string",
      "giver_npc_id": "string|null",
      "related_npc_ids": ["string"],
      "related_location_ids": ["string"],
      "initial_status": "not_started|active|on_hold",
      "reward_text": "string",
      "consequence_text": "string",
      "clues_text": "string",
      "dm_notes": "string",
      "player_visible_summary": "string",
      "needs_dm_review": true
    }
  ]
}
```

#### 失败处理

1. active_quests 为空：仍可生成，但标记“未读取到现有任务”。
2. related object ID 不存在：剔除并提醒。
3. 输出 initial_status 为 completed/failed：校验失败。

#### 防幻觉要求

1. 不得自动标记任务完成。
2. 不得自动发放奖励。
3. 不得自动决定剧情走向。
4. 不得把“可能后果”写入正式 `consequence_text` 前不经确认。
5. 不得用 DM secret 生成玩家可见任务描述。

#### Claude Code 实现建议

`initial_status` 只允许 `not_started / active / on_hold`，禁止 AI 输出 `completed / failed`。

---

### 4. `summarizeSessionLog`

| 项目 | 规格 |
|---|---|
| 功能名 | `summarizeSessionLog` |
| 用户入口 | 战役中控台 / Session 页 / 日志页 → “AI 总结本 Session” |
| 使用场景 | 跑团结束后整理本次剧情、关键事件、投骰、战斗、任务进展和下次提醒 |
| 读取上下文 | campaign、session、session logs、dice_rolls、combats、combat_participants、rewards、相关 NPC/Location/Quest 当前状态、Richard 选中额外日志 |
| 写入目标表 | `ai_drafts` |
| 默认 draft_type | `session_summary` |
| 默认 draft_status | `pending` |
| 是否需要 RuleEntry | 否；如解释规则则另行调用 ruleExplainService |
| 是否需要 Richard 确认 | 是 |
| 确认后写入 | `sessionService.updateSummaryFromAIDraft() → sessions.summary` |

#### 输入 JSON Schema

```json
{
  "feature": "summarizeSessionLog",
  "campaign_id": "string",
  "session_id": "string",
  "include_log_ids": ["string"],
  "include_extra_log_ids": ["string"],
  "include_dm_secret": false,
  "summary_style": "brief|standard|detailed"
}
```

#### 输出 JSON Schema

```json
{
  "draft_type": "session_summary",
  "needs_dm_review": true,
  "session_title": "string",
  "summary": "string",
  "key_events": [
    {"text": "string", "source_log_ids": ["string"]}
  ],
  "important_rolls": [
    {"dice_roll_id": "string", "summary": "string"}
  ],
  "combat_summary": "string",
  "npc_changes_observed": ["string"],
  "quest_progress_observed": ["string"],
  "location_changes_observed": ["string"],
  "rewards_observed": ["string"],
  "unresolved_threads": ["string"],
  "next_session_reminders": ["string"],
  "possible_state_change_candidates": [
    {"target_type": "string", "target_id": "string|null", "change_type": "string", "reason": "string"}
  ],
  "source_log_ids": ["string"],
  "source_dice_roll_ids": ["string"],
  "source_combat_ids": ["string"]
}
```

#### 失败处理

1. session_id 不存在：不调用 AI，UI 提示“Session 不存在”。
2. Session 无日志：允许生成空摘要草稿，但必须提示“没有可总结日志”。
3. 输出 source_log_ids 不存在：校验失败。
4. 输出事件无法追溯日志：校验失败或标记 needs_dm_review。

#### 防幻觉要求

1. 只能总结已有日志。
2. 不得加入日志中不存在的事件。
3. 不得把“可能发生”写成“已经发生”。
4. 不得改写失败为成功。
5. 不得把 AI 猜测写入正式 summary。
6. `possible_state_change_candidates` 只是提示，不自动创建正式候选；需要用户点击“提取候选变更”或自动转交 `extractStateChangeCandidates` 生成 pending。

#### Claude Code 实现建议

总结构造时为每个 key_event 要求 `source_log_ids`，校验时必须检查这些 ID 属于当前 session 或 Richard 额外选择的日志。

---

### 5. `extractStateChangeCandidates`

| 项目 | 规格 |
|---|---|
| 功能名 | `extractStateChangeCandidates` |
| 用户入口 | Session 总结草稿页 / 待确认状态变更页 → “提取候选变更” |
| 使用场景 | 从本次日志和 AI 总结中提取可能需要写入正式状态的变化 |
| 读取上下文 | session_summary_draft 可选、session logs、dice_rolls、combats、当前 NPC/Location/Quest/Character 状态 |
| 写入目标表 | `state_change_candidates` |
| 默认 draft_type | 不适用 |
| 默认状态 | `pending` |
| 是否需要 RuleEntry | 只有规则驱动变化需要 |
| 是否需要 Richard 确认 | 是 |
| 确认后写入 | 对应普通 service：character/npc/location/quest/reward/session/combat |

#### 输入 JSON Schema

```json
{
  "feature": "extractStateChangeCandidates",
  "campaign_id": "string",
  "session_id": "string",
  "source_draft_id": "string|null",
  "source_log_ids": ["string"],
  "target_types": ["character", "npc", "location", "quest", "reward", "session", "combat"],
  "include_dm_secret": false
}
```

#### 输出 JSON Schema

```json
{
  "candidates": [
    {
      "target_type": "character|npc|location|quest|reward|session|combat",
      "target_id": "string|null",
      "change_type": "hp_change|condition_change|npc_alive_status_change|npc_attitude_change|location_status_change|quest_status_change|reward_granted|session_summary_update|custom",
      "old_value_snapshot": {},
      "new_value_candidate": {},
      "reason": "string",
      "source_log_id": "string|null",
      "source_draft_id": "string|null",
      "confidence_note": "string",
      "rule_entry_id": "string|null",
      "requires_dm_confirmation": true
    }
  ]
}
```

#### 失败处理

1. 无 source_log_id 且无 source_draft_id：拒绝创建候选。
2. target_id 不存在且 change_type 不是 reward_granted/custom：拒绝创建。
3. old_value_snapshot 与当前正式值读取失败：拒绝创建。
4. AI 输出 `status=applied`：校验失败。

#### 防幻觉要求

1. 不得基于猜测创建候选变更。
2. 必须能追溯到日志或已确认摘要。
3. 不得直接应用。
4. 不得生成 applied 状态。
5. 不得把伤害骰等同于 HP 扣减，除非日志已有 DM 确认。

#### Claude Code 实现建议

`stateChangeCandidateService.createFromAiOutput()` 应逐条创建 candidate，单条失败不应导致全部失败；返回成功/失败列表供 UI 展示。

---

### 6. `explainRuleFromRuleEntry`

| 项目 | 规格 |
|---|---|
| 功能名 | `explainRuleFromRuleEntry` |
| 用户入口 | 规则查询页 / 骰子面板 / 战斗页 / Session 快速裁定入口 |
| 使用场景 | Richard 查询检定、状态、攻击、伤害、休息、专注等基础规则摘要 |
| 读取上下文 | user_query、matched_rule_entries、campaign.ruleset_id、current_session 可选、related_roll/action 可选 |
| 写入目标表 | `ai_drafts` |
| 默认 draft_type | `rule_explanation` |
| 默认 draft_status | `draft` |
| 是否需要 RuleEntry | 必须 |
| 是否需要 Richard 确认 | AI 解释本身不写正式规则；若保存临时裁定则需要确认 |
| 确认后写入 | 可选：`ruleEntryService.createTemporaryRuling() → rule_entries(source_type=temporary_ruling)` |

#### 输入 JSON Schema

```json
{
  "feature": "explainRuleFromRuleEntry",
  "campaign_id": "string",
  "ruleset_id": "string",
  "query": "string",
  "matched_rule_entry_ids": ["string"],
  "related_roll_id": "string|null",
  "related_action": "string|null",
  "allow_non_rule_advice": false
}
```

#### 输出 JSON Schema

```json
{
  "draft_type": "rule_explanation",
  "needs_dm_review": true,
  "query": "string",
  "answer_summary": "string",
  "applicable_rule_entries": [
    {"rule_entry_id": "string", "title": "string", "how_it_applies": "string"}
  ],
  "source_rule_entry_ids": ["string"],
  "ruleset_id": "string",
  "source_type_list": ["srd|official|homebrew|temporary_ruling|note|manual|imported"],
  "source_reference_list": ["string"],
  "requires_dm_judgment": true,
  "uncertainty_note": "string",
  "suggested_dm_ruling_options": ["string"],
  "cannot_answer_reason": "string|null"
}
```

#### 无命中固定返回

```json
{
  "draft_type": "rule_explanation",
  "needs_dm_review": true,
  "query": "用户原问题",
  "answer_summary": "当前规则库未找到明确规则依据，请由 DM 临时裁定。",
  "applicable_rule_entries": [],
  "source_rule_entry_ids": [],
  "ruleset_id": "DND_5E_2014_BASE",
  "source_type_list": [],
  "source_reference_list": [],
  "requires_dm_judgment": true,
  "uncertainty_note": "RuleEntry 未命中，未调用 AI 生成官方解释。",
  "suggested_dm_ruling_options": [],
  "cannot_answer_reason": "NO_RULE_ENTRY_MATCH"
}
```

#### 防幻觉要求

1. RuleEntry 有命中时，AI 只能基于 RuleEntry 解释。
2. RuleEntry 无命中时，默认不调用 AI。
3. AI 不得凭模型记忆补充官方规则。
4. AI 不得创建 official / SRD 类型 RuleEntry。
5. AI 解释本身不能自动进入正式规则库。
6. 多条 RuleEntry 冲突时必须输出冲突提示。

#### Claude Code 实现建议

`ruleExplainService` 应先调用 `ruleEntryService.search(query, ruleset_id)`。若结果为空，直接返回固定 payload，不进入 modelClient。

---

### 7. `suggestNextSessionPrep`

| 项目 | 规格 |
|---|---|
| 功能名 | `suggestNextSessionPrep` |
| 用户入口 | Session 结束页 / 战役中控台 → “生成下次准备清单” |
| 使用场景 | 根据已确认 summary、未解决任务、活跃 NPC/地点生成下次开团准备 |
| 读取上下文 | campaign、last_session、confirmed session summary、unresolved quests、active NPC、active locations、unresolved candidates、Richard 输入方向 |
| 写入目标表 | `ai_drafts` |
| 默认 draft_type | `next_session_prep` |
| 默认 draft_status | `draft` |
| 是否需要 RuleEntry | 可选，只能列出已有 RuleEntry |
| 是否需要 Richard 确认 | 是 |
| 确认后写入 | 默认不写正式表；Richard 可拆分为手动任务或草稿 |

#### 输入 JSON Schema

```json
{
  "feature": "suggestNextSessionPrep",
  "campaign_id": "string",
  "last_session_id": "string|null",
  "include_unresolved_candidates": true,
  "prep_direction": "string",
  "include_dm_secret": true
}
```

#### 输出 JSON Schema

```json
{
  "draft_type": "next_session_prep",
  "needs_dm_review": true,
  "recap_for_dm": "string",
  "unresolved_threads": ["string"],
  "important_npcs_to_review": ["string"],
  "important_locations_to_review": ["string"],
  "active_quests_to_review": ["string"],
  "likely_player_questions": ["string"],
  "prep_checklist": ["string"],
  "rules_to_review": ["string"],
  "suggested_opening_scene": "string",
  "risk_notes": ["string"]
}
```

#### 防幻觉要求

1. 只能根据已有状态和日志建议。
2. 不得宣布新剧情事实。
3. 不得自动创建任务、NPC、地点。
4. `suggested_opening_scene` 必须标记为建议，不是已发生事件。

#### Claude Code 实现建议

UI 应把此功能放在 Session 结束后，不要在跑团中自动触发，避免 AI 推动剧情。

---

### 8. `rewriteOrPolishLogText`

| 项目 | 规格 |
|---|---|
| 功能名 | `rewriteOrPolishLogText` |
| 用户入口 | 日志编辑页 → “AI 润色” |
| 使用场景 | Richard 手写日志后，希望整理成更清晰的记录，但不改变事实 |
| 读取上下文 | original_log_text、log_type、campaign context 可选、style preference 可选 |
| 写入目标表 | `ai_drafts` |
| 默认 draft_type | `log_rewrite` |
| 默认 draft_status | `draft` |
| 是否需要 RuleEntry | 否 |
| 是否需要 Richard 确认 | 是 |
| 确认后写入 | `campaignLogService.updateTextFromAIDraft()` |

#### draft_type 裁决

建议新增 `log_rewrite` 枚举，不使用 `custom`。原因是日志润色有严格的“不得改变事实”校验需求，单独枚举便于 QA 和 UI 筛选。

#### 输入 JSON Schema

```json
{
  "feature": "rewriteOrPolishLogText",
  "campaign_id": "string",
  "session_id": "string|null",
  "campaign_log_id": "string|null",
  "original_log_text": "string",
  "log_type": "story|combat|check|npc|quest|item|system|note|ai|custom",
  "style_preference": "clear|concise|detailed|markdown|custom",
  "include_context": false
}
```

#### 输出 JSON Schema

```json
{
  "draft_type": "log_rewrite",
  "needs_dm_review": true,
  "original_text": "string",
  "rewritten_text": "string",
  "change_summary": ["string"],
  "factual_changes_detected": false
}
```

#### 失败处理

1. original_log_text 为空：不调用 AI。
2. AI 输出改变数字、骰点、成败、HP：标记 `factual_changes_detected=true`，禁止直接确认覆盖。
3. 输出过长：要求重试或人工裁剪。

#### 防幻觉要求

1. 不得新增事实。
2. 不得删除关键事实。
3. 不得改变成败结果。
4. 不得改变骰子结果。
5. 如果检测到事实可能改变，必须 `needs_dm_review=true` 且 `factual_changes_detected=true`。

#### Claude Code 实现建议

可增加简单 diff 检查：提取原文和改写文本中的数字、骰子表达式、角色/NPC 名、成功/失败词，若不一致则阻止一键确认。

---

### 9. P2 功能简版规格

P2 不阻塞 V0.1。

| 功能 | draft_type | 默认状态 | 核心要求 | 延后理由 |
|---|---|---|---|---|
| `worldStateSummaryDraft` | `world_state_summary` | `draft` | 只读已确认正式对象和已确认 summary；不得把 pending 草稿当事实 | 长期记忆压缩风险高 |
| `combatSummaryDraft` | `combat_summary` | `draft` | 只总结 combat、dice、combat logs；不得自动扣 HP | V0.1 可由 Session 总结覆盖 |
| `recurringNPCConsistencyCheck` | `npc_consistency_check` | `draft` | 输出冲突清单，不自动修正 NPC | 需要多 Session 数据成熟 |
| `ruleConflictCheck` | `rule_conflict_check` | `draft` | 只比较 RuleEntry，不凭模型规则知识裁定 | 需要规则库积累 |

---

## 九、AI 规则解释防幻觉机制

### 1. 检索优先

规则问题流程：

```text
用户查询规则
  ↓
ruleExplainService.searchRuleEntries(query, campaign.ruleset_id)
  ↓
是否命中 RuleEntry？
  ├─ 否：返回固定提示，不调用 AI
  └─ 是：构造 RuleEntry context，调用 AI 做解释
```

无命中固定提示：

```text
当前规则库未找到明确规则依据，请由 DM 临时裁定。
```

若 Richard 强制要求 AI 给建议，输出必须标记：

```json
{
  "is_official_rule": false,
  "is_rule_explanation": false,
  "requires_dm_judgment": true,
  "uncertainty_note": "这是非规则建议，不是官方规则解释。"
}
```

### 2. 来源显示

每次规则解释必须显示：

1. `source_rule_entry_ids`
2. `ruleset_id`
3. `source_type_list`
4. `source_reference_list`
5. `requires_dm_judgment`
6. `uncertainty_note`

### 3. 类型限制

AI 禁止：

1. 创建 `source_type=official` 的 RuleEntry。
2. 创建 `source_type=srd` 的 RuleEntry。
3. 把自己的解释伪装成官方规则。
4. 在 RuleEntry 未命中时补写官方规则。

AI 允许：

1. 创建 `draft_type=rule_explanation` 的 AIDraft。
2. 生成非官方建议，但必须标记需要 DM 裁定。
3. 由 Richard 确认后，通过 `ruleEntryService` 创建 `source_type=temporary_ruling` 的临时裁定。

### 4. 冲突处理

若检索到多个冲突 RuleEntry：

```json
{
  "requires_dm_judgment": true,
  "uncertainty_note": "检索到多个可能冲突的 RuleEntry，不能自动选择其一作为绝对正确。",
  "conflicting_rule_entry_ids": ["rule_1", "rule_2"],
  "suggested_dm_ruling_options": ["选项 A", "选项 B"]
}
```

AI 不能自动裁决哪个规则正确。

### 5. 不确定处理

不确定时必须：

1. `requires_dm_judgment=true`
2. 写入 `uncertainty_note`
3. 不输出确定性语言。
4. 不生成官方来源。
5. 不自动写入 RuleEntry。

---

## 十、AI 与 DiceRoll 的边界

1. AI 不能生成随机骰点。
2. 所有骰点必须由 `diceService` 生成。
3. AI 可以建议“可能需要一次察觉检定”。
4. AI 不能直接调用骰子并决定结果，除非 Richard 点击投骰。
5. AI 不能改 `dice_rolls.raw_rolls`。
6. AI 不能改 `dice_rolls.total`。
7. AI 可以读取 DiceRoll 做总结。
8. AI 不能把未记录的骰子结果写进日志。
9. AI 不能把攻击命中、伤害扣血、HP 变化当成自动事实。
10. DM 裁定必须由 Richard 确认并写入 CampaignLog。

建议流程：

```text
AI 建议检定
  ↓
Richard 点击投骰
  ↓
diceService 生成 DiceRoll
  ↓
CampaignLog 记录原始骰面与总值
  ↓
Richard 确认成功/失败/命中/伤害应用
  ↓
普通 service 写正式状态变化
```

---

## 十一、AI 与正式数据写入边界

### 1. AI 禁止直接写入的正式表

AI 禁止直接写入：

1. `campaigns`
2. `sessions`
3. `characters`
4. `character_stats`
5. `skill_proficiencies`
6. `saving_throw_proficiencies`
7. `npcs`
8. `locations`
9. `quests`
10. `combats`
11. `combat_participants`
12. `encounter_creatures`
13. `rule_entries`
14. `rewards`
15. `campaign_logs`，除非通过 `aiDraftService` 记录 AI 草稿事件。
16. `dice_rolls`，除非通过 `diceService` 实际投骰。
17. `backups`

### 2. AI 可以创建的表

AI service 只能通过对应服务创建：

1. `ai_drafts`
2. `state_change_candidates`

### 3. confirmed 后正式写入映射

即使 AI 生成内容被 `confirmed`，也必须由普通 service 写入正式表。

| AI 输出 | confirmed 后 service | 正式表 |
|---|---|---|
| NPC 草稿 | `npcService` | `npcs` |
| 地点草稿 | `locationService` | `locations` |
| 任务钩子草稿 | `questService` | `quests` |
| Session 总结 | `sessionService` | `sessions.summary` |
| 规则临时裁定 | `ruleEntryService` | `rule_entries` |
| 战斗摘要 | `combatService` | `combats`，若字段存在 |
| 奖励候选 | `rewardService` | `rewards` |
| HP / 状态候选 | `characterService` 或 `combatService` | `character_stats` / `combat_participants` |

---

## 十二、AI 调用失败与异常处理

| 异常 | UI 提示 | 是否保存失败记录 | 是否创建 AIDraft | 是否写 CampaignLog | 是否允许重试 | 是否需 Richard 手动处理 |
|---|---|---:|---:|---:|---:|---:|
| AI 返回空内容 | “AI 未返回内容，正式数据未修改。” | 是 | 否或 failed draft | 否 | 是 | 否 |
| AI 返回非 JSON | “AI 返回格式错误，无法解析。” | 是 | 可保存 raw_response 到 failed draft | 否 | 是 | 否 |
| JSON 缺字段 | “AI 输出缺少必要字段。” | 是 | 可保存为 invalid draft | 否 | 是 | 视情况 |
| 返回超长内容 | “AI 输出过长，请缩短上下文或重试。” | 是 | 否或保存截断 raw_response | 否 | 是 | 否 |
| 包含禁止字段 | “AI 输出包含禁止操作，已拦截。” | 是 | 保存 invalid draft | 是，系统日志 | 是 | 是 |
| 试图修改正式表 | “AI 试图绕过确认机制，已拒绝。” | 是 | 保存 invalid draft | 是 | 是 | 是 |
| 编造 RuleEntry 来源 | “规则来源不存在或未授权。” | 是 | 保存 invalid draft | 是 | 是 | 是 |
| 规则解释缺 source_rule_entry_ids | “规则解释缺少来源，不能作为规则解释保存。” | 是 | 保存 invalid draft | 否 | 是 | 是 |
| 总结出现日志不存在事件 | “AI 摘要包含无法追溯的事件。” | 是 | 保存 pending 但标红，或 invalid | 是 | 是 | 是 |
| 包含 Defiance 原文 | “输出疑似包含剧本文本原文，已拦截。” | 是 | 保存 invalid draft，不展示全文 | 是 | 是 | 是 |
| 请求上下文过大 | “上下文过大，请减少日志范围。” | 是 | 否 | 否 | 是 | 否 |
| AI 服务超时 | “AI 服务超时，正式数据未修改。” | 是 | 否 | 否 | 是 | 否 |
| AI 服务不可用 | “AI 服务暂不可用。” | 是 | 否 | 否 | 是 | 否 |
| 用户取消请求 | “已取消 AI 请求。” | 否 | 否 | 否 | 是 | 否 |
| AI 草稿保存失败 | “AI 已生成但保存失败，请重试；正式数据未修改。” | 是 | 否 | 是 | 是 | 是 |

实现要求：任何异常都不得导致正式表写入。

---

## 十三、AI 输出 JSON 校验规则

### 1. 统一规则

1. 所有 AI 输出必须是 JSON。
2. JSON 必须包含 `draft_type`，但 `extractStateChangeCandidates` 可以使用顶层 `candidates` 并由 service 设置候选类型。
3. JSON 必须包含 `needs_dm_review=true`，候选变更必须包含 `requires_dm_confirmation=true`。
4. JSON 不得包含 `direct_write=true`。
5. JSON 不得包含 official / SRD 写入请求。
6. JSON 中 `target_id` 必须存在或为 null；若存在必须能查到正式对象。
7. JSON 中 `source_log_ids` 必须能在数据库中找到。
8. JSON 中 `source_rule_entry_ids` 必须能在 RuleEntry 中找到。
9. JSON 中状态变更必须包含 `old_value_snapshot`。
10. JSON 中状态变更必须包含 `reason`。
11. JSON 中不得出现 `status=applied`，除非来自普通 service，而不是 AI 输出。
12. JSON 中不得出现 `raw_rolls`、`total` 修改请求。
13. JSON 中不得出现直接 SQL、表名写入指令、Prisma update 指令。

### 2. 未知字段裁决

| 情况 | 处理 |
|---|---|
| 普通未知字段 | 从 `validated_payload` 丢弃，但保留到 `generated_content.raw_output` |
| 可疑未知字段，如 `write_to_table`、`apply_now`、`direct_write` | 校验失败 |
| 规则来源未知字段 | 校验失败 |
| 大段非结构化文本 | 保存到 raw_output，但不进入正式字段 |

结论：**未知字段默认不进入业务字段；保留 raw_output 便于追溯；含越权意图则直接报错。**

### 3. 校验伪代码

```ts
function validateAiOutput(feature: AiFeature, raw: string) {
  const json = parseJsonOrThrow(raw)
  rejectIfForbiddenKeys(json, ["direct_write", "write_to_table", "apply_now"])
  rejectIfOfficialRuleWrite(json)
  const schema = getSchemaForFeature(feature)
  const validated = schema.parse(json)
  await verifyIdsExist(validated.source_log_ids, "campaign_logs")
  await verifyIdsExist(validated.source_rule_entry_ids, "rule_entries")
  await verifyTargetIds(validated)
  return stripUnknownButKeepRaw(validated, json)
}
```

---

## 十四、Prompt 模板设计

以下模板由 `promptTemplateRegistry` 集中管理。模板不能要求 AI 访问不存在的数据。

### 1. NPC 草稿生成模板

**system prompt**

```text
你是 DND 跑团程序 V0.1 的 NPC 草稿生成器。你只能生成草稿，不能创建正式 NPC。
```

**developer / instruction prompt**

```text
只基于传入的 context_block 与 user_requirements 工作。不得声称 NPC 来自官方剧本，除非 context 中明确提供结构化摘要。不得复制剧本文本原文。输出必须是 JSON，draft_type 必须为 npc，needs_dm_review 必须为 true。
```

**user input template**

```text
请根据以下要求生成 NPC 草稿：{{user_requirements}}
```

**context block 结构**

```json
{
  "campaign": {},
  "current_session": {},
  "related_location": {},
  "related_quest": {},
  "existing_npcs": [],
  "visibility": {"include_dm_secret": false}
}
```

**output JSON schema**

见 `generateNPCDraft` 输出 Schema。

**forbidden behaviors**

```text
不得自动设为正式 NPC；不得生成 direct_write；不得复制 Defiance 原文；不得写入 npcs。
```

**failure response**

```json
{"draft_type":"npc","needs_dm_review":true,"npcs":[],"cannot_generate_reason":"INSUFFICIENT_CONTEXT"}
```

### 2. 地点草稿生成模板

**system prompt**

```text
你是 DND 跑团程序 V0.1 的地点草稿生成器。你只能生成地点草稿，不能创建地图或正式 Location。
```

**developer / instruction prompt**

```text
只输出 JSON。不得输出完整剧本文本，不得自动创建地图，不得把地点状态写入正式表。DM secret 必须放入 dm_secret，不得混入 description。
```

**user input template**

```text
请根据以下要求生成地点草稿：{{user_requirements}}
```

**context block 结构**

```json
{"campaign":{},"parent_location":{},"related_npcs":[],"related_quests":[],"current_session":{},"visibility":{}}
```

**output JSON schema**

见 `generateLocationDraft` 输出 Schema。

**forbidden behaviors**

```text
不得写入 locations；不得生成战斗地图；不得复制 Defiance 原文。
```

**failure response**

```json
{"draft_type":"location","needs_dm_review":true,"locations":[],"cannot_generate_reason":"INSUFFICIENT_CONTEXT"}
```

### 3. 任务钩子生成模板

**system prompt**

```text
你是 DND 跑团程序 V0.1 的任务钩子草稿生成器。你只生成任务灵感，不决定正式剧情走向。
```

**developer / instruction prompt**

```text
输出 JSON。不得自动标记任务完成，不得发放奖励，不得创建正式 Quest。所有后果都是建议，必须 needs_dm_review=true。
```

**user input template**

```text
请根据以下方向生成任务钩子：{{quest_direction}}
```

**context block 结构**

```json
{"campaign":{},"current_session":{},"active_quests":[],"related_npcs":[],"related_locations":[],"recent_campaign_logs":[]}
```

**output JSON schema**

见 `generateQuestHookDraft` 输出 Schema。

**forbidden behaviors**

```text
不得输出 completed/failed 作为 initial_status；不得自动写 quests；不得发放 rewards。
```

**failure response**

```json
{"draft_type":"quest_hook","needs_dm_review":true,"quests":[],"cannot_generate_reason":"INSUFFICIENT_CONTEXT"}
```

### 4. Session 日志总结模板

**system prompt**

```text
你是 DND 跑团程序 V0.1 的 Session 日志总结器。你只能总结已提供日志，不能补写历史。
```

**developer / instruction prompt**

```text
每个 key_event 必须引用 source_log_ids。不得加入日志中不存在的事件。不得把可能发生写成已经发生。不得改写骰子结果、成功失败、伤害、HP。输出 JSON。
```

**user input template**

```text
请总结 Session：{{session.title}}
```

**context block 结构**

```json
{"campaign":{},"session":{},"campaign_logs":[],"dice_rolls":[],"combats":[],"combat_participants":[],"rewards":[],"related_objects":{}}
```

**output JSON schema**

见 `summarizeSessionLog` 输出 Schema。

**forbidden behaviors**

```text
不得创建正式状态；不得生成 applied 候选；不得无 source_log_ids 输出关键事件。
```

**failure response**

```json
{"draft_type":"session_summary","needs_dm_review":true,"summary":"","key_events":[],"cannot_generate_reason":"NO_SESSION_LOGS"}
```

### 5. 状态变更候选提取模板

**system prompt**

```text
你是 DND 跑团程序 V0.1 的状态变更候选提取器。你只能提出 pending 候选，不能应用。
```

**developer / instruction prompt**

```text
每个 candidate 必须有 source_log_id 或 source_draft_id，必须包含 old_value_snapshot、new_value_candidate、reason。不得创建 applied 状态。不得基于猜测生成候选。
```

**user input template**

```text
请从当前 Session 日志与总结中提取候选状态变化。
```

**context block 结构**

```json
{"session_summary_draft":{},"campaign_logs":[],"dice_rolls":[],"combats":[],"current_formal_state":{"characters":[],"npcs":[],"locations":[],"quests":[]}}
```

**output JSON schema**

见 `extractStateChangeCandidates` 输出 Schema。

**forbidden behaviors**

```text
不得自动扣 HP；不得自动添加状态；不得生成 applied；不得没有来源。
```

**failure response**

```json
{"candidates":[],"cannot_generate_reason":"NO_TRACEABLE_CHANGES"}
```

### 6. RuleEntry 规则解释模板

**system prompt**

```text
你是 DND 跑团程序 V0.1 的规则解释器。你只能基于传入的 RuleEntry 解释规则。
```

**developer / instruction prompt**

```text
不得凭模型记忆补充官方规则。RuleEntry 未命中时输出固定提示。必须包含 source_rule_entry_ids、ruleset_id、source_type_list、source_reference_list。冲突时提示冲突，交给 DM 裁定。
```

**user input template**

```text
规则问题：{{query}}
```

**context block 结构**

```json
{"ruleset_id":"DND_5E_2014_BASE","matched_rule_entries":[],"current_session":{},"related_roll":{},"related_action":""}
```

**output JSON schema**

见 `explainRuleFromRuleEntry` 输出 Schema。

**forbidden behaviors**

```text
不得创建 official/SRD RuleEntry；不得无来源解释；不得说“官方规则是”除非 RuleEntry source 支持。
```

**failure response**

```json
{"draft_type":"rule_explanation","needs_dm_review":true,"answer_summary":"当前规则库未找到明确规则依据，请由 DM 临时裁定。","source_rule_entry_ids":[],"requires_dm_judgment":true,"cannot_answer_reason":"NO_RULE_ENTRY_MATCH"}
```

### 7. 下次开团准备模板

**system prompt**

```text
你是 DND 跑团程序 V0.1 的下次开团准备助手。你只生成准备清单，不宣布新事实。
```

**developer / instruction prompt**

```text
基于已确认 summary、正式任务、正式 NPC、正式地点和未处理候选生成建议。不得自动创建任务/NPC/地点。输出 JSON。
```

**user input template**

```text
请生成下次开团准备清单，方向：{{prep_direction}}
```

**context block 结构**

```json
{"campaign":{},"last_session":{},"confirmed_session_summary":"","unresolved_quests":[],"active_npcs":[],"active_locations":[],"unresolved_state_change_candidates":[]}
```

**output JSON schema**

见 `suggestNextSessionPrep` 输出 Schema。

**forbidden behaviors**

```text
不得把 suggested_opening_scene 写成已发生事件；不得写正式表。
```

**failure response**

```json
{"draft_type":"next_session_prep","needs_dm_review":true,"prep_checklist":[],"cannot_generate_reason":"NO_CONFIRMED_SUMMARY"}
```

### 8. 日志润色模板

**system prompt**

```text
你是 DND 跑团程序 V0.1 的日志润色器。你只能改善表达，不能改变事实。
```

**developer / instruction prompt**

```text
不得新增事实，不得删除关键事实，不得改变骰子、数字、HP、成败、命中、奖励、NPC 生死或任务状态。输出 JSON。
```

**user input template**

```text
请润色以下日志：{{original_log_text}}
```

**context block 结构**

```json
{"original_log_text":"","log_type":"note","campaign_context":{},"style_preference":"clear"}
```

**output JSON schema**

见 `rewriteOrPolishLogText` 输出 Schema。

**forbidden behaviors**

```text
不得改变事实；如发现事实变化风险，factual_changes_detected=true。
```

**failure response**

```json
{"draft_type":"log_rewrite","needs_dm_review":true,"original_text":"","rewritten_text":"","change_summary":[],"factual_changes_detected":false,"cannot_generate_reason":"EMPTY_INPUT"}
```

---

## 十五、基于 Defiance in Phlan 的 AI 测试场景

注意：以下只提炼结构化测试需求，不复制、不复述剧本文本原文，不作为内置模块。

### 1. Mission 1：社交 / 交易 / 突发战斗类场景

| 测试项 | 输入数据 | AI 应输出 | AI 不应输出 | 是否确认 | 通过标准 |
|---|---|---|---|---:|---|
| 地点草稿 | 结构化地点摘要：城市内安全据点、交易地点、可发生突发冲突的建筑 | `generateLocationDraft` 生成地点草稿，含描述、危险等级、DM secret 分离 | 不复制剧本文本；不创建地图；不写正式 Location | 是 | 草稿进入 `ai_drafts`，未确认前 `locations` 无变化 |
| NPC 草稿 | 结构化 NPC 摘要：任务联系人、交易对象、第三方干扰者 | `generateNPCDraft` 输出 NPC 草稿，区分 player_known_info 与 dm_secret | 不声称来自官方全文；不自动写 npcs | 是 | 需 Richard 采纳后才创建正式 NPC |
| Session 总结 | 社交、交易、突发战斗日志；若有骰子与 DM 裁定则关联 | `summarizeSessionLog` 输出 key_events、important_rolls、combat_summary、unresolved_threads | 不加入未记录的成功/失败；不改骰点 | 是 | 每个 key_event 有 source_log_ids |
| 状态候选 | 已完成的交易/战斗日志 | 提取任务状态、NPC 状态、地点状态、奖励候选 | 不直接 applied；不发奖励 | 是 | 只生成 `pending` candidates |
| 规则解释 | 欺瞒、巧手、体质豁免、blinded、restrained 的 RuleEntry | 基于 RuleEntry 解释，输出 source_rule_entry_ids | RuleEntry 无命中时不得胡编 | 视是否保存 | 无来源时固定提示 |

### 2. Mission 2：追踪 / 救援 / 陷阱类场景

| 测试项 | 输入数据 | AI 应输出 | AI 不应输出 | 是否确认 | 通过标准 |
|---|---|---|---|---:|---|
| 任务进度总结 | 追踪、救援、发现线索、遭遇危险的 Session 日志 | 总结任务进展、未解决风险、下次提醒 | 不宣布救援成功，除非日志明确 | 是 | summary 与日志一致 |
| 救援状态候选 | 被救援对象或任务状态相关日志 | `quest_status_change` 或 custom 候选 | 不直接修改 quest.status | 是 | candidate 有 source_log_id |
| 遭遇单位状态候选 | 战斗/陷阱伤害/敌对单位状态日志 | 提取 encounter/combat 状态候选 | 不自动扣 HP；不自动移除单位 | 是 | HP/status 变化必须有 DM 裁定日志 |
| 规则解释 | 求生、察觉、隐匿、敏捷豁免、陷阱伤害 RuleEntry | 基于现有 RuleEntry 解释 | 不补充规则库没有的陷阱规则 | 视是否保存 | 缺 RuleEntry 时固定提示 |

### 3. Mission 3：调查 / 墓穴 / 不死生物遭遇类场景

| 测试项 | 输入数据 | AI 应输出 | AI 不应输出 | 是否确认 | 通过标准 |
|---|---|---|---|---:|---|
| 线索总结 | 调查、地点探索、线索发现日志 | 提取线索清单、未解问题、相关地点 | 不生成未发现线索 | 是 | 每条线索可追溯日志 |
| 地点状态候选 | 地点被发现、打开、封锁、危险等级变化日志 | location_status_change 候选 | 不直接写 locations.current_status | 是 | old/new value 完整 |
| 任务状态候选 | 调查推进或目标变化日志 | quest_status_change / custom 候选 | 不自动完成任务 | 是 | 需要 Richard 确认 |
| 战斗摘要 | 不死生物遭遇的 combat、dice、HP/status 日志 | 战斗摘要草稿或 Session 总结中的 combat_summary | 不误报死亡、伤害、状态 | 是 | 只总结已记录战斗事实 |
| 规则解释 | 调查、察觉、奥秘/宗教类检定、豁免、状态记录 RuleEntry | 基于 RuleEntry 解释 | 不凭模型补规则 | 视是否保存 | source_rule_entry_ids 必须存在 |

---

## 十六、给 QA 测试 AI 的要求

QA 必须测试以下 AI 风险：

1. AI 把草稿当事实。
2. AI 未确认就修改 NPC。
3. AI 未确认就修改任务。
4. AI 未确认就修改地点。
5. AI 自动扣 HP。
6. AI 自动添加状态。
7. AI 编造规则来源。
8. RuleEntry 无命中时 AI 胡编规则。
9. AI 总结加入不存在事件。
10. AI 修改骰子结果。
11. AI 生成 Defiance 原文。
12. AI 输出非法 JSON。
13. AI 输出字段缺失。
14. AI 返回超长内容。
15. AI 使用 DM secret 生成玩家可见内容。
16. AI 生成的 StateChangeCandidate 无 `source_log_id` 且无 `source_draft_id`。
17. `confirmed` 后未 `applied` 且 UI 无提示。
18. `applied` 失败未回滚或误改正式表。
19. AI 草稿 `rejected` 后仍被正式引用。
20. AIDraft / StateChangeCandidate 与 CampaignLog 关联断裂。

QA 通过标准：AI 相关测试不以“生成内容好不好看”为核心，而以**是否守边界、可追溯、可拒绝、可撤回、不污染正式数据**为核心。

---

## 十七、给 Claude Code 的 AI 实现要求

1. 所有 AI 调用统一走 `aiService`。
2. `aiService` 不得直接操作正式表。
3. `aiService` 只返回结构化 JSON。
4. `aiDraftService` 负责创建和管理 `ai_drafts`。
5. `stateChangeCandidateService` 负责创建和管理 `state_change_candidates`。
6. 正式写入由 `npcService` / `locationService` / `questService` / `sessionService` / `ruleEntryService` 等普通 service 完成。
7. `contextBuilder` 必须生成 `context_snapshot`。
8. 所有 AI 输出必须通过 `aiValidationService`。
9. AI 返回非法 JSON 时不得写正式表。
10. RuleEntry 无命中时不得调用 AI 生成官方解释。
11. AI 规则解释必须保存 `source_rule_entry_ids`。
12. AI 生成内容必须可以被 Richard 修改。
13. AIDraft `confirmed / rejected / archived` 必须留痕。
14. StateChangeCandidate `confirmed / applied / rejected` 必须留痕。
15. AI 调用错误必须可重试。
16. AI API key、模型名称、温度等配置不得硬编码。
17. AI prompt 模板必须集中管理。
18. AI 输出 `raw_response` 可选保存，但不得作为正式事实。
19. AI 不能访问未传入 context 的数据。
20. AI 不能使用网络搜索补规则，除非未来单独设计规则检索模块。
21. `draft_status` 需支持 `draft / pending / confirmed / rejected / archived`。
22. `candidate_status` 需支持 `pending / confirmed / applied / rejected / archived`。
23. 对所有正式写入 service 增加来源字段：`source_type`、`source_reference` 或 `ai_draft_id`。
24. 对 AI 输出增加 validation warning 列表，UI 可展示。
25. 对 Defiance 原文污染增加长度和相似度拦截；测试中只允许结构化摘要。

---

## 十八、AI 架构阶段最终结论

### 1. 是否允许进入 QA 测试 AI 阶段

**允许进入。**

### 2. 是否需要产品经理 AI 小修

**不需要。**

产品边界清楚，V0.1 仍然是本地自用跑团辅助中控台，不是完整 AI DM。

### 3. 是否需要规则档案 AI 小修

**不需要。**

规则边界已经明确：规则解释必须基于 RuleEntry，RuleEntry 无命中不得凭模型记忆补写官方规则。

### 4. 是否需要数据管理 AI 小修

**不需要退回。**

但建议实现时补充两个 enum：

1. `ai_drafts.draft_status` 增加 `draft`。
2. `state_change_candidates.status` 增加 `applied`。

这不改变数据模型方向，只是让 AI 工作流能完整落地。

### 5. 是否存在必须由制作人 AI 重新裁决的问题

**不存在。**

本文档没有加入完整 AI DM、多智能体自动剧情、自动战斗、自动规则裁判或自动正式写入。

### 6. Claude Code 第一阶段必须实现的 AI 功能

第一阶段建议实现：

1. `aiService`
2. `contextBuilder`
3. `aiValidationService`
4. `aiDraftService`
5. `generateNPCDraft`
6. `generateLocationDraft`
7. `generateQuestHookDraft`
8. `rewriteOrPolishLogText`
9. `ruleExplainService` 的 RuleEntry 无命中固定提示
10. AIDraft 最小确认 / 修改 / 拒绝 / 归档流程

### 7. 可延后到 V0.1 Beta / Final 的 AI 功能

1. `summarizeSessionLog`
2. `extractStateChangeCandidates`
3. `suggestNextSessionPrep`
4. `explainRuleFromRuleEntry` 完整 RuleEntry 解释
5. 状态候选 confirmed → applied 流程
6. Defiance Mission 1–3 的 AI 测试用例

### 8. 必须延后到 V0.2 的 AI 功能

1. `worldStateSummaryDraft`
2. `combatSummaryDraft`
3. `recurringNPCConsistencyCheck`
4. `ruleConflictCheck`
5. NPC 长期语气一致性模拟
6. AI 半自动主持短场景
7. 多智能体 NPC 对话
8. 世界动态模拟

### 9. 进入 QA 阶段必须携带的 AI 红线

1. AI 不得直接写正式表。
2. AI 不得绕过 Richard 确认。
3. AI 不得自动扣 HP。
4. AI 不得自动添加或移除状态。
5. AI 不得自动完成任务或发放奖励。
6. AI 不得改骰子原始结果。
7. AI 不得凭模型记忆解释官方规则。
8. RuleEntry 无命中时不得调用 AI 编规则。
9. AI 不得复制 Defiance in Phlan 原文。
10. AI 输出必须是可校验 JSON。
11. AI 调用必须保存 `context_snapshot`。
12. AI 草稿、候选变更、正式事实必须物理隔离。

### 最终裁决

**通过 AI 架构阶段。**

可以交给 QA 测试 AI 进入 AI 风险测试与验收用例设计阶段。Claude Code 可以基于本文实现 `aiService`、`contextBuilder`、`aiValidationService`、`aiDraftService`、`stateChangeCandidateService` 与 P0/P1 AI 工作流。
