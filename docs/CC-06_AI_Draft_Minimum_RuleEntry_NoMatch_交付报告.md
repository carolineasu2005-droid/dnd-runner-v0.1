# CC-06 AI Draft 最小机制 + RuleEntry no-match — 交付报告

## 1. 交付目标

在 **Alpha 阶段证明 AI 草稿不会污染正式数据** 的前提下，实现：
1. AI Draft 最小机制（mock 创建、查看、编辑、confirm、reject、archive）
2. RuleEntry no-match 固定提示（查询不到时返回固定文案，不调 AI）

**明确不做**：不接真实 AI API、不做 generateNPCDraft、不做 Session 总结、不做 StateChangeCandidate、不让 AI 写正式表。

---

## 2. AI Draft 状态流

```
                ┌─────────┐
                │  draft  │ ◄── createMock
                └────┬────┘
                     │
              ┌──────┼──────┐
              │      │      │
              ▼      ▼      ▼
         ┌──────┐ ┌────┐ ┌────┐
         │pending│ │conf│ │rej │
         └──────┘ │irmed│ │ected│
              │    └─────┘ └─────┘
              │         │       │
              └────►archive◄────┘
                     ┌────┐
                     │arch│
                     │ived│
                     └────┘
```

| 状态 | 含义 | 可编辑 | 可 confirm | 可 reject | 可 archive |
|---|---|---|---|---|---|
| `draft` | 初始草稿 | 是 | 是 | 是 | 是 |
| `pending` | 待处理（预留） | 是 | 是 | 是 | 是 |
| `confirmed` | 已确认 | 否 | 否（去重） | 否 | 是 |
| `rejected` | 已拒绝 | 否 | 否 | 否（去重） | 是 |
| `archived` | 已归档 | 否 | 否 | 否 | 否（去重） |

**状态转移约束**：
- `confirmed` → 不可二次 confirm，不可 reject（必须 archive）
- `rejected` → 不可二次 reject，不可 confirm
- `archived` → 不可二次 archive，不可进行任何状态变更

---

## 3. confirm / reject 行为

### confirm

```typescript
const updated = await tx.aiDraft.update({
  data: {
    draft_status: 'confirmed',
    confirmed_content: draft.edited_content || draft.generated_content,
    confirmed_at: new Date(),
  },
});

// 写入 CampaignLog
await campaignLogService.createWithTx(tx, {
  log_type: 'ai_draft_confirm',
  title: `AI 草稿确认: ${draft.draft_type}`,
  content: `AI 草稿(id=${id}, type=${draft.draft_type}) 已被确认。`,
  related_type: 'ai_draft',
  related_id: id,
  visibility: 'dm_only',
});
```

- **confirmed 不等于写正式表**：confirm 仅更新 draft_status 到 confirmed，不创建/修改任何 NPC / Location / Quest 等正式对象。
- `confirmed_content` 优先使用 `edited_content`（人工编辑版），其次使用 `generated_content`（AI 原始版）。

### reject

```typescript
const updated = await tx.aiDraft.update({
  data: {
    draft_status: 'rejected',
    rejection_reason: reason ?? null,
    rejected_at: new Date(),
  },
});

// 写入 CampaignLog
await campaignLogService.createWithTx(tx, {
  log_type: 'ai_draft_reject',
  title: `AI 草稿拒绝: ${draft.draft_type}`,
  related_type: 'ai_draft',
  related_id: id,
  visibility: 'dm_only',
});
```

- **rejected 后不得被正式对象引用**：服务层无暴露任何"引用已拒绝 draft"的接口。`target_id` 只能在创建时设置，创建后不变。

---

## 4. CampaignLog 记录情况

| 操作 | log_type | related_type | visibility |
|---|---|---|---|
| confirm | `ai_draft_confirm` | `ai_draft` | `dm_only` |
| reject | `ai_draft_reject` | `ai_draft` | `dm_only` |

- object_snapshot 包含 draft_type、generated_content、edited_content 等快照。
- 所有写入通过 `campaignLogService.createWithTx(tx)` 在同一个 transaction 中完成。

---

## 5. RuleEntry no-match 行为

```typescript
const result = await ruleEntryService.query(keyword, campaignId);
// 未匹配时：
// { matched: false, message: "当前规则库未找到明确规则依据，请由 DM 临时裁定。", entries: [] }
```

| 场景 | 行为 |
|---|---|
| 关键词匹配到 title/content/tags | 返回 `matched: true` + 匹配条目列表 |
| 关键词无匹配 | 返回 `matched: false` + **固定提示** + 空数组 |
| 关键词无匹配 + 有 campaign scope | 同上（固定提示） |
| 关键词为空 | 返回 `"请输入搜索关键词。"` |

**关键约束**：
- 查询不到 RuleEntry 时 **不得调用 AI**
- AI 不得创建 official / SRD 类型的 RuleEntry（当前 service 没有暴露 create 方法，只有 read）
- 固定提示文案："当前规则库未找到明确规则依据，请由 DM 临时裁定。"

---

## 6. 修改文件清单

| 文件 | 修改类型 | 说明 |
|---|---|---|
| `server/src/services/aiDraftService.ts` | **重写** | 完整实现 createMock / update / confirm / reject / archive + 状态校验 + CampaignLog |
| `server/src/services/ruleEntryService.ts` | 修改 | 新增 `query()` 方法，支持关键词搜索 + no-match 固定提示 |
| `server/src/routes/aiDraftRoutes.ts` | 修改 | 新增 5 个路由：mock / update / confirm / reject / archive |
| `server/src/routes/ruleEntryRoutes.ts` | 修改 | 新增 `GET /rule-entries/query` 路由 |
| `server/src/tests/services/aiDraftService.test.ts` | **新增** | 26 条测试：完整状态流 + 边界校验 + CampaignLog |
| `server/src/tests/services/ruleEntryService.test.ts` | **新增** | 10 条测试：匹配/不匹配查询 + 标准 CRUD |
| `apps/web/src/pages/RulesAiDraftsPage.tsx` | **新增** | 规则查询 + AI Draft 管理 UI |
| `apps/web/src/App.tsx` | 修改 | 新增 `rules-ai` view 路由 |
| `apps/web/src/pages/CampaignDashboardPage.tsx` | 修改 | 新增导航按钮 "规则与 AI 草稿" |
| `apps/web/src/api.ts` | 修改 | 新增 AiDraft + RuleEntry API 方法 |
| `apps/web/src/types.ts` | 修改 | 新增 AiDraft / RuleEntry 类型定义 |

---

## 7. 测试结果

```
Test Files  14 passed (14)
     Tests  156 passed (156)
  Duration  2.80s
```

**测试增长**：120 → 156（+36 条）

| 测试文件 | 通过数 | 说明 |
|---|---|---|
| `aiDraftService.test.ts` | **26** | **新增** — 完整状态流 + 边界 |
| `ruleEntryService.test.ts` | **10** | **新增** — 匹配/不匹配查询 |
| 其余 12 个文件 | 120 | 不变 |
| **总计** | **156** | **全部通过** |

### aiDraftService 测试覆盖（26 条）

| 分组 | 条数 | 关键测试 |
|---|---|---|
| createMock | 3 | 默认值、自定义字段、非法 draft_type |
| getById | 2 | 存在、不存在 |
| listByCampaign | 1 | 列表按 campaign |
| update | 4 | 编辑内容、拒绝编辑（confirmed/rejected/archived） |
| confirm | 6 | 确认、confirmed_content 优先 edited、CampaignLog 写入、去重、rejected/archived 拒绝 |
| reject | 6 | 带原因、无原因、CampaignLog 写入、去重、confirmed/archived 拒绝 |
| archive | 4 | 归档、去重、confirmed 可归档、rejected 可归档 |

### ruleEntryService 测试覆盖（10 条）

| 分组 | 条数 | 关键测试 |
|---|---|---|
| query match | 4 | 标题/内容/tag 匹配、campaign 范围 |
| query no-match | 2 | 关键词不存在、campaign 范围内不存在 |
| standard CRUD | 4 | list / getById / listByCampaign / notFound |

---

## 8. 前端 build 结果

```bash
pnpm -F web build
✓ built in 1.12s
```

构建通过，无编译错误。

---

## 9. AI Draft 最小机制验证清单

| 要求 | 状态 |
|---|---|
| 创建 mock AI draft | 已实现 |
| 查看 AI draft | 已实现（getById / listByCampaign） |
| 编辑 draft | 已实现（仅 draft/pending 状态可编辑） |
| confirm draft | 已实现（写 CampaignLog，不写正式表） |
| reject draft | 已实现（写 CampaignLog，不可被正式对象引用） |
| archive draft | 已实现 |
| draft_status 支持 5 种 | 已实现（draft/pending/confirmed/rejected/archived） |
| confirmed 不等于直接写正式表 | 已设计确认（仅修改 draft 状态和字段） |
| rejected 后不得被正式对象引用 | 已设计确认（无引用 rejected draft 的接口） |
| 每次 confirm/reject 写入 CampaignLog | 已实现（同一 transaction） |

---

## 10. RuleEntry no-match 验证清单

| 要求 | 状态 |
|---|---|
| rule_entries 表查询 API | 已实现（GET /rule-entries/query?keyword=xxx） |
| 查询不到返回固定提示 | 已实现 |
| 查询不到不调用 AI | 已设计确认（纯 Prisma 查询） |
| AI 不得创建 official/SRD RuleEntry | 已设计确认（无 create 接口暴露） |

---

## 11. 未实现 AI 功能清单

以下功能明确不在 CC-06 范围内，留待 CC-07+：

1. **真实 AI API 接入** — 当前所有 draft 通过 `createMock` 创建，内容为固定字符串
2. **generateNPCDraft** — 无真实 AI 模型调用
3. **Session 总结** — 无自动 session_summary 生成
4. **StateChangeCandidate applied** — 不涉及状态变更候选人应用
5. **AI 创建正式 NPC / Location / Quest** — confirm 仅更新 draft 状态，不写入正式表
6. **AI 创建 RuleEntry official / SRD** — RuleEntry service 无 create 接口（当前只读）
7. **智能规则匹配** — `query()` 使用简单的 `contains` 关键词搜索，无 NLP/语义匹配
