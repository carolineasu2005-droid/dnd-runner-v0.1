# CC-03 后端基础架构与 Service 骨架 交付报告

## 1. 本阶段目标

建立后端分层架构（route → service → Prisma），创建 12 个 service 文件和 14 组 route 文件，实现统一错误处理、统一响应格式、事务辅助等基础设施。

本阶段不包含：前端 UI、完整 CRUD 页面、完整 AI 调用、导入功能、完整战斗流程。

## 2. 已完成内容

### 基础设施（lib/）

- [x] `server/src/lib/errors.ts` — `AppError` 类 + `ErrorCodes` 常量 + 工厂函数（notFound/validationError/notImplemented/badRequest/conflict）
- [x] `server/src/lib/response.ts` — `ApiSuccessResponse<T>` / `ApiListResponse<T>` / `ApiErrorResponse` 类型 + `withErrorHandling` / `success` / `list` 函数
- [x] `server/src/lib/transaction.ts` — `withTransaction<T>(fn)` 包装 Prisma `$transaction`，导出 `TxClient` 类型
- [x] `server/src/lib/validation.ts` — `requireField` / `requireNonEmptyString` / `validateRequiredFields` 断言
- [x] `server/src/lib/index.ts` — barrel export

### Service 层（12 个）

| Service | 实现等级 | 关键方法 |
| --- | :-: | --- |
| campaignService | A（完整） | list / getById / create(with transaction+log) / update / softDelete / hardDelete |
| sessionService | A（完整） | listByCampaign / getById / create / update / softDelete |
| diceService | A（完整） | roll（骰点+入库） / rollWithAdvantage（优势/劣势），唯一含 Math.random() |
| characterService | B（部分） | listByCampaign / getById / softDelete |
| campaignLogService | B（部分） | listByCampaign / getById / create（唯一写 CampaignLog 的 service） |
| ruleEntryService | B（部分） | list / listByCampaign / getById |
| npcService | C（骨架） | listByCampaign / getById |
| locationService | C（骨架） | listByCampaign / getById |
| questService | C（骨架） | listByCampaign / getById |
| aiDraftService | C（骨架） | listByCampaign / getById（只操作 AiDraft 表） |
| backupService | C（骨架） | list / getById |
| exportService | C（骨架） | 仅方法签名 |

### Route 层（14 组）

| Route 文件 | 注册路径 |
| --- | --- |
| healthRoutes | `GET /health` |
| metaRoutes | `GET /api/v1/meta` |
| campaignRoutes | `GET/POST /api/v1/campaigns`, `GET/PUT/DELETE /api/v1/campaigns/:campaignId` |
| sessionRoutes | `GET/POST /api/v1/campaigns/:campaignId/sessions`, `GET/PUT/DELETE /api/v1/sessions/:id` |
| characterRoutes | `GET/POST /api/v1/campaigns/:campaignId/characters`, `GET/DELETE /api/v1/characters/:id` |
| npcRoutes | `GET /api/v1/campaigns/:campaignId/npcs`, `GET /api/v1/npcs/:id` |
| locationRoutes | `GET /api/v1/campaigns/:campaignId/locations`, `GET /api/v1/locations/:id` |
| questRoutes | `GET /api/v1/campaigns/:campaignId/quests`, `GET /api/v1/quests/:id` |
| diceRoutes | `POST /api/v1/campaigns/:campaignId/dice-rolls`, `POST /api/v1/campaigns/:campaignId/dice-rolls/advantage` |
| campaignLogRoutes | `GET/POST /api/v1/campaigns/:campaignId/campaign-logs`, `GET /api/v1/campaign-logs/:id` |
| aiDraftRoutes | `GET /api/v1/campaigns/:campaignId/ai-drafts`, `GET /api/v1/ai-drafts/:id` |
| ruleEntryRoutes | `GET /api/v1/rule-entries`, `GET /api/v1/campaigns/:campaignId/rule-entries`, `GET /api/v1/rule-entries/:id` |
| backupRoutes | `GET/POST /api/v1/backups`, `GET /api/v1/backups/:id` |
| exportRoutes | `POST /api/v1/campaigns/:campaignId/exports`, `GET /api/v1/exports` |

### 修改文件

- `server/src/app.ts` — 将 `healthRoutes(app)` 改为 `registerRoutes(app)`
- `server/src/routes/index.ts` — 导入并注册全部 14 个 route 函数
- `CLAUDE.md` — 更新状态和工作规则

## 3. 未完成内容

本阶段目标内暂无未完成项。C 级 service 骨架在后续阶段会逐步补全。

## 4. 新增/修改文件清单

### 新增文件（30 个）

| 文件 | 用途 |
| --- | --- |
| `server/src/lib/errors.ts` | 统一错误类型 |
| `server/src/lib/response.ts` | 统一响应格式 |
| `server/src/lib/transaction.ts` | 事务辅助函数 |
| `server/src/lib/validation.ts` | 验证辅助函数 |
| `server/src/lib/index.ts` | barrel export |
| `server/src/services/campaignService.ts` | 战役 service |
| `server/src/services/sessionService.ts` | Session service |
| `server/src/services/characterService.ts` | 角色 service |
| `server/src/services/npcService.ts` | NPC service |
| `server/src/services/locationService.ts` | 地点 service |
| `server/src/services/questService.ts` | 任务 service |
| `server/src/services/diceService.ts` | 骰子 service（唯一随机源） |
| `server/src/services/campaignLogService.ts` | 日志 service（唯一写 CampaignLog） |
| `server/src/services/aiDraftService.ts` | AI 草稿 service |
| `server/src/services/ruleEntryService.ts` | 规则条目 service |
| `server/src/services/backupService.ts` | 备份 service |
| `server/src/services/exportService.ts` | 导出 service |
| `server/src/routes/metaRoutes.ts` | 版本信息路由 |
| `server/src/routes/campaignRoutes.ts` | 战役路由 |
| `server/src/routes/sessionRoutes.ts` | Session 路由 |
| `server/src/routes/characterRoutes.ts` | 角色路由 |
| `server/src/routes/npcRoutes.ts` | NPC 路由 |
| `server/src/routes/locationRoutes.ts` | 地点路由 |
| `server/src/routes/questRoutes.ts` | 任务路由 |
| `server/src/routes/diceRoutes.ts` | 骰子路由 |
| `server/src/routes/campaignLogRoutes.ts` | 日志路由 |
| `server/src/routes/aiDraftRoutes.ts` | AI 草稿路由 |
| `server/src/routes/ruleEntryRoutes.ts` | 规则条目路由 |
| `server/src/routes/backupRoutes.ts` | 备份路由 |
| `server/src/routes/exportRoutes.ts` | 导出路由 |

### 新增测试文件（3 个）

| 文件 | 用途 |
| --- | --- |
| `server/src/tests/lib/errors.test.ts` | 8 个测试：AppError 工厂函数 |
| `server/src/tests/routes/meta.test.ts` | 1 个测试：GET /api/v1/meta |
| `server/src/tests/routes/campaign.test.ts` | 7 个测试：Campaign CRUD 流程 |

### 修改文件（3 个）

| 文件 | 变更 |
| --- | --- |
| `server/src/app.ts` | healthRoutes → registerRoutes |
| `server/src/routes/index.ts` | 注册全部 14 个 route |
| `CLAUDE.md` | 更新状态，增加交付报告工作规则 |

## 5. API 响应格式

```
成功（单对象）: { "ok": true, "data": { ... } }
成功（列表）:   { "ok": true, "data": [...], "meta": { "total": N, "page": 1, "pageSize": 50 } }
错误:          { "ok": false, "error": { "code": "NOT_FOUND", "message": "..." } }
```

HTTP 状态码：200 成功 / 400 验证错误 / 404 未找到 / 409 冲突 / 501 未实现 / 500 内部错误。

## 6. 错误类型设计

```typescript
class AppError extends Error {
  code: string;      // 机器可读的错误码
  statusCode: number; // HTTP 状态码
  message: string;    // 人类可读的描述
}
```

错误码常量：NOT_FOUND(404)、VALIDATION_ERROR(400)、NOT_IMPLEMENTED(501)、INTERNAL_ERROR(500)、CONFLICT(409)、BAD_REQUEST(400)。

## 7. 事务边界设计

```
Route (参数解析) → withErrorHandling (错误捕获) → Service (withTransaction 包裹写入) → Prisma
```

Route 层不感知事务。每个 service 方法内部使用 `withTransaction()` 包装所有写入操作。例如 `campaignService.create()` 在一个事务中同时创建 Campaign 和初始 CampaignLog，确保原子性。

## 8. 关键约束实现

| 约束 | 实现方式 |
| --- | --- |
| Route 只负责参数解析 | Route handler 仅解析 param/query/body 后调用 service |
| 正式写入在 service 层 | Service 方法调用 Prisma，route 不直接操作数据库 |
| diceService 是唯一随机源 | 只有 `diceService.ts` 包含 `Math.random()` |
| campaignLogService 是唯一写 CampaignLog 的 service | `campaignLogService.ts` 集中管理所有 CampaignLog 写入 |
| AI 不写正式表 | `aiDraftService` 只操作 `AiDraft` 表 |

## 9. 测试命令

```bash
cd server && DATABASE_URL="file:../data/dnd-v0.1.sqlite" pnpm test
```

## 10. 测试结果

```
$ npx vitest run

 ✓ src/tests/lib/errors.test.ts (8 tests) 3ms
 ✓ src/tests/routes/meta.test.ts (1 test) 23ms
 ✓ src/tests/health.test.ts (1 test) 167ms
 ✓ src/tests/database/schema.test.ts (21 tests) 464ms
 ✓ src/tests/routes/campaign.test.ts (7 tests) 164ms

 Test Files  5 passed (5)
      Tests  38 passed (38)
   Duration  1.28s
```

全部 38 个测试通过。

## 11. 是否越界

| 越界项 | 是否实现 |
| --- | :-: |
| 前端 UI | 否 |
| 完整 CRUD 页面 | 否 |
| 完整 AI 调用 | 否 |
| 导入功能 | 否 |
| 战斗完整流程 | 否 |

未发现越界实现。

## 12. 当前风险与问题

### 已识别风险

1. **Route 响应格式一致性** — 当前所有 route handler 使用 `withErrorHandling` + `success()`/`list()` 组合返回。后续开发中如有漏用 `success()` 直接返回原始数据，会导致响应格式不一致。建议在 Fastify 的 `reply.hooks` 或 `serializer` 中增加统一格式校验。

2. **Service 骨架完整性** — C 级 service（npc/location/quest/aiDraft/backup/export）当前仅提供 list/getById，create/update 方法标记为 `notImplemented()`。进入 CC-04 后需要逐一补全。

3. **事务粒度** — 当前 `withTransaction` 在 service 方法内部调用。如果 route 层需要跨多个 service 调用的事务，当前设计不支持。后续可通过在 route 层控制事务边界来解决，或使用 Saga 模式。

4. **Fastify + ESM 路径解析** — 所有 import 使用 `.js` 后缀（Fastify 5 + ESM 要求）。tsx 在开发时能正确解析，但在 tsc 编译时需要确保 `moduleResolution` 配置正确。

## 13. 阶段结论

**CC-03 后端基础架构与 Service 骨架已完成。**

- 5 个基础设施文件（错误/响应/事务/验证）
- 12 个 service 文件（3 个完整、3 个部分、6 个骨架）
- 14 组 route 文件（含 health + meta）
- 38 个测试全部通过
- 无越界实现

**建议进入 CC-04。**
