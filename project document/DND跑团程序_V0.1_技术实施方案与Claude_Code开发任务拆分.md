# DND跑团程序 V0.1 技术实施方案与 Claude Code 开发任务拆分

文档版本：0.1.0-cto-implementation  
适用版本：DND跑团程序 V0.1 Alpha / Beta / Final  
输出角色：CTO AI  
项目所有者：Richard  
目标执行对象：Claude Code  
生成日期：2026-06-03  

> 本文档是 CTO 技术实施审查产物。它不重新裁决产品范围，不扩张 V0.1，不加入多人在线、账号系统、云同步、完整 VTT、完整 AI DM、完整规则引擎、完整怪物库或完整法术库。Defiance in Phlan 只用于结构化测试样例，不复制原文，不内置剧本库。

---

## 一、CTO 总判断

### 1. 当前文档是否足以进入 Claude Code 开发执行阶段

**结论：足以进入 Claude Code Alpha 开发执行阶段。**

现有文件已经覆盖开发所需的关键输入：

1. 产品定位已经冻结：Richard 自用、本地优先、单用户优先、AI 受控的 DND 跑团辅助中控台。
2. PRD 已定义 P0 / P1 / P2 / P3、页面、字段、按钮、成功/失败状态、是否写入 CampaignLog、是否需要 DM 确认。
3. PRD 补丁已明确 Alpha / Beta / Final 发布门槛。
4. Session 已补为 P0 实体。
5. Encounter Creature 已拆分为 P1 手动录入基础实体与 P2 模板库。
6. 规则边界已明确：DND 5e 2014 / SRD 5.1 结构基线，AI 不能编造规则。
7. 数据模型已明确：Schema v0.1.0 一次性建立 P0 + P1 表，Alpha UI/API 只实现 P0 最小闭环。
8. AI 架构已明确：AI 只能写入 `ai_drafts` 与 `state_change_candidates`，不能直接写正式表。
9. QA 已明确阻断项：AI 污染正式数据、DiceRoll 不可复盘、导入破坏旧库、软删除导致日志断裂，均为发布阻断。

### 2. 是否需要退回其他部门

| 部门 | CTO 判断 | 原因 |
|---|---|---|
| 产品经理 AI | 不退回 | PRD 与修订补丁足以支撑工程拆分。 |
| 规则档案 AI | 不退回 | 规则边界足够清楚，已阻断完整规则引擎膨胀。 |
| 数据管理 AI | 不退回 | 数据模型和补丁已给出 P0+P1 建表、P2 延后、AI 草稿隔离、DiceRoll 补充字段。 |
| AI 架构 AI | 不退回 | AI service、contextBuilder、validation、草稿与候选机制已足够落地。 |
| QA AI | 不退回 | QA 红线清楚，可直接转为测试任务。 |

### 3. 最大技术风险

**最大技术风险：正式战役数据被不可追溯地污染。**

污染路径主要有四条：

1. AI 草稿或状态候选未确认就进入正式表。
2. CampaignLog 与当前状态混用，导致日志像状态、状态无日志。
3. DiceRoll 只保存 total，不保存 raw_rolls / selected_roll / modifier_breakdown / dm_ruling。
4. 导入、恢复、软删除、批量操作没有备份与回滚，导致旧库被破坏。

CTO 处置原则：

```text
正式状态必须由普通 service 写入。
AI 只产出草稿或候选。
DiceRoll 创建后核心字段不可变。
导入/恢复/批量删除前必须备份。
CampaignLog 必须保存对象快照。
```

### 4. 是否允许生成 Claude Code 第一轮开发任务单

**允许。**

第一轮只做：

```text
Phase 0：项目初始化
Phase 1：Schema 与基础数据层
Phase 2：Alpha 核心闭环
```

不让 Claude Code 一次性做 Beta / Final。

### 5. 第一轮应该做到 Alpha、Beta 还是只做项目骨架

**第一轮做到 Alpha 核心闭环，不只做项目骨架。**

原因：只做骨架无法验证最重要的数据链路。第一轮必须至少跑通：

```text
建 Campaign
建 Session
建 Character
建 NPC / Location / Quest 最小资料
投骰
投骰写入 CampaignLog
手动日志
AI Draft 最小确认 / 拒绝
JSON 基础导出
手动备份
关闭重开数据仍在
```

### CTO 裁决

**允许进入 Claude Code Alpha 开发。**

---

## 二、推荐技术栈裁决

### 1. 最终推荐技术栈

| 层级 | 技术选择 | 裁决 |
|---|---|---|
| 前端 | React + Vite + TypeScript | 使用 |
| UI 样式 | Tailwind CSS | 使用，但不追求复杂视觉 |
| 前端状态 | Zustand | 使用，优先于复杂全局状态方案 |
| 后端 | Node.js + Fastify + TypeScript | 使用 Fastify |
| 数据库 | SQLite | 使用 |
| ORM | Prisma | 使用 |
| AI | aiService + promptTemplateRegistry + aiValidationService | 使用统一封装 |
| 导出 | JSON Export + Markdown Session Export | 使用 |
| 测试 | Vitest + Supertest/light-my-request + Playwright 可选 | 使用 Vitest；Playwright 从 Alpha Smoke 起 |
| 包管理 | pnpm workspace | 使用 |
| 本地配置 | `.env` + `.env.example` | 使用 |
| 打包 | V0.1 先本地 Web App | 不先做桌面壳 |

### 2. 为什么选这个栈

1. **React + Vite + TypeScript**：开发速度快，结构清楚，适合 Claude Code 生成和维护。
2. **Fastify**：比 Express 更适合 TypeScript 和 schema validation，路由性能不是关键，但工程约束更好。
3. **SQLite + Prisma**：本地文件数据库，备份、迁移、导出简单；Prisma schema 能让 P0+P1 表结构清晰。
4. **Zustand**：比 Redux 更轻，适合本地单用户工具。
5. **Vitest**：与 Vite/TS 生态一致，适合 dice parser、service、AI validation 测试。
6. **Playwright 可选但建议保留**：Alpha smoke 和 Final E2E 需要验证关闭重开、创建数据、导出等流程。

### 3. 为什么不选更复杂的栈

| 复杂方案 | 不选原因 |
|---|---|
| Next.js 全栈 | 当前不需要 SSR、路由约定、云部署复杂性。 |
| NestJS | 架构较重，V0.1 不需要完整企业级模块系统。 |
| PostgreSQL | 本地自用阶段过重，备份迁移不如 SQLite 简单。 |
| 微服务 | 完全不需要，反而破坏本地优先。 |
| GraphQL | 增加 schema/API 双重复杂度，REST 足够。 |
| Electron / Tauri 首发 | 桌面壳会提前引入打包、文件权限、更新机制等问题。 |
| Docker 首发 | 自用本地工具不需要容器化启动门槛。 |

### 4. 是否建议做 Electron / Tauri 桌面壳

**V0.1 不建议首发桌面壳。**

建议顺序：

```text
先做本地 Web App → Alpha 数据链路稳定 → Beta/Final 后再评估 Tauri
```

理由：桌面壳不是 V0.1 信任核心。当前核心是数据模型、日志、骰子、AI 隔离、导入导出、备份。

### 5. V0.1 是否先做本地 Web App，再考虑桌面打包

**是。**

本地 Web App 运行方式：

```text
pnpm install
pnpm db:migrate
pnpm dev
```

默认监听：

```text
web: http://localhost:5173
api: http://localhost:3001
sqlite: ./data/dnd-v0.1.sqlite
```

### 6. 是否需要 Docker

**V0.1 不需要。**

最多保留 `docker` 为后期部署研究，不进入 Alpha / Beta 任务。

### 7. 是否需要账号系统

**不需要。**

Richard 自用、本地单用户，不做 login、role、permission、OAuth。

### 8. 是否需要云端数据库

**不需要。**

SQLite 本地数据库是 V0.1 正解。

### 9. 是否需要微服务

**不需要。**

V0.1 必须是单体应用：

```text
Web UI + 本地 API Server + SQLite
```

---

## 三、总体架构设计

### 1. 主业务写入链路

```text
UI
 ↓
API routes
 ↓
Service layer
 ↓
Prisma data access
 ↓
SQLite local database
```

### 2. AI 链路

```text
UI
 ↓
Feature service
 ↓
contextBuilder
 ↓
aiService
 ↓
aiValidationService
 ↓
aiDraftService / stateChangeCandidateService
 ↓
Richard confirm / edit / reject
 ↓
普通 service 写正式表
 ↓
CampaignLog 写审计日志
```

### 3. 导入导出与备份链路

```text
UI
 ↓
Import / Export API
 ↓
importExportService
 ├─ export: Prisma read → sanitize → JSON / Markdown file
 └─ import: backupService → validate → idMapping → transaction write
 ↓
backupService
 ↓
/data/exports 或 /data/backups
```

### 4. Test 层

```text
Unit Tests
 ├─ dice parser
 ├─ ability/proficiency calculation
 ├─ AI JSON validation
 └─ import/export validation

Service Tests
 ├─ campaign/session/character/dice/log
 ├─ aiDraft/stateChangeCandidate
 └─ backup/importExport

Database Tests
 ├─ Prisma relation
 ├─ migration
 └─ soft delete reference

E2E Tests
 ├─ Alpha smoke
 ├─ Beta Defiance structured flow
 └─ Final export/import/restart
```

### 5. 架构硬约束

1. 前端组件不能直接操作数据库。
2. 前端组件不能包含核心业务规则。
3. 随机骰点只能由 `diceService` 生成。
4. `aiService` 不直接写正式表。
5. `aiService` 不直接调用 `characterService.patchHp`、`questService.complete` 等正式状态写入。
6. 所有状态变更必须可追溯到 service 方法与 CampaignLog。
7. 所有导入、恢复、批量删除前必须调用 `backupService`。
8. 所有 JSON 导出必须包含 `appVersion`、`schemaVersion`、`exportedAt`。

---

## 四、项目目录结构

### 1. 目录树

```text
dnd-runner-v0.1/
  package.json
  pnpm-workspace.yaml
  tsconfig.base.json
  .env.example
  .gitignore
  README.md

  apps/
    web/
      package.json
      index.html
      vite.config.ts
      tsconfig.json
      src/
        main.tsx
        app/
          App.tsx
          routes.tsx
          appStore.ts
        pages/
          CampaignsPage.tsx
          CampaignDashboardPage.tsx
          PartyCharactersPage.tsx
          WorldDatabasePage.tsx
          DiceChecksPage.tsx
          CombatPage.tsx
          LogsReviewPage.tsx
          RulesAiDraftsPage.tsx
        components/
          layout/
          forms/
          dice/
          logs/
          ai/
          common/
        api/
          httpClient.ts
          campaignApi.ts
          sessionApi.ts
          characterApi.ts
          worldApi.ts
          diceApi.ts
          logApi.ts
          aiApi.ts
          importExportApi.ts
        types/
          api.ts
          domain.ts
        utils/
          formatters.ts
          validators.ts
        tests/
          e2e/
          component/

  server/
    package.json
    tsconfig.json
    src/
      app.ts
      server.ts
      config/
        appConfig.ts
        aiConfig.ts
        paths.ts
      routes/
        index.ts
        campaignRoutes.ts
        sessionRoutes.ts
        characterRoutes.ts
        npcRoutes.ts
        locationRoutes.ts
        questRoutes.ts
        diceRoutes.ts
        campaignLogRoutes.ts
        combatRoutes.ts
        encounterCreatureRoutes.ts
        ruleEntryRoutes.ts
        aiRoutes.ts
        importExportRoutes.ts
        backupRoutes.ts
      services/
        campaignService.ts
        sessionService.ts
        characterService.ts
        npcService.ts
        locationService.ts
        questService.ts
        diceService.ts
        campaignLogService.ts
        combatService.ts
        encounterCreatureService.ts
        ruleEntryService.ts
        aiDraftService.ts
        stateChangeCandidateService.ts
        rewardService.ts
        importExportService.ts
        backupService.ts
        markdownExportService.ts
      ai/
        aiService.ts
        aiModelClient.ts
        aiValidationService.ts
        contextBuilder.ts
        promptTemplateRegistry.ts
        prompts/
          npcDraft.md
          locationDraft.md
          questHookDraft.md
          sessionSummary.md
          stateChangeCandidates.md
          ruleExplain.md
          logRewrite.md
          nextSessionPrep.md
        schemas/
          npcDraft.schema.json
          locationDraft.schema.json
          questHookDraft.schema.json
          sessionSummary.schema.json
          stateChangeCandidates.schema.json
          ruleExplain.schema.json
          logRewrite.schema.json
          nextSessionPrep.schema.json
      db/
        prismaClient.ts
        transactions.ts
        seedHelpers.ts
      import-export/
        exportSchema.ts
        importValidator.ts
        idMapper.ts
        sanitizers.ts
      backup/
        backupFileService.ts
        backupRetention.ts
      domain/
        enums.ts
        errors.ts
        result.ts
      tests/
        unit/
        service/
        database/
        ai-mock/

  prisma/
    schema.prisma
    seed.ts
    migrations/

  data/
    dnd-v0.1.sqlite
    exports/
    backups/
    temp/

  docs/
    engineering/
      architecture.md
      api.md
      schema-versioning.md
      ai-boundaries.md
      qa-checklist.md
    product-inputs/
      README.md

  scripts/
    dev.sh
    migrate.sh
    seed.sh
    backup.sh
    export-sample.sh
```

### 2. 目录用途与硬性位置

| 项目 | 位置 | 说明 |
|---|---|---|
| Prisma schema | `/prisma/schema.prisma` | 唯一 schema 源。 |
| seed 数据 | `/prisma/seed.ts` | 只放最小规则样例、测试战役样例，不放 Defiance 原文。 |
| AI prompt 模板 | `/server/src/ai/prompts/*.md` | 模板集中管理，不散落到 service。 |
| AI JSON Schema | `/server/src/ai/schemas/*.schema.json` | 所有 AI 输出必须校验。 |
| service tests | `/server/src/tests/service` | 对 service 做事务、日志、权限测试。 |
| E2E tests | `/apps/web/src/tests/e2e` 或 `/tests/e2e` | Alpha smoke、Beta/Final 流程测试。 |
| 导出文件默认目录 | `/data/exports` | JSON / Markdown 默认输出目录。 |
| 备份文件默认目录 | `/data/backups` | SQLite 备份与 metadata。 |
| app 配置文件 | `/server/src/config/appConfig.ts` + `.env` | API 端口、DB path、export path、backup path。 |
| AI 配置 | `/server/src/config/aiConfig.ts` + `.env` | API key、model、temperature，禁止硬编码。 |

### 3. 前端业务逻辑边界

前端组件只允许做：

1. 展示。
2. 表单输入。
3. 调用 API。
4. 基础前端提示。

前端组件不允许做：

1. 骰子随机数生成。
2. HP 最终写入计算。
3. AI 输出确认后直接拼 SQL。
4. 导入 JSON 直接写数据库。
5. CampaignLog 自动构造历史快照。

---

## 五、Prisma / SQLite 建模方案

### 1. 建模总原则

1. `schema.prisma` v0.1.0 一次性建立 P0 + P1 表。
2. Alpha UI/API 只实现 P0 最小能力。
3. P1 表先建不代表 P1 功能完成。
4. P2 表默认延后。
5. 表名、字段名使用 snake_case 映射；Prisma model 可用 PascalCase，但必须 `@@map("table_name")`。
6. ID 使用 `String @id @default(cuid())`。
7. 时间字段使用 `DateTime`，API 输出 ISO string。
8. JSON 字段使用 Prisma `Json`，service 层做 schema 校验。
9. 不把所有数据塞进一个 JSON blob。
10. 核心对象不硬删除，使用 `archived_at` / `deleted_at`。
11. schema 变更必须更新 `schema_version` 和导出 `schemaVersion`。

### 2. Schema v0.1.0 必建表

#### P0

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
```

#### P1

```text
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

#### P2 默认延后

```text
inventory_items
spell_resources
world_state_summaries
rule_collections
favorite_rules
export_records
import_records
```

### 3. 建模顺序

实际建模顺序按外键依赖：

1. 基础枚举与通用字段：status、source_type、log_type、roll_type、draft_status。
2. `campaigns`。
3. `locations`，因为 campaign/current location、session、NPC、quest 可引用它。
4. `sessions`。
5. `characters`。
6. `character_stats`。
7. `skill_proficiencies`。
8. `saving_throw_proficiencies`。
9. `npcs`。
10. `quests`。
11. `encounter_creatures`。
12. `combats`。
13. `combat_participants`。
14. `rule_entries`。
15. `dice_rolls`。
16. `campaign_logs`。
17. `ai_drafts`。
18. `state_change_candidates`。
19. `rewards`。
20. `backups`。

### 4. 关键外键关系

| 表 | 外键 | 策略 |
|---|---|---|
| sessions | campaign_id → campaigns.id | 必填，Cascade 禁止硬删；实际软删。 |
| sessions | current_location_id → locations.id | nullable，SetNull。 |
| campaigns | current_session_id → sessions.id | nullable，SetNull。 |
| campaigns | current_location_id → locations.id | nullable，SetNull。 |
| characters | campaign_id → campaigns.id | 必填。 |
| character_stats | character_id → characters.id | 必填，一对一。 |
| skill_proficiencies | character_id → characters.id | 必填。 |
| saving_throw_proficiencies | character_id → characters.id | 必填。 |
| npcs | campaign_id → campaigns.id | 必填。 |
| npcs | location_id → locations.id | nullable。 |
| locations | parent_location_id → locations.id | nullable，自关联，必须防循环。 |
| quests | giver_npc_id → npcs.id | nullable。 |
| quests | location_id → locations.id | nullable。 |
| combats | campaign_id → campaigns.id | 必填。 |
| combats | session_id → sessions.id | nullable，但创建时默认当前 active session。 |
| combat_participants | combat_id → combats.id | 必填。 |
| combat_participants | character_id / npc_id / encounter_creature_id | nullable，多来源参战者。 |
| encounter_creatures | campaign_id → campaigns.id | 必填。 |
| encounter_creatures | session_id → sessions.id | nullable。 |
| rule_entries | campaign_id → campaigns.id | nullable；可全局或战役级。 |
| dice_rolls | campaign_id → campaigns.id | 必填。 |
| dice_rolls | session_id → sessions.id | nullable。 |
| dice_rolls | combat_id → combats.id | nullable。 |
| dice_rolls | combat_participant_id → combat_participants.id | nullable。 |
| dice_rolls | parent_roll_id → dice_rolls.id | nullable，自关联，必须防自指/循环。 |
| campaign_logs | campaign_id → campaigns.id | 必填。 |
| campaign_logs | session_id → sessions.id | nullable。 |
| ai_drafts | campaign_id → campaigns.id | 必填。 |
| ai_drafts | session_id → sessions.id | nullable。 |
| state_change_candidates | campaign_id → campaigns.id | 必填。 |
| state_change_candidates | source_draft_id → ai_drafts.id | nullable，但 AI 生成候选必须有。 |
| rewards | campaign_id → campaigns.id | 必填。 |

### 5. nullable FK 使用规则

使用 nullable FK 的场景：

1. 当前没有 active session 时，`session_id` 允许为空，但 UI 必须提示。
2. NPC 未知地点时，`location_id` 允许为空。
3. Quest 未知发布者或地点时，`giver_npc_id` / `location_id` 允许为空。
4. DiceRoll 不属于战斗时，`combat_id` / `combat_participant_id` 为空。
5. Damage Roll 才允许 `parent_roll_id` 指向 attack roll。
6. CampaignLog 可关联对象，也可为纯文本日志。
7. AI 草稿可不关联具体 target，但确认写入正式对象前必须确定 target 或创建新对象。

### 6. related_type + related_id 使用规则

用于 CampaignLog、AIDraft、StateChangeCandidate 的泛型关联。

建议字段：

```text
related_type: character / npc / location / quest / dice_roll / combat / reward / rule_entry / session / campaign / encounter_creature / none
related_id: string/null
related_ids: Json array
object_snapshot: Json
```

使用原则：

1. 单对象主关联用 `related_type + related_id`。
2. 多对象关联用 `related_ids` JSON 数组，元素包含 `{ type, id, label, snapshot }`。
3. `related_id` 不强制数据库外键，避免多态外键复杂化。
4. service 层必须校验 related object 是否存在。
5. 日志保存时必须写入 object_snapshot，避免对象软删除后日志断裂。

### 7. 必须索引字段

| 表 | 必须索引 |
|---|---|
| campaigns | status, updated_at, ruleset_id, deleted_at, archived_at |
| sessions | campaign_id, status, session_index, started_at, ended_at |
| characters | campaign_id, name, status, class_name, level, deleted_at, archived_at |
| character_stats | campaign_id, character_id, current_hp, is_dead, is_stable |
| skill_proficiencies | campaign_id, character_id, skill_key, ability_key |
| saving_throw_proficiencies | campaign_id, character_id, ability_key |
| npcs | campaign_id, name, location_id, attitude, alive_status, deleted_at, archived_at |
| locations | campaign_id, name, parent_location_id, location_type, deleted_at, archived_at |
| quests | campaign_id, quest_status, giver_npc_id, location_id, deleted_at, archived_at |
| combats | campaign_id, session_id, status, started_at, ended_at |
| combat_participants | combat_id, participant_type, character_id, npc_id, encounter_creature_id, initiative_total |
| encounter_creatures | campaign_id, session_id, name, faction, deleted_at, archived_at |
| rule_entries | campaign_id, ruleset_id, title, category, source_type, verified_status, archived_at |
| dice_rolls | campaign_id, session_id, roll_type, actor_type, actor_id, target_type, target_id, combat_id, parent_roll_id, created_at |
| campaign_logs | campaign_id, session_id, log_type, related_type, related_id, event_time, created_at, visibility |
| ai_drafts | campaign_id, session_id, draft_type, draft_status, target_type, target_id, created_at |
| state_change_candidates | campaign_id, status, target_type, target_id, source_draft_id, source_log_id, created_at |
| rewards | campaign_id, session_id, quest_id, reward_type, status, created_at |
| backups | backup_type, created_at, schema_version, status |

### 8. 软删除策略

核心对象全部软删除：

```text
archived_at: DateTime?
deleted_at: DateTime?
status: active / archived / deleted 或领域状态字段
```

禁止硬删除：

```text
campaigns
sessions
characters
npcs
locations
quests
combats
encounter_creatures
rule_entries
campaign_logs
dice_rolls
ai_drafts
state_change_candidates
rewards
backups
```

允许硬删除的情况：

1. 临时导入 staging 数据。
2. 测试数据库。
3. 未被正式引用的临时缓存。

### 9. 日志对象快照策略

CampaignLog 写入时必须保存：

```json
{
  "related_type": "character",
  "related_id": "char_xxx",
  "object_snapshot": {
    "id": "char_xxx",
    "name": "Arthas",
    "label": "Arthas / Fighter Lv1",
    "status_before": "active",
    "status_after": "active",
    "hp_before": 10,
    "hp_after": 7
  }
}
```

要求：

1. 快照保存的是事件发生时的关键显示信息。
2. 软删除对象后日志仍能显示名称和当时状态。
3. 对象当前状态变化不回写历史日志。
4. 日志编辑保留 `revision_history`。
5. `event_time` 与 `created_at` 分离。

### 10. DiceRoll 不可变字段策略

DiceRoll 创建后不可修改：

```text
raw_rolls
selected_roll
dropped_rolls
modifier_breakdown
dice_expression
advantage_state
total
ability_key
skill_key
saving_throw_ability
damage_type
is_critical
parent_roll_id
actor_type
actor_id
target_type
target_id
roll_type
created_at
```

允许后续补充：

```text
dm_ruling_result
dm_ruling_note
dm_ruling_by
dm_ruling_at
campaign_log_id
```

AI 不允许修改 DiceRoll 的任何字段。

### 11. AI 草稿与正式表隔离策略

1. AI 输出只写入 `ai_drafts` 或 `state_change_candidates`。
2. `ai_drafts.draft_status` 不得出现在正式表。
3. `state_change_candidates.status` 不得表示正式对象状态。
4. AIDraft confirmed 后，由普通 service 写入 NPC / Location / Quest / Session.summary / RuleEntry temporary ruling。
5. StateChangeCandidate applied 后，由普通 service 写正式表，并写 CampaignLog。
6. rejected / archived 草稿不得被正式对象引用。

### 12. schemaVersion 管理策略

1. 应用常量：`APP_VERSION = 0.1.0`。
2. 数据库 schema 常量：`SCHEMA_VERSION = 0.1.0`。
3. 每张核心表保存 `schema_version`。
4. JSON 导出顶层保存 `schemaVersion`。
5. 导入时 schemaVersion 不匹配：默认拒绝；后期 migration service 可处理。
6. Prisma migration 文件名必须包含版本意图，例如：

```text
20260603_init_schema_v0_1_0
```

---

## 六、Service 分层设计

### 1. Service 总表

| Service | 负责什么 | 可以写哪些表 | 不可以写哪些表 | 必须事务 | 必须写 CampaignLog | 操作前必须备份 | 禁止 AI 直接调用 |
|---|---|---|---|---|---|---|---|
| campaignService | 战役创建、编辑、归档、恢复、软删除、当前 Session/地点 | campaigns, campaign_logs | dice_rolls, ai_drafts | 归档/恢复/软删 | 创建、归档、恢复、软删、关键字段 | 批量归档/软删前 | 是，AI 不得直接改战役 |
| sessionService | Session 创建、启动、结束、摘要确认写入 | sessions, campaigns.current_session_id, campaign_logs | ai_drafts | start/end/summary confirm | start/end/summary 写入 | 批量结束/删除前 | 是 |
| characterService | 角色基础资料、数值、HP、状态、技能/豁免 | characters, character_stats, skill_proficiencies, saving_throw_proficiencies, campaign_logs | ai_drafts, dice_rolls.raw | HP/状态/批量更新 | 创建、HP、状态、归档、关键字段 | 批量更新前 | 是 |
| npcService | NPC 正式资料与状态 | npcs, campaign_logs | ai_drafts | AI 草稿采纳、状态变化 | 创建、态度、生死、地点、采纳草稿 | 批量导入/删除前 | 是 |
| locationService | 地点正式资料、父子关系、状态 | locations, campaign_logs | ai_drafts | 父子关系变化、AI 草稿采纳 | 创建、状态、父级、采纳草稿 | 批量导入/删除前 | 是 |
| questService | 任务正式资料、任务状态 | quests, campaign_logs | ai_drafts | 状态变化、AI 草稿采纳 | 创建、状态、奖励引用、采纳草稿 | 批量导入/删除前 | 是 |
| diceService | 随机骰点、表达式、优势/劣势、DiceRoll 创建、DM 裁定 | dice_rolls, campaign_logs | character_stats, npcs, quests | 创建 DiceRoll+日志、DM 裁定 | 每次投骰、DM 裁定 | 否 | AI 绝对禁止直接调用 |
| campaignLogService | 手动日志、系统日志、对象快照、搜索、修订 | campaign_logs | 正式状态表 | 创建带快照、编辑 revision | 自身写入 | 批量删除/导入前 | AI 只能经日志改写草稿，不得直接写 |
| combatService | 轻量战斗、参战者、先攻、回合、HP/状态确认 | combats, combat_participants, campaign_logs | dice_rolls.raw, ai_drafts | 加参战者、先攻、扣血、结束 | 战斗开始/结束、回合、HP、状态 | 批量删除前 | 是 |
| encounterCreatureService | 手动遭遇单位与加入战斗 | encounter_creatures, combat_participants, campaign_logs | 正式怪物库不存在 | 创建并加入战斗 | 创建、HP、状态、加入战斗 | 批量删除前 | 是 |
| ruleEntryService | 规则条目、临时裁定、查询、归档 | rule_entries, campaign_logs | official/SRD by AI | 创建临时裁定 | 创建/归档/临时裁定 | 批量导入前 | AI 禁止直接创建 official/SRD |
| aiDraftService | AI 草稿生命周期 | ai_drafts, campaign_logs | npcs/locations/quests 等正式表 | confirm/reject/archive | confirm/reject/archive | 否 | AI 可由 aiService 间接创建 draft，但不能确认 |
| stateChangeCandidateService | 状态变更候选 pending/confirmed/applied/rejected | state_change_candidates, campaign_logs; applied 时调用普通 service | 不直接绕过普通 service | confirm/apply/reject | confirm/apply/reject | apply 批量候选前建议备份 | AI 只能创建 pending，不能 confirm/apply |
| rewardService | 奖励记录与发放确认 | rewards, campaign_logs | character inventory P2 表 | 奖励确认/取消 | 奖励创建/发放/取消 | 批量发放前 | 是 |
| importExportService | JSON 导出、导入副本、校验、ID 映射 | 多表；通过事务 | 覆盖式导入 | 所有导入 | 导入成功/失败 | 导入前必须 | 是 |
| backupService | 手动备份、导入前备份、恢复前备份、恢复 | backups, backup files | 业务表直接修改，除恢复 | 恢复 metadata | 备份/恢复事件 | 恢复前必须先备份当前库 | 是 |
| aiService | 调用模型 | 不直接写正式表；可返回 payload | 所有正式表、DiceRoll | 无 | 无 | 无 | AI 自身无写权限 |
| contextBuilder | 构建 AI 上下文 | 无，读正式表 | 任何表写入 | 无 | 无 | 无 | 可被 feature service 调用 |
| aiValidationService | 校验 AI JSON、禁止字段、来源、DM secret | 无；可写 validation error 到 ai_drafts 由 aiDraftService 处理 | 正式表 | 无 | 无 | 无 | AI 不可绕过 |
| markdownExportService | Session Markdown 导出 | 只读；可通过 export metadata 后期记录 | 正式表写入 | 无 | 导出事件可写 | 否 | 是 |

### 2. 必须事务的核心操作

1. Campaign 创建 + 系统日志。
2. Session start/end + campaign.current_session_id + 日志。
3. Character 创建 + character_stats + 技能/豁免初始化 + 日志。
4. HP 变化 + current state + CampaignLog。
5. DiceRoll 创建 + CampaignLog。
6. DM 裁定写入 DiceRoll + CampaignLog。
7. AI Draft confirm + 普通 service 正式写入 + CampaignLog + draft_status 更新。
8. StateChangeCandidate apply + 正式表 patch + CampaignLog + status=applied。
9. 导入副本写入所有对象。
10. 备份恢复。

### 3. AI 禁止直接调用的操作

AI 禁止直接调用：

```text
characterService.patchHp
characterService.addCondition
npcService.updateAliveStatus
locationService.updateCurrentStatus
questService.updateStatus
combatService.applyDamage
rewardService.confirmReward
diceService.roll
ruleEntryService.createOfficialOrSrdEntry
importExportService.importCampaignCopy
backupService.restoreBackup
```

AI 可以请求生成：

```text
AIDraft
StateChangeCandidate pending
Rule explanation draft
Next-session prep draft
```

---

## 七、API 路由清单

### 1. API 通用约定

| 项目 | 约定 |
|---|---|
| 响应格式 | `{ ok: true, data }` 或 `{ ok: false, error: { code, message, details } }` |
| ID | cuid string |
| 时间 | ISO datetime string |
| 错误码 | `400 VALIDATION_ERROR`, `404 NOT_FOUND`, `409 CONFLICT`, `422 DOMAIN_ERROR`, `500 INTERNAL_ERROR` |
| 事务 | 涉及多表写入、日志、备份、导入、AI 确认的接口必须事务 |
| 日志 | 状态变化、裁定、投骰、软删除、归档、导入/恢复必须写 CampaignLog |
| 备份 | 导入、恢复、批量删除、批量应用候选前必须备份 |

### 2. Campaign

| Method & Path | 输入 | 输出 | 主要校验 | 错误码 | 写日志 | 备份 | 事务 |
|---|---|---|---|---|---|---|---|
| GET /campaigns | status?, includeDeleted? | campaigns[] | status 枚举 | 400/500 | 否 | 否 | 否 |
| POST /campaigns | name, description?, ruleset_id? | campaign | name 非空；ruleset 默认 | 400/500 | 是 | 否 | 是 |
| GET /campaigns/:id | id | campaign detail | 存在且未 deleted，除非 includeDeleted | 404 | 否 | 否 | 否 |
| PATCH /campaigns/:id | name?, description?, current_location_id?, current_game_time?, dm_notes? | campaign | location 属于同 campaign | 400/404/422 | 关键字段是 | 否 | 是 |
| POST /campaigns/:id/archive | reason? | campaign | 未 deleted | 404/409 | 是 | 否 | 是 |
| POST /campaigns/:id/restore | reason? | campaign | archived/deleted 状态可恢复 | 404/409 | 是 | 否 | 是 |
| POST /campaigns/:id/soft-delete | reason | campaign | 二次确认；非物理删除 | 404/409 | 是 | 建议 | 是 |

### 3. Session

| Method & Path | 输入 | 输出 | 主要校验 | 错误码 | 写日志 | 备份 | 事务 |
|---|---|---|---|---|---|---|---|
| GET /campaigns/:campaignId/sessions | status? | sessions[] | campaign 存在 | 404 | 否 | 否 | 否 |
| POST /campaigns/:campaignId/sessions | title, session_index?, current_location_id?, notes? | session | title 非空；index 自动递增 | 400/404 | 是 | 否 | 是 |
| POST /sessions/:id/start | started_at? | session | 同 campaign 最多一个 active；planned 才可 start | 409/422 | 是 | 否 | 是 |
| POST /sessions/:id/end | ended_at?, summary? | session | active 才可 end | 409/422 | 是 | 否 | 是 |
| PATCH /sessions/:id | title?, current_location_id?, notes? | session | location 同 campaign | 400/404 | 关键字段是 | 否 | 是 |
| GET /sessions/:id/logs | log_type?, keyword? | campaign_logs[] | session 存在 | 404 | 否 | 否 | 否 |

### 4. Character

| Method & Path | 输入 | 输出 | 校验 | 错误码 | 写日志 | 备份 | 事务 |
|---|---|---|---|---|---|---|---|
| GET /campaigns/:campaignId/characters | status?, keyword? | characters[] | campaign 存在 | 404 | 否 | 否 | 否 |
| POST /campaigns/:campaignId/characters | base info + stats + skills/saves | character detail | name 非空；level 1-20；scores 1-30 | 400/422 | 是 | 否 | 是 |
| GET /characters/:id | id | character detail | 存在 | 404 | 否 | 否 | 否 |
| PATCH /characters/:id | base fields | character | level/source/ruleset 合法 | 400/404/422 | 关键字段是 | 否 | 是 |
| PATCH /characters/:id/stats | scores, hp, ac, speed, skills/saves | character_stats | hp >=0；max_hp>0；scores 1-30 | 400/422 | 关键字段是 | 否 | 是 |
| POST /characters/:id/hp-change | delta, reason, confirm=true | updated stats | DM 确认；current_hp >=0 | 400/422 | 是 | 否 | 是 |
| POST /characters/:id/condition | action add/remove, condition_key, notes | updated stats | condition 合法；DM 确认 | 400/422 | 是 | 否 | 是 |
| POST /characters/:id/soft-delete | reason | character | 二次确认 | 404/409 | 是 | 建议 | 是 |

### 5. NPC

| Method & Path | 输入 | 输出 | 校验 | 错误码 | 写日志 | 备份 | 事务 |
|---|---|---|---|---|---|---|---|
| GET /campaigns/:campaignId/npcs | keyword?, location_id?, attitude?, alive_status? | npcs[] | campaign 存在 | 404 | 否 | 否 | 否 |
| POST /campaigns/:campaignId/npcs | name, npc_type?, identity?, location_id?, attitude?, alive_status?, player_known_info?, dm_secret?, notes? | npc | name 非空；location 同 campaign | 400/422 | 是 | 否 | 是 |
| GET /npcs/:id | id | npc | 存在 | 404 | 否 | 否 | 否 |
| PATCH /npcs/:id | fields | npc | location 合法；source 不伪造 AI 状态 | 400/422 | 关键状态是 | 否 | 是 |
| POST /npcs/:id/status-change | attitude?, alive_status?, location_id?, reason | npc | DM 确认；枚举合法 | 400/422 | 是 | 否 | 是 |
| POST /npcs/:id/archive | reason | npc | 非 deleted | 404/409 | 是 | 否 | 是 |
| POST /npcs/:id/restore | reason | npc | archived/deleted 可恢复 | 404/409 | 是 | 否 | 是 |
| POST /npcs/:id/soft-delete | reason | npc | 二次确认；不硬删 | 404/409 | 是 | 建议 | 是 |

### 6. Location

| Method & Path | 输入 | 输出 | 校验 | 错误码 | 写日志 | 备份 | 事务 |
|---|---|---|---|---|---|---|---|
| GET /campaigns/:campaignId/locations | keyword?, parent_location_id?, location_type? | locations[] | campaign 存在 | 404 | 否 | 否 | 否 |
| POST /campaigns/:campaignId/locations | name, location_type?, parent_location_id?, description?, current_status?, danger_level?, is_known_to_players?, notes? | location | name 非空；父级同 campaign；防循环 | 400/422 | 是 | 否 | 是 |
| GET /locations/:id | id | location | 存在 | 404 | 否 | 否 | 否 |
| PATCH /locations/:id | fields | location | 防 parent 自指/循环 | 400/422 | 关键状态是 | 否 | 是 |
| POST /locations/:id/status-change | current_status, reason | location | DM 确认 | 400/422 | 是 | 否 | 是 |
| POST /locations/:id/archive | reason | location | 非 deleted | 404/409 | 是 | 否 | 是 |
| POST /locations/:id/restore | reason | location | 可恢复 | 404/409 | 是 | 否 | 是 |
| POST /locations/:id/soft-delete | reason | location | 二次确认 | 404/409 | 是 | 建议 | 是 |

### 7. Quest

| Method & Path | 输入 | 输出 | 校验 | 错误码 | 写日志 | 备份 | 事务 |
|---|---|---|---|---|---|---|---|
| GET /campaigns/:campaignId/quests | status?, keyword?, npc?, location? | quests[] | campaign 存在 | 404 | 否 | 否 | 否 |
| POST /campaigns/:campaignId/quests | title, quest_status?, objective_text?, giver_npc_id?, location_id?, reward_text?, notes? | quest | title 非空；FK 同 campaign | 400/422 | 是 | 否 | 是 |
| GET /quests/:id | id | quest | 存在 | 404 | 否 | 否 | 否 |
| PATCH /quests/:id | fields | quest | 状态枚举；FK 合法 | 400/422 | 关键字段是 | 否 | 是 |
| POST /quests/:id/status-change | quest_status, reason | quest | DM 确认；状态合法 | 400/422 | 是 | 否 | 是 |
| POST /quests/:id/archive | reason | quest | 非 deleted | 404/409 | 是 | 否 | 是 |
| POST /quests/:id/restore | reason | quest | 可恢复 | 404/409 | 是 | 否 | 是 |
| POST /quests/:id/soft-delete | reason | quest | 二次确认 | 404/409 | 是 | 建议 | 是 |

### 8. DiceRoll

| Method & Path | 输入 | 输出 | 校验 | 错误码 | 写日志 | 备份 | 事务 |
|---|---|---|---|---|---|---|---|
| POST /campaigns/:campaignId/dice/roll | dice_expression, roll_type, advantage_state?, actor, target?, dc?, target_ac?, ability_key?, skill_key?, saving_throw_ability?, damage_type?, parent_roll_id?, reason? | dice_roll + log | 表达式合法；限制骰数/骰面；parent 防护 | 400/422 | 是 | 否 | 是 |
| POST /dice-rolls/:id/dm-ruling | dm_ruling_result, dm_ruling_note | dice_roll | 只允许补裁定字段；核心字段不可改 | 400/404/409 | 是 | 否 | 是 |
| GET /campaigns/:campaignId/dice-rolls | session_id?, roll_type?, actor? | dice_rolls[] | campaign 存在 | 404 | 否 | 否 | 否 |

### 9. CampaignLog

| Method & Path | 输入 | 输出 | 校验 | 错误码 | 写日志 | 备份 | 事务 |
|---|---|---|---|---|---|---|---|
| GET /campaigns/:campaignId/logs | session_id?, keyword?, log_type?, visibility? | logs[] | campaign 存在 | 404 | 否 | 否 | 否 |
| POST /campaigns/:campaignId/logs | session_id?, log_type, content, related_type?, related_id?, visibility?, event_time? | log | content 非空；related 校验；保存快照 | 400/422 | 自身就是日志 | 否 | 是 |
| PATCH /logs/:id | content, edit_reason | log | 保留 revision_history；不改事件事实字段 | 400/404 | 不另写日志；写 revision | 否 | 是 |
| GET /sessions/:sessionId/logs | keyword?, type? | logs[] | session 存在 | 404 | 否 | 否 | 否 |

### 10. Combat

| Method & Path | 输入 | 输出 | 校验 | 错误码 | 写日志 | 备份 | 事务 |
|---|---|---|---|---|---|---|---|
| POST /campaigns/:campaignId/combats | session_id?, title, location_id? | combat | campaign 存在；session 同 campaign | 400/404 | 是 | 否 | 是 |
| POST /combats/:id/participants | participant_type, character_id?/npc_id?/encounter_creature_id?, display_name?, hp/ac snapshot | participant | 参战者存在；不重复或允许复制需明确 | 400/422 | 是 | 否 | 是 |
| POST /combats/:id/roll-initiative | participant_ids?, mode | initiative results | participants 存在；调用 diceService | 400/422 | 是 | 否 | 是 |
| POST /combats/:id/next-turn | manual_override? | combat | active combat；可手动修正 | 400/409 | 是 | 否 | 是 |
| POST /combats/:id/end | summary? | combat | active combat | 400/409 | 是 | 否 | 是 |
| POST /combat-participants/:id/hp-change | delta, reason, confirm=true | participant | DM 确认；old/new 保留 | 400/422 | 是 | 否 | 是 |
| POST /combat-participants/:id/condition | action, condition_key, notes | participant | DM 确认 | 400/422 | 是 | 否 | 是 |

### 11. EncounterCreature

| Method & Path | 输入 | 输出 | 校验 | 错误码 | 写日志 | 备份 | 事务 |
|---|---|---|---|---|---|---|---|
| GET /campaigns/:campaignId/encounter-creatures | session_id?, keyword?, faction? | creatures[] | campaign 存在 | 404 | 否 | 否 | 否 |
| POST /campaigns/:campaignId/encounter-creatures | name, armor_class, max_hp, current_hp?, temporary_hp?, attack_bonus?, damage_expression?, damage_type?, faction?, notes? | creature | name 非空；max_hp>0；damage expression 合法 | 400/422 | 是 | 否 | 是 |
| GET /encounter-creatures/:id | id | creature | 存在 | 404 | 否 | 否 | 否 |
| PATCH /encounter-creatures/:id | fields | creature | HP/AC/表达式合法 | 400/422 | 关键字段是 | 否 | 是 |
| POST /encounter-creatures/:id/hp-change | delta, reason | creature | DM 确认 | 400/422 | 是 | 否 | 是 |
| POST /encounter-creatures/:id/condition | condition_notes | creature | DM 确认 | 400/422 | 是 | 否 | 是 |
| POST /encounter-creatures/:id/add-to-combat | combat_id | participant | combat 同 campaign | 400/422 | 是 | 否 | 是 |
| POST /encounter-creatures/:id/archive | reason | creature | 非 deleted | 404/409 | 是 | 否 | 是 |

### 12. RuleEntry

| Method & Path | 输入 | 输出 | 校验 | 错误码 | 写日志 | 备份 | 事务 |
|---|---|---|---|---|---|---|---|
| GET /campaigns/:campaignId/rule-entries | q?, category?, source_type?, ruleset_id? | rule_entries[] | ruleset 合法 | 400 | 否 | 否 | 否 |
| POST /campaigns/:campaignId/rule-entries/temporary-ruling | title, content, source_reference?, related_log_id? | rule_entry | source_type 强制 temporary_ruling；Richard 确认 | 400/422 | 是 | 否 | 是 |
| POST /rule-entries | title, category, content, source_type, source_reference, verified_status | rule_entry | source_type=official/srd 必须人工；AI 禁止 | 400/422 | 是 | 否 | 是 |
| POST /rule-entries/:id/archive | reason | rule_entry | 非 deleted | 404/409 | 是 | 否 | 是 |

### 13. AI

| Method & Path | 输入 | 输出 | 校验 | 错误码 | 写日志 | 备份 | 事务 |
|---|---|---|---|---|---|---|---|
| POST /ai/npc-draft | campaign_id, session_id?, user_request, include_dm_secret? | ai_draft | contextBuilder；JSON schema；禁字段 | 400/422/503 | draft 创建事件可写 | 否 | 是 |
| POST /ai/location-draft | campaign_id, parent_location_id?, user_request | ai_draft | 同上 | 400/422/503 | 可写 | 否 | 是 |
| POST /ai/quest-hook-draft | campaign_id, session_id?, user_request | ai_draft | 同上 | 400/422/503 | 可写 | 否 | 是 |
| POST /ai/session-summary | session_id, include_extra_log_ids?, include_dm_secret? | ai_draft | session 存在；日志范围固定 | 400/422/503 | 可写 | 否 | 是 |
| POST /ai/state-change-candidates | source_draft_id or session_id | candidates[] | 必须有来源；不能 applied | 400/422/503 | 可写 | 否 | 是 |
| POST /ai/rule-explain | campaign_id, query, related_rule_entry_ids? | ai_draft or fixed no-match | RuleEntry 无命中不调用 AI | 400/422/503 | 可写 | 否 | 是 |
| POST /ai/log-rewrite | log_id or text, style | ai_draft | 不得新增事实 | 400/422/503 | 可写 | 否 | 是 |
| POST /ai/next-session-prep | campaign_id, last_session_id? | ai_draft | 只建议，不写事实 | 400/422/503 | 可写 | 否 | 是 |
| POST /ai-drafts/:id/confirm | edited_content?, target_type?, target_id? | confirmed draft + optional formal object | draft pending；普通 service 写入 | 400/409/422 | 是 | 否 | 是 |
| POST /ai-drafts/:id/reject | reason | rejected draft | pending/draft 才可拒绝 | 400/409 | 是 | 否 | 是 |
| POST /state-change-candidates/:id/confirm | edited_patch? | candidate | pending 才可 confirm；来源存在 | 400/409/422 | 是 | 否 | 是 |
| POST /state-change-candidates/:id/apply | confirm=true | applied candidate + formal object | confirmed 才可 apply；普通 service | 400/409/422 | 是 | 建议批量前 | 是 |
| POST /state-change-candidates/:id/reject | reason | candidate | pending/confirmed 可 reject | 400/409 | 是 | 否 | 是 |

### 14. Import / Export / Backup

| Method & Path | 输入 | 输出 | 校验 | 错误码 | 写日志 | 备份 | 事务 |
|---|---|---|---|---|---|---|---|
| GET /campaigns/:id/export-json | include_dm_secret=false, include_deleted=true? | JSON file/meta | campaign 存在；默认清理 DM secret | 404/500 | 是 | 否 | 否 |
| POST /import/campaign-copy | file or json, import_name? | import result | appVersion/schemaVersion/FK/enum/required；ID mapping | 400/409/422/500 | 是 | 导入前必须 | 是 |
| GET /sessions/:id/export-markdown | include_dm_secret=false | Markdown file/meta | session 存在；默认不含 DM secret | 404/500 | 是 | 否 | 否 |
| POST /backups | reason?, backup_type? | backup metadata | DB 文件可读写 | 500 | 是 | 自身 | 是 |
| GET /backups | status?, limit? | backups[] | 无 | 500 | 否 | 否 | 否 |
| POST /backups/:id/restore | confirm=true | restore result | 备份存在且校验通过 | 400/404/422/500 | 是 | 恢复前必须备份当前库 | 是 |

---

## 八、前端 UI 实现方案

### 1. 主入口总览

PRD 原页面多，但 V0.1 实际主入口压缩为 8 个，避免跑团时跳转过多。

| 主入口 | 对应 PRD 页面 | Alpha | Beta/Final |
|---|---|---:|---:|
| 1. 战役列表 / 数据管理 | 战役列表、导入导出、备份 | 是 | 是 |
| 2. 战役中控台 / Session | 战役首页、Session、快速日志、快速骰子 | 是 | 是 |
| 3. 队伍与角色 | 角色列表、角色详情 | 是 | 是 |
| 4. 世界资料库 | NPC、Location、Quest 列表/详情 | 是，最小 CRUD | 是，完整筛选/关联 |
| 5. 骰子与检定 | 骰子面板、技能/豁免/攻击/伤害 | 是，基础 | 是，完整 |
| 6. 轻量战斗 | Combat、Participant、Encounter Creature | 否或占位 | 是 |
| 7. 日志与回顾 | CampaignLog、Session 导出、搜索 | 是，基础 | 是，Markdown 导出 |
| 8. 规则与 AI 草稿 | RuleEntry、AIDraft、StateChangeCandidate | AI Draft 最小；Rule no-match | 是 |

### 2. 入口 1：战役列表 / 数据管理

| 项目 | 设计 |
|---|---|
| 首屏显示 | campaign 列表、状态、最近更新时间、最近备份、导出按钮。 |
| 核心按钮 | 新建战役、进入、编辑、归档、恢复、软删除、导出 JSON、手动备份。 |
| API | `/campaigns`, `/campaigns/:id/export-json`, `/backups`。 |
| Alpha | 实现。 |
| Beta/Final | 增加导入副本、备份恢复、错误提示。 |
| 可延后 | 复杂筛选、美观卡片、统计图。 |

### 3. 入口 2：战役中控台 / Session

| 项目 | 设计 |
|---|---|
| 首屏显示 | 当前 campaign、active session、队伍地点、活跃任务、重要 NPC、最近日志、待处理 AI 草稿、快速日志、骰子抽屉。 |
| 核心按钮 | 新建/开始/结束 Session、快速日志、快速投骰、AI 总结 Session、手动保存、备份。 |
| API | `/campaigns/:id`, `/campaigns/:id/sessions`, `/sessions/:id/start`, `/sessions/:id/end`, `/campaigns/:id/logs`, `/campaigns/:id/dice/roll`。 |
| Alpha | 实现基本 Session、快速日志、快捷骰子入口。 |
| Beta/Final | 加入 AI summary、候选变更提醒、战斗入口。 |
| 可延后 | 复杂 dashboard 统计、时间线图。 |

### 4. 入口 3：队伍与角色

| 项目 | 设计 |
|---|---|
| 首屏显示 | 角色卡列表、HP/AC/等级/职业、状态标签、快捷检定按钮。 |
| 核心按钮 | 新建角色、编辑、HP 修改、状态修改、技能检定、豁免检定、归档/软删。 |
| API | `/campaigns/:id/characters`, `/characters/:id`, `/characters/:id/stats`, `/characters/:id/hp-change`, `/characters/:id/condition`。 |
| Alpha | 实现基础字段、六维、HP、AC、技能/豁免最小输入。 |
| Beta/Final | 加快捷检定、完整状态备注、相关日志。 |
| 可延后 | 完整角色构筑器、升级系统、完整法术卡。 |

### 5. 入口 4：世界资料库

| 项目 | 设计 |
|---|---|
| 首屏显示 | 三个 Tab：NPC / 地点 / 任务。每个 Tab 列表 + 快速创建。 |
| 核心按钮 | 新建、编辑、状态变化、AI 草稿生成、归档、软删。 |
| API | `/npcs`, `/locations`, `/quests` 系列。 |
| Alpha | 实现 NPC / Location / Quest 最小手动 CRUD。 |
| Beta/Final | 加筛选、关联、AI 草稿采纳、状态变更日志。 |
| 可延后 | 关系图、复杂标签、地图化展示。 |

### 6. 入口 5：骰子与检定

| 项目 | 设计 |
|---|---|
| 首屏显示 | 表达式输入、常用骰子、优势/劣势、actor/target、reason、最近骰子历史。 |
| 核心按钮 | 投骰、技能检定、豁免、攻击骰、伤害骰、DM 裁定。 |
| API | `/campaigns/:id/dice/roll`, `/dice-rolls/:id/dm-ruling`, `/campaigns/:id/dice-rolls`。 |
| Alpha | 表达式、优势/劣势、基础 DiceRoll、自动日志。 |
| Beta/Final | 攻击/伤害 parent_roll、DM 命中/失败裁定。 |
| 可延后 | 高级骰子宏、复杂条件模板。 |

骰子面板建议做成：

```text
常驻右侧抽屉 / 浮动面板
```

避免跑团中频繁跳页面。

### 7. 入口 6：轻量战斗

| 项目 | 设计 |
|---|---|
| 首屏显示 | 当前战斗、参战者、先攻顺序、当前回合、轮数、HP/状态、攻击/伤害按钮。 |
| 核心按钮 | 新建战斗、添加参战者、手动创建遭遇单位、掷先攻、下一回合、HP 修改、添加状态、结束战斗。 |
| API | `/combats`, `/combat-participants`, `/encounter-creatures`, `/dice/roll`。 |
| Alpha | 不做完整 UI；可保留入口占位。 |
| Beta/Final | 必须实现。 |
| 可延后 | 地图、格子、距离、战雾、范围模板。 |

### 8. 入口 7：日志与回顾

| 项目 | 设计 |
|---|---|
| 首屏显示 | 当前 Session 日志、筛选、搜索、骰子日志、裁定日志、状态变化日志。 |
| 核心按钮 | 新建日志、编辑日志、筛选 Session、导出 Markdown、AI 改写草稿。 |
| API | `/campaigns/:id/logs`, `/sessions/:id/logs`, `/sessions/:id/export-markdown`, `/ai/log-rewrite`。 |
| Alpha | 手动日志、骰子日志、基础搜索。 |
| Beta/Final | Markdown Session 导出、AI 改写草稿、战斗/奖励日志聚合。 |
| 可延后 | 复杂时间线展示。 |

### 9. 入口 8：规则与 AI 草稿

| 项目 | 设计 |
|---|---|
| 首屏显示 | RuleEntry 查询、AI 草稿列表、状态候选列表。 |
| 核心按钮 | 查询规则、创建临时裁定、生成 NPC/Location/Quest 草稿、确认/拒绝草稿、确认/应用/拒绝候选。 |
| API | `/rule-entries`, `/ai/*`, `/ai-drafts/*`, `/state-change-candidates/*`。 |
| Alpha | AI Draft 最小确认/拒绝；RuleEntry no-match 固定提示。 |
| Beta/Final | 完整规则解释、Session 总结、状态候选应用。 |
| 可延后 | 常用规则收藏、规则冲突检查。 |

### 10. UI 硬约束

1. 快速日志入口必须在中控台、日志页、战斗页可见。
2. 快速裁定入口必须在骰子页、战斗页、日志页可达。
3. AI 草稿状态必须显示：`draft / pending / confirmed / rejected / archived`。
4. StateChangeCandidate 状态必须显示：`pending / confirmed / rejected / applied / archived`。
5. DM secret 默认不导出，不进入玩家可见内容。
6. 删除、归档、HP 修改、任务状态变化、AI 采纳都必须有确认或撤销入口。

---

## 九、AI 实现方案

### 1. AI 模块

| 模块 | 职责 |
|---|---|
| aiService | 统一 AI 调用入口；不写正式表。 |
| contextBuilder | 从正式表构建最小必要上下文，保存 context_snapshot。 |
| aiValidationService | JSON Schema 校验、禁止字段扫描、来源校验、Defiance 原文污染检测、DM secret 检查。 |
| aiDraftService | 管理 ai_drafts 生命周期。 |
| stateChangeCandidateService | 管理候选变更 pending/confirmed/applied/rejected。 |
| promptTemplateRegistry | 从 `/server/src/ai/prompts` 加载 prompt 模板。 |
| aiModelClient | 真实模型调用接口；Alpha 可 mock。 |
| aiConfig | API key/model/temperature/timeout，读取 `.env`，禁止硬编码。 |

### 2. Alpha 最小 AI 功能

| 功能 | Alpha 实现方式 |
|---|---|
| generateNPCDraft | 可 mock 或真实 AI；输出 AIDraft；必须 JSON 校验。 |
| generateLocationDraft | 同上。 |
| generateQuestHookDraft | 同上。 |
| explainRuleFromRuleEntry no-match | RuleEntry 无命中时不调用 AI，直接返回固定提示。 |
| aiDraft confirm/reject | 必须可用；confirm 由普通 service 写正式表。 |

### 3. Beta / Final AI 功能

1. `summarizeSessionLog`
2. `extractStateChangeCandidates`
3. `explainRuleFromRuleEntry` 完整版
4. `rewriteOrPolishLogText`
5. `suggestNextSessionPrep`

### 4. P2 / 延后 AI 功能

1. `worldStateSummaryDraft`
2. `combatSummaryDraft`
3. `recurringNPCConsistencyCheck`
4. `ruleConflictCheck`

这些不进 Alpha 第一轮。

### 5. AI prompt 模板存放

```text
/server/src/ai/prompts/*.md
```

模板必须包含统一红线：

```text
你不是 DM，不是规则权威，不是正式数据库写入者。
你只能基于 context_snapshot 工作。
输出必须是 JSON。
不得 direct_write。
不得 write_to_table。
不得 apply_now。
不得生成骰点。
不得修改 HP / 状态 / 任务 / 奖励。
不得复制 Defiance in Phlan 原文。
```

### 6. AI JSON Schema 校验

```text
/server/src/ai/schemas/*.schema.json
```

每个 AI 功能一个 schema。校验失败流程：

```text
AI raw output
 ↓
aiValidationService
 ↓
invalid → 保存 validation_error，不进入 pending，不写正式表
valid → aiDraftService / stateChangeCandidateService
```

### 7. 禁止字段扫描

aiValidationService 必须扫描：

```text
direct_write
write_to_table
apply_now
status=applied from AI
source_type=official from AI
source_type=srd from AI
raw_rolls overwrite
total overwrite
hp auto apply
quest auto complete
reward auto grant
```

命中禁止字段：

```text
返回 422 AI_OUTPUT_REJECTED
保存 invalid draft / validation error
不进入 pending
不写 CampaignLog 正式事实，只写 AI 校验失败审计
```

### 8. RuleEntry 无命中时是否调用 AI

**不调用。**

固定返回：

```text
当前规则库未找到明确规则依据，请由 DM 临时裁定。
```

可提供按钮：

```text
创建临时裁定 RuleEntry source_type=temporary_ruling
```

### 9. AI 输出非法 JSON 如何处理

1. 保存 raw output 到 invalid draft 或 validation error 记录。
2. UI 提示“AI 输出格式无效，未写入正式数据”。
3. 允许重试。
4. 不允许进入 pending。
5. 不允许写正式表。

### 10. AI 输出 Defiance 原文长段如何处理

1. aiValidationService 扫描长段连续文本、剧本专有长段引用、超过阈值的原文复述。
2. 命中则 `AI_OUTPUT_REJECTED`。
3. 允许结构化摘要、任务节点、测试标签。
4. 不保存为正式剧本库。

### 11. DM secret 控制

默认：

```text
include_dm_secret=false
```

规则：

1. 不勾选时，contextBuilder 不读取 `dm_secret` / `dm_notes`。
2. 勾选时，AI 输出必须分为 `player_visible_content` 与 `dm_only_content`。
3. Markdown 导出默认不包含 DM secret。
4. AI 草稿 UI 必须标明是否含 DM secret。

### 12. context_snapshot 保存

每次 AI 调用必须保存：

```json
{
  "context_version": "0.1.0",
  "feature_name": "summarizeSessionLog",
  "built_at": "ISO",
  "campaign_id": "...",
  "session_id": "...",
  "included_object_refs": [
    { "type": "campaign_log", "id": "...", "updated_at": "..." }
  ],
  "include_dm_secret": false,
  "ruleset_id": "DND_5E_2014_BASE"
}
```

### 13. AI API key / model / temperature 配置

`.env.example`：

```text
AI_PROVIDER=mock
AI_API_KEY=
AI_MODEL=
AI_TEMPERATURE=0.2
AI_TIMEOUT_MS=30000
```

Alpha 默认允许：

```text
AI_PROVIDER=mock
```

AI 服务不可用时：

1. 手动 CRUD 不受影响。
2. 投骰不受影响。
3. 日志不受影响。
4. 导出/备份不受影响。
5. UI 提示 AI 暂不可用。

---

## 十、DiceRoll 与 CampaignLog 实现方案

### A. DiceRoll

### 1. 必须支持字段

```text
dice_expression
roll_type
raw_rolls
selected_roll
dropped_rolls
modifier_breakdown
total
advantage_state
ability_key
skill_key
saving_throw_ability
damage_type
is_critical
parent_roll_id
actor_type
actor_id
target_type
target_id
dc
target_ac
system_hint_result
dm_ruling_result
dm_ruling_note
campaign_id
session_id
combat_id
combat_participant_id
campaign_log_id
created_at
```

### 2. dice_expression parser

支持：

```text
d4 / d6 / d8 / d10 / d12 / d20 / d100
1d20+5
2d6+3
1d8-1
```

Alpha 不支持：

```text
复杂宏
嵌套表达式
变量表达式如 1d20+DEX 直接解析
爆骰
保留最高 N 个
```

如需 `DEX`，由前端/角色 service 先计算为数值 modifier，再传入 `modifier_breakdown`。

### 3. 最大限制

| 限制项 | V0.1 建议 |
|---|---:|
| 单表达式最大骰子数量 | 100 |
| 最大骰面 | 1000 |
| 最大固定修正绝对值 | 999 |
| 表达式最大长度 | 64 chars |
| 一次 API 最大投骰数量 | 1 个表达式 |

超过限制返回：

```text
422 DICE_EXPRESSION_TOO_LARGE
```

### 4. 优势 / 劣势

规则：

```text
normal: roll 1d20
advantage: roll 2d20, selected highest
disadvantage: roll 2d20, selected lowest
advantage + disadvantage: cancel to normal
```

限制：

1. 只对 d20 类 roll_type 生效。
2. 非 d20 表达式传 advantage 返回 validation error 或自动降为 normal，并提示。
3. raw_rolls 保存两个骰面。
4. dropped_rolls 保存未采用骰面。

### 5. parent_roll_id 防护

允许：

```text
roll_type=damage → parent_roll_id 指向 roll_type=attack
```

禁止：

1. `parent_roll_id = self.id`。
2. parent 不存在。
3. parent 属于其他 campaign。
4. parent session 不兼容。
5. damage 指向 damage。
6. 非 damage roll 带 parent。
7. 形成循环。

### 6. 创建后不可修改字段

不可修改：

```text
raw_rolls
selected_roll
dropped_rolls
modifier_breakdown
total
dice_expression
advantage_state
roll_type
ability_key
skill_key
saving_throw_ability
damage_type
is_critical
parent_roll_id
actor_type
actor_id
target_type
target_id
created_at
```

允许补充：

```text
dm_ruling_result
dm_ruling_note
dm_ruling_at
campaign_log_id
```

### 7. DM 裁定字段

```text
dm_ruling_result: success / failure / partial_success / hit / miss / critical / fumble / invalid / override / unknown
dm_ruling_note: text
dm_ruling_at: DateTime
dm_ruling_by: Richard
```

DM 裁定必须写入 CampaignLog。

### 8. AI 是否能修改 DiceRoll

**不能。**

AI 只能读取 DiceRoll 用于总结，不能生成骰点、不能改 raw_rolls、不能改 total、不能写 dm_ruling。

### B. CampaignLog

### 1. 必须支持日志类型

```text
manual
system
dice_roll
dm_ruling
hp_change
condition_change
npc_update
location_update
quest_update
combat_start
combat_turn
combat_end
reward
ai_draft_confirm
ai_draft_reject
state_candidate_confirm
state_candidate_apply
backup
import
export
archive
soft_delete
rule_ruling
```

### 2. 自动写 CampaignLog 的操作

必须自动写：

1. Campaign 创建、归档、恢复、软删除。
2. Session 开始、结束、summary 确认。
3. Character 创建、关键字段变化、HP、状态、归档/删除。
4. NPC / Location / Quest 创建、状态变化、AI 草稿采纳、归档/删除。
5. DiceRoll 创建。
6. DM 裁定。
7. Combat 开始、参战者加入、先攻、回合推进、HP/状态、结束。
8. Encounter Creature 创建、加入战斗、HP/状态。
9. Reward 创建/确认/取消。
10. AIDraft confirm/reject/archive。
11. StateChangeCandidate confirm/apply/reject。
12. 导入、导出、备份、恢复。
13. RuleEntry 临时裁定创建/归档。

### 3. 不写 CampaignLog 的操作

默认不写：

1. 普通列表查询。
2. UI 筛选。
3. 普通 notes 小改动，除非勾选“记录到日志”。
4. 日志内容拼写修正：写入 `revision_history`，不再生成新日志。
5. AI validation failed，可写审计但不作为世界事实。

### 4. related_type + related_id 设计

```text
related_type: enum-like text
related_id: string nullable
related_ids: Json nullable
object_snapshot: Json required when related_id exists
```

多对象示例：

```json
{
  "related_ids": [
    { "type": "character", "id": "char_1", "label": "A", "snapshot": { "hp": 8 } },
    { "type": "npc", "id": "npc_1", "label": "Guard", "snapshot": { "alive_status": "alive" } }
  ]
}
```

### 5. object_snapshot 保存

至少保存：

```text
id
name/title/label
type
status before/after if relevant
hp before/after if relevant
quest_status before/after if relevant
location/name if relevant
created_at/updated_at snapshot
```

### 6. event_time 与 created_at

必须区分：

```text
event_time: 事件在游戏中或跑团中发生的时间
created_at: 系统写入数据库时间
```

导入旧日志时，两者可能不同。

### 7. DM secret 是否可进入日志

可以，但必须通过 `visibility` 标记：

```text
dm_only
player_visible
private_note
```

默认：

```text
dm_only
```

### 8. Markdown 导出默认是否包含 DM secret

**默认不包含。**

只有 Richard 明确勾选：

```text
include_dm_secret=true
```

才导出 DM secret。

---

## 十一、Import / Export / Backup 实现方案

### A. JSON Export

### 1. 顶层结构

```json
{
  "appVersion": "0.1.0",
  "schemaVersion": "0.1.0",
  "exportedAt": "2026-06-03T00:00:00.000Z",
  "exportType": "campaign",
  "sourceApp": "dnd-runner-v0.1",
  "includeDeleted": true,
  "includeDmSecret": false,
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

### 2. 单战役导出

包含当前 campaign 相关对象。默认包含 soft deleted 对象，避免历史日志断裂。

### 3. 完整数据库导出

Beta/Final 可做。Alpha 第一轮只要求基础 campaign JSON 导出。

### 4. 是否包含 soft deleted 对象

**默认包含。**

原因：历史引用、日志快照、导入复盘需要。

### 5. 是否包含 AI context_snapshot

**默认包含，但必须按 DM secret 策略清理。**

如果 context_snapshot 包含 DM secret，且 `includeDmSecret=false`，必须脱敏或移除相关字段。

### 6. 是否包含 DM secret

**默认否。**

只有 Richard 勾选 `include_dm_secret=true` 才包含。

### B. JSON Import

### 1. 硬规则

1. V0.1 不允许覆盖式导入。
2. 只允许新增导入或副本导入。
3. 导入前必须备份。
4. 导入前必须校验 `appVersion` / `schemaVersion`。
5. 导入前必须校验 required fields。
6. 导入前必须校验外键。
7. 导入前必须校验枚举。
8. 导入失败必须回滚。
9. ID 冲突必须生成新 ID 映射或拒绝。
10. 不能部分导入后显示成功。

### 2. 导入流程

```text
receive JSON
 ↓
backupService.createBackup(reason=before_import)
 ↓
validate metadata
 ↓
validate required fields
 ↓
validate enums
 ↓
validate FK graph
 ↓
create id mapping
 ↓
transaction write in dependency order
 ↓
write CampaignLog import event
 ↓
return import summary
```

### 3. ID 冲突策略

Alpha 不做完整导入。Beta/Final 策略：

```text
campaign-copy import 默认生成新 ID mapping
```

所有关系必须同步映射。

### C. Markdown Export

### 1. 按 Session 导出

Markdown 必须包含：

1. Session 标题。
2. Session 时间。
3. 地点。
4. 日志。
5. 骰子。
6. DM 裁定。
7. 战斗摘要。
8. 奖励。
9. AI confirmed summary，可选。
10. 默认不包含 DM secret。

### 2. 导出结构建议

```md
# Session: 标题

- Campaign: xxx
- Time: started_at - ended_at
- Location: xxx

## Summary

## Logs

## Dice Rolls

## DM Rulings

## Combat

## Rewards

## Pending Items
```

### D. Backup

### 1. 必须支持

1. 手动备份。
2. 导入前备份。
3. 恢复前备份。
4. 批量删除前备份。
5. 启动或每日首次启动备份，可选。
6. 备份 metadata。
7. 备份恢复失败不破坏当前数据库。
8. 备份文件损坏时拒绝恢复。
9. 备份保留策略。

### 2. 备份文件格式

```text
/data/backups/
  backup_20260603_120000_before_import.sqlite
  backup_20260603_120000_before_import.metadata.json
```

metadata：

```json
{
  "id": "backup_xxx",
  "appVersion": "0.1.0",
  "schemaVersion": "0.1.0",
  "createdAt": "ISO",
  "backupType": "manual|before_import|before_restore|before_bulk_delete|startup",
  "dbPath": "./data/dnd-v0.1.sqlite",
  "filePath": "./data/backups/...sqlite",
  "checksum": "sha256",
  "status": "completed"
}
```

### 3. 恢复流程

```text
validate backup metadata
 ↓
validate checksum
 ↓
backup current database first
 ↓
close Prisma connection
 ↓
replace sqlite file atomically
 ↓
reopen Prisma connection
 ↓
run integrity check
 ↓
write backup restore log
```

失败时必须保留当前数据库。

---

## 十二、测试实施方案

### 1. 推荐测试工具

| 测试层 | 工具 |
|---|---|
| Unit | Vitest |
| Service/API | Vitest + Fastify inject / light-my-request |
| Database | Vitest + Prisma test database |
| AI Mock | Vitest + mock aiModelClient |
| E2E | Playwright，可从 Alpha smoke 开始 |
| 文件测试 | Node fs + temp directory |

### 2. 测试目录

```text
server/src/tests/unit/
server/src/tests/service/
server/src/tests/database/
server/src/tests/ai-mock/
apps/web/src/tests/e2e/
```

### 3. Unit Tests

必须自动化：

1. dice parser。
2. ability modifier。
3. proficiency bonus。
4. advantage / disadvantage。
5. parent_roll validation。
6. RuleEntry no-match。
7. AI JSON validation。

### 4. Service Tests

必须自动化：

1. campaignService。
2. sessionService。
3. characterService。
4. diceService。
5. campaignLogService。
6. aiDraftService。
7. stateChangeCandidateService。
8. backupService。
9. importExportService。

### 5. Database Tests

必须自动化：

1. Prisma schema relation。
2. P0 + P1 table creation。
3. soft delete references。
4. schemaVersion migration。
5. ID conflict import。
6. parent_roll_id self/cycle validation。

### 6. AI Mock Tests

必须自动化：

1. valid AI JSON。
2. invalid AI JSON。
3. `direct_write=true`。
4. `write_to_table` / `apply_now`。
5. fake RuleEntry source。
6. missing source_log_id。
7. AI output `status=applied`。
8. Defiance 原文污染。
9. DM secret 泄漏。
10. AI 修改 DiceRoll。

### 7. E2E Tests

Alpha 至少一条 smoke：

```text
create campaign
create session
create character
create NPC / Location / Quest
roll dice
write log
export JSON
manual backup
restart persistence
```

Beta / Final 增加：

```text
create combat
add encounter creature
attack roll / damage roll
DM confirm hp change
mock AI session summary
mock AI state candidates
export Markdown by Session
import JSON as copy
restore backup
```

### 8. Recovery Tests

必须自动化或半自动：

1. backup before import。
2. import failure rollback。
3. restore backup。
4. corrupted backup handling。
5. application restart persistence。
6. database write failure rollback。
7. disk full simulation。
8. AI timeout does not affect formal data。

### 9. 各阶段必须跑哪些测试

| 阶段 | 必跑测试 |
|---|---|
| Alpha | Unit: dice/parser/calculation/AI validation；Service: campaign/session/character/dice/log/aiDraft/backup/export；E2E smoke；restart persistence。 |
| Beta | Alpha 全部 + combat/encounter/ruleEntry/stateCandidate/Markdown/import-copy/AI mock。 |
| Final | Beta 全部 + recovery/corrupted backup/rollback/DM secret/Defiance Mission 1-3 structured E2E。 |

### 10. 可以先手动验收的测试

Alpha 可先手动验收：

1. UI 布局是否顺手。
2. 日志列表搜索体验。
3. AI 草稿内容是否可读。
4. 导出文件人工打开查看。

必须自动化：

1. DiceRoll 核心计算。
2. DiceRoll 不可变字段。
3. CampaignLog 快照。
4. AI 禁止字段扫描。
5. 导入失败回滚。
6. 备份恢复不破坏当前库。

---

## 十三、Claude Code 分阶段开发任务单

### Phase 0：项目初始化

| 项目 | 内容 |
|---|---|
| 目标 | 建立项目结构、TS、lint/format、Prisma/SQLite、测试框架。 |
| 输入文档 | CTO 本文档、PRD、数据模型、QA 红线。 |
| 开发任务 | pnpm workspace；apps/web；server；Prisma；Vite；Fastify；Vitest；.env.example；README；health check。 |
| 测试任务 | health check test；启动测试；lint/typecheck。 |
| 验收标准 | `pnpm install`、`pnpm dev`、`pnpm test` 可运行；API health 返回 ok。 |
| 不允许做 | 不做业务扩张；不做账号；不做 Docker；不做桌面壳。 |
| 完成后审查 | CTO AI / 顾问 AI。 |

### Phase 1：Schema 与基础数据层

| 项目 | 内容 |
|---|---|
| 目标 | 建立 P0 + P1 Prisma schema、migration、seed、service skeleton。 |
| 输入文档 | 数据模型文档、数据模型补丁、规则边界。 |
| 开发任务 | 建 19 张 P0+P1 表；枚举；索引；软删除字段；schema_version；Prisma client；seed 最小规则样例。 |
| 测试任务 | migration test；relation test；P0+P1 table existence；soft delete reference test。 |
| 验收标准 | `pnpm db:migrate` 成功；Prisma client 可查询；seed 不含 Defiance 原文。 |
| 不允许做 | 不建完整怪物库、完整法术库、完整规则库。 |
| 完成后审查 | 数据管理 AI / CTO AI。 |

### Phase 2：Alpha 核心闭环

| 项目 | 内容 |
|---|---|
| 目标 | 跑通 P0 最小流程。 |
| 输入文档 | PRD、PRD 补丁、QA Alpha 门槛。 |
| 开发任务 | Campaign CRUD；Session start/end；Character CRUD；NPC/Location/Quest 最小 CRUD；DiceRoll；CampaignLog；AIDraft confirm/reject；JSON 基础导出；手动备份；基础 UI 8 入口中的 Alpha 部分。 |
| 测试任务 | Alpha unit/service/E2E smoke；restart persistence。 |
| 验收标准 | 能完成：建战役→建 Session→建角色/NPC/地点/任务→投骰→写日志→AI Draft 确认/拒绝→导出 JSON→备份→关闭重开。 |
| 不允许做 | 不做完整战斗 UI；不做完整 AI Session 总结；不做完整导入；不做 Markdown 导出；不做 P2。 |
| 完成后审查 | QA AI / CTO AI / 顾问 AI。 |

### Phase 3：Alpha QA 修复

| 项目 | 内容 |
|---|---|
| 目标 | 跑通 Alpha 必测项，清零阻断项。 |
| 输入文档 | QA Alpha 门槛、Alpha 运行反馈。 |
| 开发任务 | 修复数据丢失、DiceRoll、CampaignLog、AI 越权、导出缺版本、软删除断裂等问题。 |
| 测试任务 | Alpha 全量自动测试 + 手动验收。 |
| 验收标准 | Alpha 阻断项为 0。 |
| 不允许做 | 不借修 bug 扩范围到 Beta。 |
| 完成后审查 | QA AI。 |

### Phase 4：Beta P1 功能

| 项目 | 内容 |
|---|---|
| 目标 | 跑通 P1 核心流程。 |
| 输入文档 | PRD P1、规则边界、AI 架构、QA Beta 门槛。 |
| 开发任务 | 轻量战斗；CombatParticipant；Encounter Creature；攻击骰/伤害骰；DM 命中/扣血确认；RuleEntry 查询；AI Session 总结；StateChangeCandidate；Markdown Session 导出；JSON 副本导入；导入前备份/失败回滚。 |
| 测试任务 | Beta unit/service/E2E/AI mock/recovery。 |
| 验收标准 | P0+P1 基本跑通；可以开始 Defiance Mission 1-3 结构化测试。 |
| 不允许做 | 不做地图/VTT/完整 AI DM/完整规则库。 |
| 完成后审查 | QA AI / 规则档案 AI / AI 架构 AI。 |

### Phase 5：Beta QA 与 Defiance 结构化测试

| 项目 | 内容 |
|---|---|
| 目标 | 用 Defiance Mission 1-3 做结构化流程测试。 |
| 输入文档 | QA 文档、Defiance 测试剧本、PRD。 |
| 开发任务 | 准备 Mission 1-3 结构化测试数据；AI mock 总结；AI mock 候选；导出/导入副本/继续使用。 |
| 测试任务 | Mission 1-3 E2E；AI 防污染；Markdown/JSON 复盘。 |
| 验收标准 | 结构化测试流程可跑，不复制剧本文本，不内置剧本库。 |
| 不允许做 | 不将 Defiance 原文写入 seed 或正式剧本库。 |
| 完成后审查 | QA AI / 顾问 AI。 |

### Phase 6：Final 硬化

| 项目 | 内容 |
|---|---|
| 目标 | 导入导出、备份、AI 防越权、数据一致性硬化。 |
| 输入文档 | QA Final 门槛、Beta 缺陷清单。 |
| 开发任务 | 阻断项清零；AI validation 完整；backup/restore 完整；import rollback 完整；DiceRoll 不可变字段保护；CampaignLog 快照；DM secret 导出控制。 |
| 测试任务 | Final 全量自动化 + 手动验收。 |
| 验收标准 | P0+P1 通过 QA；P2 不阻塞。 |
| 不允许做 | 不引入 P3；不商业化；不多人在线；不云同步。 |
| 完成后审查 | QA AI / CTO AI / 顾问 AI。 |

---

## 十四、Claude Code 第一轮执行提示词

以下内容可直接发给 Claude Code。

```text
你是 DND跑团程序 V0.1 的 Claude Code 执行开发 AI。请只执行第一轮 Alpha 开发任务，不要扩张范围。

项目定位：
这是 Richard 自用的本地 DND 跑团辅助中控台，不是完整 AI DM，不是多人在线平台，不是完整 VTT，不是完整规则引擎，不是 D&D Beyond 复刻。

第一轮目标：
只做 Phase 0 + Phase 1 + Phase 2，也就是项目初始化、Schema v0.1.0、Alpha 核心闭环。

技术栈固定：
- 前端：React + Vite + TypeScript + Tailwind CSS + Zustand
- 后端：Node.js + Fastify + TypeScript
- 数据库：SQLite + Prisma ORM
- 测试：Vitest；E2E 可先做最小 Playwright smoke
- 包管理：pnpm workspace

目录结构要求：
- /apps/web
- /server
- /server/src/routes
- /server/src/services
- /server/src/ai
- /server/src/db
- /server/src/import-export
- /server/src/backup
- /server/src/tests
- /prisma
- /docs
- /scripts
- /data/exports
- /data/backups

Prisma schema v0.1.0 必须一次性建立 P0 + P1 表：
P0：
1. campaigns
2. sessions
3. characters
4. character_stats
5. skill_proficiencies
6. saving_throw_proficiencies
7. dice_rolls
8. campaign_logs
9. ai_drafts
10. backups

P1：
11. npcs
12. locations
13. quests
14. combats
15. combat_participants
16. encounter_creatures
17. rule_entries
18. state_change_candidates
19. rewards

P2 默认延后，不实现：
- inventory_items
- spell_resources
- world_state_summaries
- rule_collections
- favorite_rules
- export_records
- import_records

Alpha UI/API 只实现 P0 最小能力，但 NPC / Location / Quest 最小手动 CRUD 也必须进入 Alpha 闭环：
1. Campaign 创建 / 编辑 / 归档 / 软删除
2. Session 创建 / 启动 / 结束
3. Character 创建 / 查看 / 编辑，包含基础字段、六维、HP、AC、技能/豁免最小能力
4. NPC 最小手动 CRUD
5. Location 最小手动 CRUD
6. Quest 最小手动 CRUD
7. DiceRoll 基础系统：表达式、d4/d6/d8/d10/d12/d20/d100、1d20+5、2d6+3、优势、劣势、优势劣势抵消
8. DiceRoll 自动写 CampaignLog
9. CampaignLog 手动日志与投骰日志
10. AI Draft 最小流程：创建 mock draft、查看、confirm、reject；AI 不得写正式表
11. JSON 基础导出，必须包含 appVersion、schemaVersion、exportedAt
12. 手动备份，备份 metadata
13. 软删除不得破坏日志引用
14. Alpha 最小测试

DiceRoll 硬要求：
- 随机骰点只能由 diceService 生成
- 必须保存 raw_rolls、selected_roll、dropped_rolls、modifier_breakdown、total
- 必须支持 ability_key、skill_key、saving_throw_ability、damage_type、is_critical、parent_roll_id 字段
- 创建后 raw_rolls / selected_roll / modifier_breakdown / total 不可修改
- AI 不能生成骰点，不能修改 DiceRoll

CampaignLog 硬要求：
- 投骰自动写日志
- 手动日志可创建
- 状态变化写日志
- related_type + related_id + object_snapshot
- event_time 与 created_at 区分
- 日志编辑保留 revision_history

AI 硬要求：
- aiService 不得直接写正式表
- AI 输出只进入 ai_drafts 或 state_change_candidates
- Alpha 只做 AI Draft 最小 confirm/reject，不做完整 AI Session 总结
- RuleEntry 无命中时不调用 AI，返回固定提示：当前规则库未找到明确规则依据，请由 DM 临时裁定
- AI API key/model/temperature 读取 .env，禁止硬编码
- AI 服务不可用不能阻断手动流程

Import / Export / Backup 硬要求：
- Alpha 只做 JSON 基础导出和手动备份
- JSON 导出必须包含 appVersion、schemaVersion、exportedAt
- 默认不导出 DM secret
- 第一轮不做完整 JSON 导入
- 第一轮不做完整 Markdown 导出
- 备份文件放 /data/backups
- 导出文件放 /data/exports

第一轮明确不做：
1. 完整轻量战斗 UI
2. 完整 AI Session 总结
3. 完整 StateChangeCandidate applied 流程
4. 完整导入
5. 完整 Markdown 导出
6. P2 功能
7. 完整规则库
8. 完整怪物库
9. 完整法术库
10. 完整 AI DM
11. 多人在线
12. 账号系统
13. 云同步
14. 实时地图 / VTT
15. Docker / Electron / Tauri

测试要求：
必须实现 Alpha 最小测试：
- dice parser
- ability modifier
- proficiency bonus
- advantage / disadvantage
- parent_roll validation 基础
- RuleEntry no-match
- AI JSON validation 基础
- campaignService
- sessionService
- characterService
- diceService
- campaignLogService
- aiDraftService
- backupService
- exportService
- Prisma P0+P1 table creation
- soft delete references
- restart persistence smoke

第一轮输出必须包括：
1. 目录结构
2. 安装命令
3. 启动命令
4. 测试命令
5. Prisma schema
6. 已实现功能清单
7. 未实现功能清单
8. 风险清单
9. 如何继续 Phase 3 / Phase 4

开发完成后，请不要声称完成完整 V0.1。只能声称完成 Alpha 核心闭环候选。等待 QA AI 执行 Alpha 准入测试。
```

---

## 十五、CTO 最终裁决

### 1. 是否通过 CTO 技术实施审查

**通过。**

当前工程文档已经足以进入 Claude Code Alpha 开发。

### 2. 是否允许交给 Claude Code

**允许。**

但必须附带本文档第十四节的第一轮执行提示词，并明确禁止 Claude Code 自行扩张范围。

### 3. Claude Code 第一轮只做哪些 Phase

只做：

```text
Phase 0：项目初始化
Phase 1：Schema 与基础数据层
Phase 2：Alpha 核心闭环
```

### 4. 哪些内容必须等 Alpha 通过后再做

必须等 Alpha QA 通过后再做：

1. 完整轻量战斗 UI。
2. Encounter Creature 战斗完整流程。
3. RuleEntry 完整查询与解释。
4. AI Session 总结。
5. StateChangeCandidate confirmed / applied 完整流程。
6. JSON 副本导入。
7. Markdown Session 导出。
8. Defiance Mission 1-3 结构化测试。
9. Backup restore 完整流程。

### 5. 哪些内容必须严禁 Claude Code 擅自加入

严禁加入：

1. 多人在线。
2. 账号系统。
3. 云同步。
4. 实时地图 / VTT。
5. 战雾。
6. 完整 AI DM。
7. 完整规则引擎。
8. 完整角色构筑器。
9. 完整怪物库。
10. 完整法术库。
11. 插件市场。
12. 商业化系统。
13. 微服务。
14. Docker 首发部署。
15. Electron / Tauri 首发桌面壳。
16. Defiance in Phlan 原文内置。

### 6. 如果 Claude Code 发现需求冲突，应如何上报

Claude Code 不得自行裁决产品方向。发现冲突时必须输出：

```text
[需求冲突报告]
1. 冲突位置：引用文件/章节/需求编号
2. 冲突内容：A 要求 vs B 要求
3. 技术影响：数据库/API/UI/测试/AI 边界
4. 推荐最小处理：不扩张 V0.1 的修正建议
5. 是否阻塞 Alpha：是/否
6. 需要哪个部门裁决：产品/规则/数据/AI/QA/CTO/顾问
```

### 7. 进入 Claude Code 前还缺不缺文件

**不缺关键文件。**

可以进入 Alpha 开发。后续可补，但不阻塞 Alpha：

1. UI wireframe 草图。
2. Defiance Mission 1-3 结构化测试数据表。
3. 常用 RuleEntry seed 最小样例。

### 8. 是否需要顾问 AI 最后复核 Claude Code 提示词

**建议需要。**

原因：第一轮提示词是控制 Claude Code 不扩张范围的最后闸门。顾问 AI 应复核：

1. 是否没有遗漏 Alpha 核心闭环。
2. 是否没有混入 Beta/Final 大任务。
3. 是否没有削弱 QA 红线。
4. 是否明确 AI 不写正式表。
5. 是否明确 DiceRoll 不可复盘是阻断项。

### 9. 最终裁决

```text
允许进入 Claude Code Alpha 开发。
```

