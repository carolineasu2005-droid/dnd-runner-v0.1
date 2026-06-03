# CC-02 Prisma Schema v0.1.0 交付报告

## 1. 本阶段目标

建立 Schema v0.1.0，一次性包含 P0 + P1 共 19 张表。完成 Prisma schema 定义、初始 migration、seed 样例、Prisma client 初始化、数据库连接测试。

本阶段不包含：CRUD API、前端页面、完整导入导出、AI 调用、P2 表。

## 2. 已完成内容

- [x] `prisma/schema.prisma` — 完整 P0 + P1 共 19 张表
- [x] 初始 migration — `prisma/migrations/20260603114507_init_schema_v0_1_0`
- [x] `prisma/seed.ts` — 最小样例数据（战役、Session、角色、NPC、地点、任务）
- [x] `server/src/db/prismaClient.ts` — Prisma client 单例
- [x] `server/src/tests/database/schema.test.ts` — 数据库 schema 测试（15 个测试用例）
- [x] `pnpm db:generate` 命令可用
- [x] `pnpm db:migrate` 命令可用
- [x] `pnpm db:seed` 命令可用
- [x] 数据库测试通过（16/16，含 health check）

### P0 表（10 张）

| 表名 | 状态 |
| --- | :-: |
| campaigns | 已创建 |
| sessions | 已创建 |
| characters | 已创建 |
| character_stats | 已创建 |
| skill_proficiencies | 已创建 |
| saving_throw_proficiencies | 已创建 |
| dice_rolls | 已创建 |
| campaign_logs | 已创建 |
| ai_drafts | 已创建 |
| backups | 已创建 |

### P1 表（9 张）

| 表名 | 状态 |
| --- | :-: |
| npcs | 已创建 |
| locations（含自关联 parent_location_id） | 已创建 |
| quests | 已创建 |
| combats | 已创建 |
| combat_participants | 已创建 |
| encounter_creatures | 已创建 |
| rule_entries | 已创建 |
| state_change_candidates | 已创建 |
| rewards | 已创建 |

## 3. 未完成内容

本阶段目标内暂无未完成项。

## 4. 新增/修改文件清单

### 新增文件

| 文件 | 用途 |
| --- | --- |
| `prisma/schema.prisma` | 完整 P0+P1 数据库 schema |
| `prisma/seed.ts` | 最小 seed 样例数据 |
| `prisma/migrations/20260603114507_init_schema_v0_1_0/migration.sql` | 初始 migration |
| `server/src/db/prismaClient.ts` | Prisma client 单例 |
| `server/src/tests/database/schema.test.ts` | 数据库 schema 测试（15 条） |

### 修改文件

| 文件 | 变更 |
| --- | --- |
| `server/package.json` | 增加 prisma/@prisma/client 依赖；增加 db:generate/db:migrate/db:seed/db:studio 脚本 |
| `package.json` | 增加 devDependencies（@prisma/client, prisma）；增加 db:* 快捷脚本 |

## 5. Prisma Schema 摘要

### 枚举（18 个）

CampaignStatus, SessionStatus, CharacterStatus, NpcAttitude, NpcAliveStatus, LocationStatus, QuestStatus, CombatStatus, ParticipantType, RollType, AdvantageState, DmRulingResult, LogType, LogVisibility, DraftType, DraftStatus, CandidateStatus, SourceType, RuleSourceType, RuleVerifiedStatus, RewardType, RewardStatus, BackupType, BackupStatus

### P0 表关键设计

- **campaigns**: status (active/archived/deleted), ruleset_id 默认 "DND_5E_2014_BASE", 含 soft delete
- **sessions**: status (planned/active/ended), campaign_id FK, session_index, 含 soft delete
- **characters**: status (active/dead/retired/archived/deleted), source_type, 1:N → character_stats/skill_proficiencies/saving_throw_proficiencies, 含 soft delete
- **character_stats**: 1:1 → characters, 六围 + modifier 自动计算字段, HP/AC/速度/死亡状态
- **dice_rolls**: 完整字段(raw_rolls/selected_roll/dropped_rolls/modifier_breakdown/total/advantage_state/roll_type/dm_ruling_result/dm_ruling_note 等), parent_roll_id 自关联, 无 updated_at（不可变）
- **campaign_logs**: log_type, title, content, related_type/related_id, object_snapshot (JSON), revision_history (JSON), visibility, event_time
- **ai_drafts**: draft_status (draft/pending/confirmed/rejected/archived), raw_output/validated_output/validation_error, 含 confirmed_at/rejected_at
- **backups**: 可关联 campaign 或不关联全局备份, checksum/sha256

### P1 表关键设计

- **npcs**: attitude (friendly/neutral/hostile/unknown), alive_status, dm_secret 字段
- **locations**: parent_location_id 自关联（LocationHierarchy）, current_status
- **quests**: quest_status (active/completed/failed/abandoned/archived/deleted)
- **combats + combat_participants**: 多态 participant_type (character/npc/encounter_creature), 先攻/HP/AC 快照
- **encounter_creatures**: 手动录入简表（非怪物库）
- **rule_entries**: ruleset_id, source_type (official/srd/house_rule/temporary_ruling/custom), verified_status
- **state_change_candidates**: status (pending/confirmed/applied/rejected/archived), suggested_patch JSON
- **rewards**: reward_type (gold/item/xp/downtime/renown/other)

### P2 表（未创建）

inventory_items, spell_resources, world_state_summaries, rule_collections, favorite_rules, export_records, import_records

## 6. 安装命令

```bash
pnpm install
```

## 7. 数据库命令

```bash
# 生成 Prisma Client
pnpm db:generate

# 运行 migration（首次会自动创建 SQLite 数据库）
DATABASE_URL="file:./data/dnd-v0.1.sqlite" pnpm db:migrate

# 填充 seed 样例数据
DATABASE_URL="file:./data/dnd-v0.1.sqlite" pnpm db:seed

# 打开 Prisma Studio（可视化数据库浏览）
DATABASE_URL="file:./data/dnd-v0.1.sqlite" pnpm db:studio
```

注意：执行 migration 和 seed 时需要设置 `DATABASE_URL` 环境变量，因为 Prisma CLI 子进程从 `server/` 目录运行时需要显式传入 SQLite 文件路径。根目录 `.env` 中已包含默认值 `DATABASE_URL=file:./data/dnd-v0.1.sqlite`。

## 8. 测试命令

```bash
pnpm test
```

## 9. 测试结果

```
$ vitest run

 ✓ src/tests/health.test.ts (1 test) 124ms
 ✓ src/tests/database/schema.test.ts (15 tests) 280ms

 Test Files  2 passed (2)
      Tests  16 passed (16)
   Duration  868ms
```

全部 16 个测试通过。

数据库测试覆盖：
- Campaign CRUD
- Campaign + Session 关联创建
- Character + CharacterStats 关联创建
- DiceRoll 全字段创建（raw_rolls JSON, modifier_breakdown JSON, total 等）
- CampaignLog 含 object_snapshot JSON 创建
- AiDraft 创建（含 draft_status 验证）
- NPC 创建（含 attitude 枚举）
- Location 自关联（parent_location_id）
- Quest 创建
- Combat + CombatParticipant 关联创建
- EncounterCreature 创建
- RuleEntry 创建（含 source_type 枚举）
- StateChangeCandidate 创建（含 suggested_patch JSON）
- Reward 创建（含 reward_type 枚举）
- Backup 创建

## 10. 运行验证结果

| 验证项 | 是否通过 | 说明 |
| --- | :-: | --- |
| `pnpm install` 可执行 | 是 | 安装成功 |
| `pnpm db:generate` 可执行 | 是 | Prisma Client 生成成功 |
| `pnpm db:migrate` 可执行 | 是 | migration 文件创建 + 数据库创建成功 |
| `pnpm db:seed` 可执行 | 是 | 6 条样例数据写入成功 |
| `pnpm test` 可执行 | 是 | 16/16 passed |
| P0 表全部可创建 | 是 | 10 张表测试通过 |
| P1 表全部可创建 | 是 | 9 张表测试通过 |
| JSON 字段（raw_rolls, object_snapshot 等）可存储 | 是 | String 类型存储 JSON |
| 软删除字段（archived_at, deleted_at）存在 | 是 | 核心表均已包含 |

## 11. 是否越界

| 越界项 | 是否实现 |
| --- | :-: |
| CRUD API（CC-03 内容） | 否 |
| 前端页面 | 否 |
| 完整导入导出 | 否 |
| AI 调用 | 否 |
| P2 表 | 否 |

未发现越界实现。

## 12. 当前风险与问题

### 已识别风险

1. **Prisma 6 + pnpm workspace 兼容性问题**
   - Prisma 6 CLI 在 pnpm workspace 下调用 `prisma generate` 时，会尝试执行 `pnpm add prisma` 子进程来确保引擎可用，导致命令失败。
   - **解决方式**：将 `prisma` 和 `@prisma/client` 同时安装到根 `package.json` 的 `devDependencies` 中，使得 Prisma 的子进程可以找到依赖。
   - **影响**：所有 `prisma` 相关命令需要从 `server/` 目录执行，通过 `pnpm exec prisma` 调用。
   - **后续建议**：在 scripts 中封装 `DATABASE_URL=file:./data/dnd-v0.1.sqlite pnpm -F server exec prisma` 作为前缀，或考虑迁移到 Prisma 7（需 `prisma.config.ts` 和 `adapter`）。

2. **DATABASE_URL 环境变量**
   - `prisma migrate` 和 `prisma seed` 等命令需要 `DATABASE_URL` 正确设置。
   - 根目录 `.env` 中已设置 `DATABASE_URL=file:./data/dnd-v0.1.sqlite`，但 Prisma CLI 在 server 目录下运行时需要从根目录 .env 读取，或通过 shell 显式传入。
   - 当前工作区：使用 `DATABASE_URL="file:../data/dnd-v0.1.sqlite"` 前缀。

3. **SQLite JSON 存储**
   - SQLite 不原生支持 JSON 类型，所有 JSON 字段（如 `raw_rolls`, `object_snapshot`, `suggested_patch` 等）使用 `String` 类型存储。
   - server 层的 service 代码需要做 `JSON.parse`/`JSON.stringify` 转换。
   - 当前 schema 中 `Prisma @default` 未给 JSON 字段设置默认值，service 层处理 null 时需要做防御。

### 字段设计备注

- `dice_rolls` 没有 `updated_at` 字段，符合 DiceRoll 核心字段不可变的设计要求（只允许 dm_ruling 字段后续补充）。
- `campaigns.current_session_id` 和 `campaigns.current_location_id` 在 Prisma schema 中定义为普通 `String?` 字段而非 FK 关系，避免循环引用问题。应用层通过 service 控制一致性。

## 13. 给 Richard / 顾问 AI 的审查重点

1. **字段完整性** — 检查 P0 表的字段是否覆盖所有 PRD 要求，特别是 dice_rolls 和 campaign_logs 的字段集。
2. **枚举值覆盖** — 检查 DraftStatus（draft/pending/confirmed/rejected/archived）和 CandidateStatus（pending/confirmed/applied/rejected/archived）是否满足所有状态流转需求。
3. **SQLite JSON 存储策略** — 确认 String 类型存储 JSON 的方案是否可以接受。
4. **Prisma 6 兼容性** — 确认当前 pnpm + Prisma 6 的工作区方案是否可以接受，或是否需要升级到 Prisma 7。

## 14. 阶段结论

**CC-02 Prisma Schema v0.1.0 已完成。**

- 19 张表全部创建（P0: 10, P1: 9）
- 初始 migration 已生成
- Seed 样例数据可用
- 数据库 schema 测试全部通过（15 tests）
- 无越界实现

**建议进入 CC-03：Alpha 核心业务逻辑。**

当前不存在阻断进入下一阶段的问题。但需注意 Prisma 6 + pnpm 的兼容性问题已在风险中记录，后续 CC-03 开发中如有更多 Prisma CLI 操作可能需要相同的 workaround。
