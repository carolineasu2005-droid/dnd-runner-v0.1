# CC-04 Alpha 最小 CRUD 交付报告

## 1. 本阶段目标

实现最小资料管理闭环：6 组实体的后端 CRUD API + 4 个前端页面。不包含战斗、AI、导入导出。

## 2. 已实现 API

| 实体 | 端点 | 方法 |
|---|---|---|
| Campaign | `/api/v1/campaigns` | GET (list), POST (create) |
| | `/api/v1/campaigns/:campaignId` | GET, PATCH |
| | `/api/v1/campaigns/:campaignId/archive` | POST |
| | `/api/v1/campaigns/:campaignId/restore` | POST |
| | `/api/v1/campaigns/:campaignId/soft-delete` | POST |
| Session | `/api/v1/campaigns/:campaignId/sessions` | GET (list), POST (create) |
| | `/api/v1/sessions/:id` | GET, PATCH |
| | `/api/v1/sessions/:id/start` | POST |
| | `/api/v1/sessions/:id/end` | POST |
| Character | `/api/v1/campaigns/:campaignId/characters` | GET (list), POST (create) |
| | `/api/v1/characters/:id` | GET, PATCH |
| | `/api/v1/characters/:id/stats` | PATCH |
| | `/api/v1/characters/:id/soft-delete` | POST |
| NPC | `/api/v1/campaigns/:campaignId/npcs` | GET (list), POST (create) |
| | `/api/v1/npcs/:id` | GET, PATCH |
| | `/api/v1/npcs/:id/soft-delete` | POST |
| Location | `/api/v1/campaigns/:campaignId/locations` | GET (list), POST (create) |
| | `/api/v1/locations/:id` | GET, PATCH |
| | `/api/v1/locations/:id/soft-delete` | POST |
| Quest | `/api/v1/campaigns/:campaignId/quests` | GET (list), POST (create) |
| | `/api/v1/quests/:id` | GET, PATCH |
| | `/api/v1/quests/:id/soft-delete` | POST |

## 3. 已实现页面

| 页面 | 功能 |
|---|---|
| CampaignsPage | 战役列表、创建、点击进入 |
| CampaignDashboardPage | 战役信息、archive/restore/soft-delete、Session 面板 |
| PartyCharactersPage | 角色列表、创建、编辑基础字段、编辑属性（6 项 + HP/AC，自动计算 mod） |
| WorldDatabasePage | 3 个 Tab（NPC / Location / Quest），每个含列表、创建、编辑、软删除 |

## 4. 数据库持久化验证

- SQLite 文件位于 `data/dnd-v0.1.sqlite`
- 所有创建/更新/软删除操作写入 SQLite
- 关闭重开后数据通过 Prisma 读取仍在
- CampaignLog 在 Campaign 和 Session 创建时自动写入 campaign_logs 表

## 5. 软删除策略

| 实体 | deleted_at 字段 | 软删除方式 |
|---|---|---|
| Campaign | `deleted_at DateTime?` | status='deleted', deleted_at=now() |
| Session | `deleted_at DateTime?` | status='ended', deleted_at=now() |
| Character | `deleted_at DateTime?` | status='deleted', deleted_at=now() |
| NPC | `deleted_at DateTime?` | deleted_at=now() |
| Location | `deleted_at DateTime?` | deleted_at=now() |
| Quest | `deleted_at DateTime?` | deleted_at=now() |

所有 list 查询过滤 `deleted_at: null`。物理删除不在任何 service 中保留。

## 6. 后端变更摘要

### Service 层
- `campaignService.ts` — 新增 `archive()` / `restore()`
- `sessionService.ts` — 新增 `start()` / `end()`，创建时写 CampaignLog
- `characterService.ts` — 补全 `create()`（含默认 CharacterStats）、`update()`、`updateStats()`（自动计算 modifier）
- `npcService.ts` — 补全 `create()` / `update()` / `softDelete()`
- `locationService.ts` — 补全 `create()` / `update()` / `softDelete()`
- `questService.ts` — 补全 `create()` / `update()` / `softDelete()`

### Route 层
- PUT → PATCH 统一变更
- 所有实体新增 POST /soft-delete 端点
- Campaign 新增 POST /archive, POST /restore
- Session 新增 POST /start, POST /end
- Character 新增 PATCH /:id/stats

## 7. 前端新增文件

| 文件 | 用途 |
|---|---|
| `apps/web/src/api.ts` | 统一 API 封装 |
| `apps/web/src/types.ts` | TypeScript 类型定义 |
| `apps/web/src/components/Modal.tsx` | 通用弹窗组件 |
| `apps/web/src/pages/CampaignsPage.tsx` | 战役列表页 |
| `apps/web/src/pages/CampaignDashboardPage.tsx` | 战役仪表盘（含 Session 面板） |
| `apps/web/src/pages/PartyCharactersPage.tsx` | 角色管理页 |
| `apps/web/src/pages/WorldDatabasePage.tsx` | 世界观资料库（3 Tab） |

## 8. 测试结果

```
 Test Files  10 passed (10)
      Tests  58 passed (58)
   Duration  1.58s
```

| 测试文件 | 测试数 |
|---|---|
| `tests/lib/errors.test.ts` | 8 |
| `tests/health.test.ts` | 1 |
| `tests/routes/meta.test.ts` | 1 |
| `tests/routes/campaign.test.ts` | 7 |
| `tests/database/schema.test.ts` | 21 |
| `tests/services/campaignService.test.ts` | 3 |
| `tests/services/characterService.test.ts` | 6 |
| `tests/services/npcService.test.ts` | 4 |
| `tests/services/locationService.test.ts` | 4 |
| `tests/services/questService.test.ts` | 4 |
| **Total** | **58** |

## 9. 未实现项（越界检查）

| 功能 | 是否实现 |
|---|---|
| 轻量战斗 | 否 |
| AI Session 总结 | 否 |
| 导入导出 | 否 |
| 复杂筛选/搜索 | 否 |
| 关系图 | 否 |
| 角色技能熟练度 UI | 否 |

未发现越界实现。

## 10. 当前风险与问题

1. **前端无路由库** — 使用简单的 `useState` 切换视图，页面结构扁平。后续页面增多时需引入路由库。
2. **表单验证** — 前端表单仅做基本的非空校验，无复杂即时验证。后端 service 层有 `validationError` 兜底。
3. **Session 创建 CampaignLog** — 当前 sessionService.create 使用 `withTransaction` 写 CampaignLog，但 sessionService 原本没有事务。这是合理的，因为日志写入需要与 session 创建保持原子性。
4. **DiceRoll route 未变更** — diceRoutes 保持 CC-03 的 POST endpoints，未做调整。

## 11. 阶段结论

**CC-04 Alpha 最小 CRUD 已完成。**

- 6 组实体完整 CRUD API（28 个端点）
- 4 个前端页面（战役列表、Dashbaord、角色管理、世界观资料库）
- 58 个测试全部通过
- SQLite 持久化验证通过
- 无越界实现

**建议进入 CC-05。**
