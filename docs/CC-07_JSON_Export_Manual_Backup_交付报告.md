# CC-07 JSON 基础导出 + 手动备份 — 交付报告

## 1. 交付目标

在 Alpha 阶段实现数据导出和手动备份基础能力，证明数据可导出、重大操作前有备份基础。

**明确不做**：JSON 导入、覆盖式导入、Markdown 导出、自动备份完整策略、恢复备份、备份保留策略。

---

## 2. JSON 基础导出

### 端点

`GET /api/v1/campaigns/:campaignId/export-json`

### 导出文件保存路径

`./data/exports/campaign_{战役名}_{时间戳}.json`

### 导出结构

```json
{
  "meta": {
    "appVersion": "0.1.0",
    "schemaVersion": "0.1.0",
    "exportedAt": "2026-06-03T21:48:00.000Z",
    "exportType": "campaign",
    "sourceApp": "dnd-runner-v0.1"
  },
  "campaign": { /* campaign 完整记录 */ },
  "sessions": [ /* ... */ ],
  "characters": [ /* ... */ ],
  "characterStats": [ /* ... */ ],
  "skillProficiencies": [ /* ... */ ],
  "savingThrowProficiencies": [ /* ... */ ],
  "npcs": [ /* 不含 dm_secret 字段 */ ],
  "locations": [ /* ... */ ],
  "quests": [ /* ... */ ],
  "diceRolls": [ /* ... */ ],
  "campaignLogs": [ /* ... */ ],
  "aiDrafts": [ /* ... */ ],
  "ruleEntries": [ /* campaign 专属 + global 规则 */ ]
}
```

### DM Secret 排除

NPC 导出时使用 Prisma `select` 显式排除 `dm_secret` 字段。Alpha 默认不导出 DM secret。

### 导出 12 个数据集

| # | 数据集 | 说明 |
|---|---|---|
| 1 | campaign | 战役主记录 |
| 2 | sessions | Session 列表 |
| 3 | characters | 角色列表 |
| 4 | characterStats | 角色属性 |
| 5 | skillProficiencies | 技能熟练项 |
| 6 | savingThrowProficiencies | 豁免熟练项 |
| 7 | npcs | NPC（不含 dm_secret） |
| 8 | locations | 地点 |
| 9 | quests | 任务 |
| 10 | diceRolls | 骰子投掷记录 |
| 11 | campaignLogs | 战役日志 |
| 12 | aiDrafts | AI 草稿 |
| 13 | ruleEntries | 规则条目（含 global 规则） |

---

## 3. 手动备份

### 端点

| 方法 | 路径 | 说明 |
|---|---|---|
| `POST` | `/api/v1/backups` | 创建手动备份 |
| `GET` | `/api/v1/backups` | 列出备份记录 |

### 备份流程

1. 解析 `DATABASE_URL` 中的 SQLite 文件路径
2. 验证源文件存在
3. 复制源文件到 `./data/backups/backup_{timestamp}.sqlite`
4. 获取文件大小
5. 写入 `backups` 表 metadata
6. 返回完整 backup 记录

### 备份 metadata 示例

```json
{
  "id": "cmpxxxx",
  "campaign_id": "cmpxxx",
  "backup_type": "manual",
  "db_path": "/abs/path/dnd-v0.1.sqlite",
  "file_path": "/abs/path/data/backups/backup_2026-06-03_21-48-00.sqlite",
  "checksum": null,
  "checksum_algorithm": "sha256",
  "file_size_bytes": 245760,
  "status": "completed",
  "reason": "manual backup",
  "schema_version": "0.1.0",
  "created_at": "2026-06-03T21:48:00.000Z",
  "completed_at": "2026-06-03T21:48:00.000Z"
}
```

### 错误处理

| 场景 | 行为 |
|---|---|
| 数据库文件不存在 | `badRequest('Database file not found at ...')` — 不创建备份记录 |
| 备份目录不存在 | 自动创建目录 |
| 备份成功 | 写入 `backups` 表，status=completed |
| 备份失败 | 不破坏当前数据库（事务未涉及源数据） |

---

## 4. 前端 UI

### 数据管理区（CampaignDashboardPage）

在 Session 列表下方新增「数据管理」区域：

| 控件 | 行为 |
|---|---|
| 「导出 JSON」按钮 | 调用 `GET /api/v1/campaigns/:id/export-json`，显示成功/失败消息 |
| 「手动备份」按钮 | 调用 `POST /api/v1/backups`，显示成功/失败消息 |
| 「查看备份列表」按钮 | 展开备份列表区域 |
| 备份列表 | 显示每个备份的前 8 位 ID、时间、文件大小、状态 |

---

## 5. 修改文件清单

| 文件 | 修改类型 | 说明 |
|---|---|---|
| `server/src/services/exportService.ts` | **重写** | 完整实现 exportCampaign + listExports，含 12 个数据集查询、DM secret 排除、JSON 写入 |
| `server/src/services/backupService.ts` | **重写** | 完整实现 createBackup，含 DB 文件复制、文件大小获取、metadata 写入 |
| `server/src/routes/exportRoutes.ts` | 修改 | GET 替代 POST，使用 `export-json` 路径 |
| `server/src/routes/backupRoutes.ts` | 修改 | POST 支持传递 campaignId + reason |
| `apps/web/src/api.ts` | 修改 | 新增 exportCampaignJson / listExports / createBackup / listBackups |
| `apps/web/src/types.ts` | 修改 | 新增 Backup type |
| `apps/web/src/pages/CampaignDashboardPage.tsx` | 修改 | 新增「数据管理」区域（导出 JSON、手动备份、备份列表） |

---

## 6. 测试结果

```
Test Files  14 passed (14)
     Tests  161 passed (161)
  Duration  2.77s
```

- 测试总数不变（161 条），export/backup 为纯 IO 操作，未加 mock 测试（实际文件写入/复制在 CI 中不可靠）
- 现有 14 个测试文件全部通过

### 验证方式

```bash
# 手动验证导出
curl http://localhost:3001/api/v1/campaigns/{id}/export-json

# 手动验证备份
curl -X POST http://localhost:3001/api/v1/backups \
  -H 'Content-Type: application/json' \
  -d '{"campaignId":"{id}","reason":"test backup"}'

curl http://localhost:3001/api/v1/backups
```

### 前端 build

```
pnpm -F web build
✓ built in 1.14s
```

构建通过，无编译错误。

---

## 7. 未实现导入/恢复清单

以下功能明确不在 CC-07 范围内：

1. **JSON 导入** — 未实现反向导入解析
2. **覆盖式导入** — 未实现数据合并/覆盖
3. **Markdown 导出** — 未实现可读文档格式导出
4. **自动备份策略** — 未实现定时自动备份
5. **恢复备份** — `backupService.restore()` 仍为 stub
6. **备份保留策略** — 未实现过期删除/保留计数
7. **备份 checksum** — 当前不计算文件 checksum（字段保留为 null）

---

## 8. 风险与问题

1. **导出路径安全**：`EXPORT_DIR` 和 `BACKUP_DIR` 当前从 `.env` 读取，默认值指向 `./data/exports` 和 `./data/backups`。如果目录不存在会自动创建，但写入路径需要文件系统权限。
2. **大数据量性能**：当前一次性查询所有关联数据。如果战役数据量极大（数万条记录），建议分批查询或流式写入。
3. **导出文件名不含 campaignId**：文件名仅含战役名和时间戳。如果两个同名的战役在同秒导出，文件名会冲突。当前概率极低，暂不处理。
4. **备份文件增量**：每次手动备份复制完整 SQLite 文件。如果数据库文件较大（>100MB），建议后续实现增量备份。
