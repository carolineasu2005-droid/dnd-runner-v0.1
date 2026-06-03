# CC-07 JSON 基础导出 + 手动备份 — 修订补丁交付报告

## 1. 修订目标

针对顾问 AI 对 CC-07 的审查意见，在 **不进入 CC-08** 的前提下修复以下问题：

1. **缺少 Export/Backup 自动化测试** — 新增 `exportService.test.ts`（12 条）+ `backupService.test.ts`（9 条）
2. **JSON 顶层字段结构不符合约定** — 版本字段（appVersion/schemaVersion/exportedAt/exportType/sourceApp）上升到顶层
3. **DM secret 排除范围不够明确** — 明确 npcs.dm_secret、campaign.dm_notes、aiDrafts.context_snapshot 排除策略并测试
4. **导出文件名可能冲突** — 文件名增加 campaignId 前缀 + 毫秒级时间戳

---

## 2. Export 自动化测试说明

**测试文件**: `server/src/tests/services/exportService.test.ts`

| # | 测试 | 预期 |
|---|---|---|
| 1 | 导出成功并写入文件 | 文件存在，文件名包含 campaignId |
| 2 | 顶层版本字段 | appVersion=0.1.0, schemaVersion=0.1.0, exportedAt、exportType、sourceApp |
| 3 | 导出全部 13 个数据集 | 每个数据集都存在且非空 |
| 4 | npcs.dm_secret 排除 | npc 对象中无 dm_secret 字段 |
| 5 | campaign.dm_notes 排除 | campaign 对象中无 dm_notes 字段 |
| 6 | aiDrafts.context_snapshot 排除 | aiDraft 对象中无 context_snapshot 字段 |
| 7 | campaignLogs.dm_only 包含 | dm_only 日志被包含（全量备份导出） |
| 8 | RuleEntry 双范围 | 同时包含 campaign 专属 + global 规则 |
| 9 | 非存在 campaignId | 返回 404 error |
| 10 | 连续导出唯一文件名 | 10ms 间隔两次导出文件名不同 |
| 11 | 导出文件列表 | listExports 返回已导出文件 |
| 12 | campaign 名称/元数据正确 | campaign.name 保留，版本字段存在 |

**测试隔离**：使用 `EXPORT_TEST_` 前缀避免被其他测试文件的 `afterAll` 误清理；使用临时目录 `data/test-exports`。

---

## 3. Backup 自动化测试说明

**测试文件**: `server/src/tests/services/backupService.test.ts`

| # | 测试 | 预期 |
|---|---|---|
| 1 | 创建 sqlite 备份文件 | 备份文件存在于磁盘 |
| 2 | 备份 metadata 写入 backups 表 | campaign_id、reason、status=completed 完整 |
| 3 | 备份文件大小 >0 | file_size_bytes 与 fs.stat 一致 |
| 4 | 自动创建备份目录 | 目录不存在时 `fs.mkdir` 自动创建 |
| 5 | 不修改源数据库 | 备份前后 campaign 数据不变 |
| 6 | 数据库文件不存在返回错误 | `badRequest`，不创建 metadata |
| 7 | 备份列表排序 | 按 created_at desc |
| 8 | getById 查询 | 按 ID 找到备份 |
| 9 | getById 不存在 | 404 notFound |

**测试隔离**：使用 `BACKUP_TEST_` 前缀 + 独立临时备份目录（含时间戳避免并行冲突）。

---

## 4. JSON 顶层结构修正

**修正前**（meta 嵌套）：

```json
{
  "meta": {
    "appVersion": "0.1.0",
    "schemaVersion": "0.1.0",
    "exportedAt": "...",
    "exportType": "campaign",
    "sourceApp": "dnd-runner-v0.1"
  },
  "campaign": {}
}
```

**修正后**（5 个版本字段在顶层 + meta 可选）：

```json
{
  "appVersion": "0.1.0",
  "schemaVersion": "0.1.0",
  "exportedAt": "2026-06-03T21:56:00.000Z",
  "exportType": "campaign",
  "sourceApp": "dnd-runner-v0.1",
  "campaign": {},
  "sessions": [],
  "characters": [],
  ...
}
```

---

## 5. DM secret 默认排除策略

### 裁决表

| 表 | DM 敏感字段 | 策略 | 说明 |
|---|---|---|---|
| `campaigns` | `dm_notes` | **排除** | 使用 Prisma `select` 显式排除 |
| `npcs` | `dm_secret` | **排除** | 使用 Prisma `select` 显式排除 |
| `locations` | 无 dedicated dm_secret | **全部导出** | `notes` 为通用备注，不视为 DM secret |
| `quests` | 无 dedicated dm_secret | **全部导出** | `notes` 为通用备注，不视为 DM secret |
| `aiDrafts` | `context_snapshot` | **排除** | 使用 Prisma `select` 显式排除 |
| `campaignLogs` | `visibility = dm_only` | **包含** | 此为 **Richard 私人全量备份导出**，不是玩家可见导出 |

### 执行方式

所有排除通过 Prisma `select` 实现，在查询层面即不获取敏感字段。测试验证：
- `npcs.dm_secret` 在导出 JSON 中为 `undefined`
- `campaign.dm_notes` 在导出 JSON 中为 `undefined`
- `aiDrafts.context_snapshot` 在导出 JSON 中为 `undefined`
- `campaignLogs` 中 `visibility = dm_only` 的日志在导出 JSON 中可见

---

## 6. 导出文件名冲突修正

**文件名格式**：

```
campaign_{safeName}_{campaignId}_{YYYYMMDD_HHmmss_SSS}.json
```

| 组成部分 | 示例 | 说明 |
|---|---|---|
| `safeName` | `TEST_Export_Campaign` | 过滤非法文件名字符，截取前 48 字符 |
| `campaignId` | `cmpy4rfqs000` | 前 12 字符的 cuid |
| `timestampMs` | `20260603_215600_123` | 到毫秒级的时间戳 |

**测试验证**：两次连续导出（间隔 10ms）文件名不同、文件路径不同。

---

## 7. 修改文件清单

| 文件 | 修改类型 | 说明 |
|---|---|---|
| `server/src/services/exportService.ts` | 修改 | 版本字段上升到顶层；campaign select 排除 dm_notes；文件名增加 campaignId + ms |
| `server/src/services/backupService.ts` | 修改 | `BACKUP_DIR` 从模块级 const 改为 `getBackupDir()` 函数，支持运行时动态切换 |
| `server/src/tests/services/exportService.test.ts` | **新增** | 12 条测试：导出结构、字段排除、文件名唯一性、不存在的 campaign |
| `server/src/tests/services/backupService.test.ts` | **新增** | 9 条测试：备份文件、metadata、目录创建、DB 不存在、不修改源数据、列表、getById |

---

## 8. 新增/修改测试清单（+21 条）

### Export 测试（+12 条）

| # | 测试 | 预期 |
|---|---|---|
| 1 | 导出成功并写入文件 | 文件存在 |
| 2 | 顶层版本字段 | appVersion/schemaVersion/exportedAt/exportType/sourceApp |
| 3 | 全部 13 个数据集 | 存在且非空 |
| 4 | npcs.dm_secret 排除 | 不在 JSON 中 |
| 5 | campaign.dm_notes 排除 | 不在 JSON 中 |
| 6 | aiDrafts.context_snapshot 排除 | 不在 JSON 中 |
| 7 | dm_only campaignLog 包含 | 全量备份导出包含 dm_only |
| 8 | campaign + global RuleEntry 双范围 | 两类规则都存在 |
| 9 | 不存在 campaignId 错误 | notFound |
| 10 | 连续导出唯一文件名 | 两次文件名不同 |
| 11 | listExports | 已导出文件可列表 |
| 12 | campaign 元数据 | 名称保留，版本字段存在 |

### Backup 测试（+9 条）

| # | 测试 | 预期 |
|---|---|---|
| 1 | 创建 sqlite 备份文件 | 文件存在于磁盘 |
| 2 | metadata 写入 backups 表 | 字段完整，status=completed |
| 3 | 文件大小 >0 | file_size_bytes 匹配 |
| 4 | 自动创建备份目录 | 目录不存在时自动创建 |
| 5 | 不修改源数据库 | 数据不变 |
| 6 | DB 不存在返回 badRequest | 不创建 metadata |
| 7 | 备份列表 desc 排序 | 按 created_at |
| 8 | getById | 按 ID 找到 |
| 9 | getById 不存在 | notFound |

---

## 9. 测试命令

```bash
pnpm test
```

等价于：

```bash
pnpm -F server test
```

---

## 10. 测试结果

```
Test Files  16 passed (16)
     Tests  182 passed (182)
  Duration  3.60s
```

测试增长：161 → 182（+21 条）

| 测试文件 | 通过数 | 说明 |
|---|---|---|
| `exportService.test.ts` | **12** | **新增** — 导出结构、字段排除、文件名 |
| `backupService.test.ts` | **9** | **新增** — 备份文件、metadata、目录、错误 |
| 其余 14 个文件 | 161 | 不变 |
| **总计** | **182** | **全部通过** |

---

## 11. 前端 build 结果

```bash
pnpm -F web build
✓ built in 1.22s
```

构建通过，无编译错误。

---

## 12. 是否仍然没有进入 CC-08

**是**。本次修订严格限定在 CC-07 范围内：

- 未实现 JSON 导入
- 未实现 Markdown 导出
- 未实现自动备份完整策略
- 未实现备份恢复
- 未实现 AI
- 未实现战斗 UI
- 未新增 Beta/Final 功能

---

## 13. 是否建议进入 CC-08

**建议进入 CC-08**。CC-07 已完成：

- JSON 基础导出（13 个数据集 + 5 个顶层版本字段 + DM secret 排除）
- 导出文件名含 campaignId + 毫秒时间戳，无冲突风险
- 手动备份（文件复制 + metadata 写入 backups 表）
- 前端数据管理 UI（导出 JSON + 手动备份 + 备份列表）
- Export 测试 12 条、Backup 测试 9 条
- 测试总数 182 条，全部确定性通过

---

## 14. 仍需顾问 AI 审查的问题

1. **CampaignLog dm_only 包含策略**：当前导出包含 `visibility = dm_only` 的日志。已在报告中说明这是 Richard 私人全量备份导出。如需改为不包含，需增加 PRisma filter `visibility: { not: 'dm_only' }`。
2. **Export/Backup 路径安全**：EXPORT_DIR 和 BACKUP_DIR 从环境变量读取，测试中动态覆盖。生产环境中需确保目录写入权限。
3. **备份 checksum**：当前 `backups.checksum` 字段为 null。如需数据完整性验证，建议后续实现 SHA-256 校验。
4. **测试隔离**：Export 和 Backup 测试使用独立前缀（`EXPORT_TEST_`、`BACKUP_TEST_`）避免被其他测试文件的 `afterAll` 清理。这是对共享测试数据库的折衷方案。
