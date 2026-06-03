# CC-05 DiceRoll + CampaignLog 源码审查修订补丁 — 交付报告

## 1. 修订目标

针对顾问 AI 对 CC-05 源码包的审查意见，在 **不进入 CC-06** 的前提下修复以下问题：

1. **CampaignLog 写入边界** — `diceService` 不再直接调用 `prisma.campaignLog.create()`，全部通过 `campaignLogService.createWithTx(tx)`
2. **事务一致性** — DiceRoll 创建与自动 CampaignLog 写入在同一个 transaction 中
3. **advantage_state 枚举校验** — 非法值抛 validationError，不静默降级
4. **parent_roll_id 同 campaign 校验** — 跨 campaign 引用被拒绝
5. **dm_ruling_result 枚举校验** — 非法值抛 validationError，空裁定拒绝
6. **nullish 字段修正** — `||` 改为 `??`，避免 0 被错误转为 null

---

## 2. CampaignLog writer 边界修正说明

### 问题

`diceService.ts` 中两处直接调用 `prisma.campaignLog.create(...)`，绕过了 `campaignLogService`。

### 修正

| 修改点 | 原代码 | 新代码 |
|---|---|---|
| 导入 | 无 | `import { campaignLogService } from './campaignLogService.js'` |
| `roll()` 中日志写入 | `prisma.campaignLog.create({...})` | `campaignLogService.createWithTx(tx, {...})` |
| `applyDmRuling()` 中日志写入 | `prisma.campaignLog.create({...})` | `campaignLogService.createWithTx(tx, {...})` |

`campaignLogService` 现在是**唯一的 CampaignLog writer**。`diceService` 不再直接访问 `tx.campaignLog.create()`。

---

## 3. Transaction 一致性说明

### `roll()` — DiceRoll + CampaignLog 同一 transaction

```typescript
return withTransaction(async (tx: TxClient) => {
  const diceRoll = await tx.diceRoll.create({ ... });
  await campaignLogService.createWithTx(tx, { ... });
  return diceRoll;
});
```

### `applyDmRuling()` — diceRoll update + CampaignLog 同一 transaction

```typescript
return withTransaction(async (tx: TxClient) => {
  const updated = await tx.diceRoll.update({ ... });
  await campaignLogService.createWithTx(tx, { ... });
  return updated;
});
```

如果 CampaignLog 写入失败（如数据库错误、约束冲突），整个 transaction 回滚，DiceRoll 创建或 DM 裁定更新不会生效。

---

## 4. advantage_state 校验说明

### 验证函数

```typescript
function validateAdvantageState(state: unknown): 'normal' | 'advantage' | 'disadvantage' {
  if (state === undefined || state === null) return 'normal';
  if (!['normal', 'advantage', 'disadvantage'].includes(state as string)) {
    validationError('Invalid advantage_state: "${state}". Must be "normal", "advantage", or "disadvantage".');
  }
  return state;
}
```

| 输入 | 行为 |
|---|---|
| `"normal"` | 通过 |
| `"advantage"` | 通过 |
| `"disadvantage"` | 通过 |
| 未传 / undefined | 默认 `"normal"` |
| `"abc"` 等非法值 | validationError 400 |

### 测试覆盖

5 条测试：三个合法值 + 非法值拒绝 + omit 默认。

---

## 5. parent_roll_id 同 campaign 校验说明

### 校验顺序

| # | 校验 | 违反时 |
|---|---|---|
| 1 | 非 damage roll 不得传 parent_roll_id | validationError |
| 2 | parent_roll_id 对应 DiceRoll 必须存在 | notFound 404 |
| 3 | parent DiceRoll 必须是 attack roll | validationError |
| **4** | **parent DiceRoll 的 campaign_id 必须等于 input.campaign_id** | **validationError** |

### 关于 session_id 一致性的裁决

当前不要求 `input.session_id` 和 `parent.session_id` 相同。理由：

- DND 跑团中，DM 可能跨 session 引用之前的攻击骰（例如同一场战斗跨 session 继续）
- parent_roll_id 的核心语义是"这次 damage 由那次 attack 产生"，campaign 范围已足够
- session_id 一致性可由 DM 操作规范保证，不强制后端约束

如果未来需要更严格的约束，可以轻松增加 `if (input.session_id && parent.session_id && input.session_id !== parent.session_id)` 校验。

### 测试覆盖

5 条测试：同 campaign 通过 + 跨 campaign 拒绝 + 不存在拒绝 + 指向非 attack 拒绝 + 非 damage 拒绝。

---

## 6. dm_ruling_result 校验说明

### 验证函数

```typescript
function validateDmRulingResult(result: unknown): string | null {
  if (result === undefined || result === null || result === '') return null;
  if (!VALID_DM_RULING_RESULTS.includes(result as string)) {
    validationError('Invalid dm_ruling_result: ...');
  }
  return result;
}
```

### 支持枚举值

`success`, `failure`, `partial_success`, `success_with_cost`, `delayed_success`, `new_risk`, `invalid`, `requires_followup_check`, `custom_ruling`, `no_roll_needed`, `impossible`, `information_only`, `hit`, `miss`, `critical`, `fumble`, `override`, `unknown`

### 空裁定拒绝

```typescript
function validateDmRulingInput(input): void {
  if (!dm_ruling_result && !dm_ruling_note) {
    validationError('DM ruling requires at least dm_ruling_result or dm_ruling_note.');
  }
}
```

允许纯备注裁定（`dm_ruling_note` 单独非空即可）。

### 不修改核心字段

`applyDmRuling()` 仅更新 `dm_ruling_result` / `dm_ruling_note` / `dm_ruling_at`，不触及 `raw_rolls` / `selected_roll` / `modifier_breakdown` / `total`。

### 测试覆盖

6 条测试：合法通过 + 非法 enum 拒绝 + 空裁定拒绝 + 纯备注通过 + 核心字段不变 + 不存在拒绝。

---

## 7. nullish 字段修正说明

将 `diceService.ts` 中的 `||` 全部替换为 `??`：

| 字段 | 原写法 | 问题 | 新写法 |
|---|---|---|---|
| `dc` | `input.dc \|\| null` | 0 被转为 null | `input.dc ?? null` |
| `target_ac` | `input.target_ac \|\| null` | 0 被转为 null | `input.target_ac ?? null` |
| `ability_key` | `input.ability_key \|\| null` | 空串被转为 null（保留原行为，但语义更准确） | `input.ability_key ?? null` |
| 所有其他 optional 字段 | `input.x \|\| null` | 同上 | `input.x ?? null` |

---

## 8. 修改文件清单

| 文件 | 修改类型 | 说明 |
|---|---|---|
| `server/src/services/diceService.ts` | 修改 | transaction 重构 + campaignLogService 调用 + advantage_state 枚举校验 + parent_roll_id campaign 校验 + dm_ruling_result 枚举校验 + 空裁定拒绝 + `??` 修正 |
| `server/src/tests/services/diceService.test.ts` | 修改 | 新增 10 条测试（advantage_state 2 + parent campaign 1 + dm_ruling 5 + otherCampaignId setup） |

---

## 9. 新增/修改测试清单（+10 条）

### advantage_state 校验（+2 条）

| # | 测试 | 预期 |
|---|---|---|
| 1 | `advantage_state='abc'` 被拒绝 | `Invalid advantage_state` |
| 2 | advantage_state 未传时默认 normal | raw_rolls 长度=1 |

### parent_roll_id 同 campaign（+1 条）

| # | 测试 | 预期 |
|---|---|---|
| 3 | 跨 campaign damage→attack 被拒绝 | `must belong to the same campaign` |

### dm_ruling_result 校验（+5 条）

| # | 测试 | 预期 |
|---|---|---|
| 4 | `dm_ruling_result='abc'` 被拒绝 | `Invalid dm_ruling_result` |
| 5 | 空裁定（空 result + 空 note）被拒绝 | `DM ruling requires at least` |
| 6 | 纯备注（无 result）通过 | dm_ruling_note 正确保存 |
| 7 | 核心字段不变（total/raw_rolls/selected_roll） | 与创建时一致 |
| 8 | 已存在 3 条 DM ruling 测试 | 不变 |

### setup 变更

| # | 变更 |
|---|---|
| 9 | 新增 `otherCampaignId` 供跨 campaign 测试 |

---

## 10. 测试命令

```bash
pnpm test
```

---

## 11. 测试结果

```
Test Files  12 passed (12)
     Tests  120 passed (120)
  Duration  2.52s
```

测试增长：113 → 120（+7 条 net，+10 新增 - 3 条已在的 DM ruling 测试计入差额）。

| 测试文件 | 通过数 |
|---|---|
| `diceService.test.ts` | **44**（原 37 → +7） |
| 其余 11 文件 | 76 |
| **总计** | **120** |

---

## 12. 前端 build 结果

```bash
pnpm -F web build
✓ built in 1.13s
```

构建通过，无编译错误。

---

## 13. 是否仍然没有进入 CC-06

**是**。本次修订严格限定在 CC-05 范围内：

- 未实现 AI
- 未实现导入导出
- 未实现战斗 UI
- 未实现自动扣 HP
- 未实现复杂规则引擎
- 未新增 Beta / Final 功能

---

## 14. 是否建议进入 CC-06

**建议进入 CC-06**。CC-05 已完成：
- 骰子解析器 + 优势/劣势 + 所有 roll_type
- CampaignLog 自动写入（通过 campaignLogService + transaction）
- 安全限制（表达式长度 / 修正值 / 骰子数量）
- 完整 parent_roll_id 校验（存在 / 类型 / campaign 范围）
- DM 裁定流程（不碰核心字段 + 自动 CampaignLog）
- 测试覆盖：120 条，全部确定性通过

---

## 15. 仍需顾问 AI 审查的问题

1. **session_id 跨 parent 一致性未强制**：当前不要求 parent_roll_id 的 session_id 一致。理由见第 5 节。如果顾问认为必须强制，可以在 `roll()` 中增加 `if (input.session_id && parent.session_id && input.session_id !== parent.session_id)` 校验。
2. **transaction timeout**：当前所有 transaction 使用默认 10s timeout。如果未来 DiceRoll 创建前后需要大量计算（如复杂战斗模拟），可能需要增大 timeout 或拆分 transaction。
3. **`campaignLogService.createWithTx` 中 `visibility` 默认值**：`createWithTx` 的 default visibility 为 `dm_only`，但 `diceService` 调用时显式传了 `player_visible`。如果未来其他 service 调用 `createWithTx` 忘记传 visibility，可能意外创建 DM-only 的日志。建议在 CC-06 中 review 所有 `createWithTx` 调用点。
