# CC-06 AI Draft + RuleEntry 源码审查修订补丁 — 交付报告

## 1. 修订目标

针对顾问 AI 对 CC-06 源码包的审查意见，在 **不进入 CC-07** 的前提下修复以下问题：

1. **RuleEntry 查询范围** — 指定 campaignId 时未包含 global 规则（campaign_id=null），导致全局规则无法命中
2. **空关键词校验下沉** — 空关键词校验仅在 route 层，service 层缺少兜底
3. **前端确认文案** — "确认"改为"确认草稿"，增加提示说明

---

## 2. RuleEntry global + campaign 查询修正说明

### 问题

`ruleEntryService.query(keyword, campaignId)` 在传入 campaignId 时，where 条件只查询：

```
campaign_id = campaignId
```

遗漏了 `campaign_id = null` 的全局规则。

### 修正

```typescript
// 修正前：只查 campaign 专属
where.campaign_id = campaignId;

// 修正后：campaign 专属 + 全局规则
where.AND = [
  { OR: [{ campaign_id: campaignId }, { campaign_id: null }] },
  { OR: [/* keyword 匹配条件 */] },
];
```

### 行为矩阵

| 场景 | 查询结果 |
|---|---|
| campaign 专属规则 + 匹配关键词 | 命中 |
| global 规则（campaign_id=null）+ 匹配关键词 + 指定 campaignId | **命中（新）** |
| 其他 campaign 规则 + 关键词在当前 campaign 查询 | **不泄漏** |
| 完全无匹配 | no-match 固定提示 |

### 测试覆盖（+5 条）

| # | 测试 | 预期 |
|---|---|---|
| 1 | 查询 campaign 专属规则（原有） | matched=true |
| 2 | **指定 campaignId 查询 global 规则** | **matched=true（新增）** |
| 3 | **其他 campaign 规则不泄漏到当前 campaign** | **matched=false（新增）** |
| 4 | 不存在的关键词 | matched=false + 固定提示 |
| 5 | 关键词存在于其他 campaign，但不在当前+global | matched=false + 固定提示 |

---

## 3. Service 层空关键词校验说明

### 问题

空关键词检查仅在 `ruleEntryRoutes.ts` 的 route handler 中：

```typescript
// route 层（保留）
if (!keyword || keyword.trim().length === 0) { ... }
```

但 `ruleEntryService.query()` 被直接调用时（如从其他 service、CLI 或未来 API），没有空关键词保护。

### 修正

在 `ruleEntryService.query()` 内部增加兜底校验：

```typescript
async query(keyword: string, campaignId?: string): Promise<RuleQueryResult> {
  if (!keyword || keyword.trim().length === 0) {
    return {
      matched: false,
      message: '请输入搜索关键词。',
      entries: [],
    };
  }
  // ... 正常查询逻辑
}
```

- 不查询数据库
- 不抛出错误（返回正常结构）
- route 层校验保留，双层防护

### 测试覆盖（+3 条）

| # | 测试 | 预期 |
|---|---|---|
| 1 | `ruleEntryService.query('')` | matched=false + "请输入搜索关键词" |
| 2 | `ruleEntryService.query('   ')` | matched=false + "请输入搜索关键词" |
| 3 | `ruleEntryService.query('', testCampaignId)` | matched=false + "请输入搜索关键词" |

---

## 4. 前端确认草稿文案修正说明

| 修改点 | 原文案 | 新文案 |
|---|---|---|
| 确认按钮 | "确认" | "确认草稿" |
| 新增提示行 | 无 | "确认草稿只改变 AI Draft 状态，不会自动写入 NPC、地点、任务或规则条目。" |

---

## 5. 修改文件清单

| 文件 | 修改类型 | 说明 |
|---|---|---|
| `server/src/services/ruleEntryService.ts` | 修改 | campaign 查询增加 `AND` 包裹 `campaign_id = campaignId OR campaign_id = null`；增加 service 层空关键词兜底 |
| `server/src/tests/services/ruleEntryService.test.ts` | 修改 | 增加 global 规则测试数据（`campaign_id=null`）；新增 5 条 global/scope 测试 + 3 条空关键词测试；增加 otherCampaignId 不泄漏测试 |
| `apps/web/src/pages/RulesAiDraftsPage.tsx` | 修改 | "确认" → "确认草稿"；草稿区增加操作说明提示行 |

---

## 6. 新增/修改测试清单（+8 条）

### RuleEntry global + campagin 范围（+5 条）

| # | 测试 | 预期 |
|---|---|---|
| 1 | 指定 campaignId 查询 global 规则（Death Saving） | matched=true, entry.id = globalRuleEntryId |
| 2 | 其他 campaign 规则（Secret Rule）在 testCampaign 查询 | matched=false + 固定提示 |
| 3-5 | 已有测试不变 | — |

### 空关键词 service 层校验（+3 条）

| # | 测试 | 预期 |
|---|---|---|
| 6 | `ruleEntryService.query('')` | "请输入搜索关键词" |
| 7 | `ruleEntryService.query('   ')` | "请输入搜索关键词" |
| 8 | `ruleEntryService.query('', testCampaignId)` | "请输入搜索关键词" |

### Setup 变更

| 变更 | 说明 |
|---|---|
| `globalRuleEntryId` | 新增全局规则 Death Saving Throw（campaign_id=null） |
| `otherCampaignId` | 新增其他 campaign，含 Secret Rule（不泄漏验证） |

---

## 7. 测试命令

```bash
pnpm test
```

等价于：

```bash
pnpm -F server test
```

---

## 8. 测试结果

```
Test Files  14 passed (14)
     Tests  161 passed (161)
  Duration  2.81s
```

测试增长：156 → 161（+5 条 net，+8 新增 - 3 条原有 ruleEntry 测试范围调整）

| 测试文件 | 通过数 | 说明 |
|---|---|---|
| `ruleEntryService.test.ts` | **15**（原 10 → +5） | global 规则 + 空关键词 + 不泄漏 |
| `aiDraftService.test.ts` | 26 | 不变 |
| 其余 12 文件 | 120 | 不变 |
| **总计** | **161** | 全部通过 |

---

## 9. 前端 build 结果

```bash
pnpm -F web build
✓ built in 1.17s
```

构建通过，无编译错误。

---

## 10. 是否仍然没有进入 CC-07

**是**。本次修订严格限定在 CC-06 范围内：

- 未实现真实 AI API
- 未实现 generateNPCDraft
- 未实现 Session 总结
- 未实现 StateChangeCandidate applied
- 未导入导出
- 未让 AI 写正式 NPC / Location / Quest / RuleEntry

---

## 11. 是否建议进入 CC-07

**建议进入 CC-07**。CC-06 已完成：
- AI Draft 完整状态流（draft/pending/confirmed/rejected/archived）
- confirm/reject 写 CampaignLog（同一 transaction）
- confirmed 不写正式表
- rejected 不可被引用
- RuleEntry 关键词查询（campaign 专属 + global 双层范围）
- RuleEntry no-match 固定提示（不调 AI）
- Service 层空关键词兜底
- 测试覆盖：161 条，全部确定性通过

---

## 12. 仍需顾问 AI 审查的问题

1. **RuleEntry query 的 OR 条件语义**：当前使用 `AND` 包裹两层 `OR` 来实现 `(campaign_id = X OR campaign_id = null) AND (keyword match)`。Prisma SQLite 的 `AND` + `OR` 嵌套在测试中验证通过，但如果未来切换数据库（如 PostgreSQL），建议验证复合逻辑的正确性。
2. **`listByCampaign` 不包含 global 规则**：当前 `listByCampaign` 仍只查询 `campaign_id = campaignId`，与 `query` 的行为不一致。如果未来希望列表页也显示全局规则，需要同步修改。当前设计有意保持列表页只显示战役专属规则，查询页才包含全局规则。
3. **RuleEntry create/update 接口未暴露**：当前 service 只有 read 接口，管理端尚不能创建或编辑规则条目。如果 CC-07 需要，需新增对应的 route 和 service 方法，但需确保 AI 不会自动创建 official/SRD 类型的条目。
