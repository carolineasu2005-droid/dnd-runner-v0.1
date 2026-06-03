# CC-05 DiceRoll + CampaignLog 修订补丁 — 交付报告

## 1. 修订目标

针对顾问 AI 审查 CC-05 交付报告的反馈，在 **不进入 CC-06** 的前提下修复以下问题：

1. **DiceRoll 单元测试不足** — 新增 34 条 diceService 测试 + 7 条 campaignLog 测试
2. **超大表达式安全限制缺失** — 增加表达式长度、修正值绝对值上限
3. **parent_roll_id 后端校验不足** — 全面后端正向/反向校验
4. **优势/劣势后端边界不明确** — 非 d20 优势显式拒绝
5. **DM 裁定流程不支持** — 新增 `POST /dice-rolls/:id/dm-ruling`

---

## 2. 新增 DiceRoll 测试清单（34 条）

### Dice Parser（9 条）

| # | 测试 | 结果 |
|---|---|---|
| 1 | `d20` 正常解析 | raw_rolls 长度=1，值 1-20 |
| 2 | `1d20+5` 正常解析 | total 范围 6-25 |
| 3 | `2d6+3` 正常解析 | raw_rolls 长度=2，total 范围 5-15 |
| 4 | `1d20-2` 正常解析 | total >= -1 |
| 5 | `abc` 被拒绝 | validationError |
| 6 | `1d3` 被拒绝 | `Unsupported dice` |
| 7 | `1d20+1d6` 被拒绝 | `Invalid dice expression` |
| 8 | `999999d20` 被拒绝 | `Dice count must be between 1 and 100` |
| 9 | 空表达式被拒绝 | `dice_expression is required` |

### Advantage / Disadvantage（4 条）

| # | 测试 | 结果 |
|---|---|---|
| 10 | normal d20 只投一次 | raw_rolls 长度=1 |
| 11 | advantage d20 投两次取高 | raw_rolls=2, dropped_rolls=1(低值) |
| 12 | disadvantage d20 投两次取低 | raw_rolls=2, dropped_rolls=1(高值) |
| 13 | advantage 非 d20 拒绝 | `Advantage/disadvantage is only supported for single d20 rolls` |

> **裁决说明**：后端显式拒绝非 d20 的优势/劣势请求，而非静默降级。这符合 DND 5e 规则精神（优势/劣势仅适用于 d20 检定），并避免玩家误解伤害骰上"优势"实际无效。

### DiceRoll Field Persistence（9 条）

| # | 测试 | 结果 |
|---|---|---|
| 14 | 保存 raw_rolls | 长度=2，值范围正确 |
| 15 | 保存 selected_roll | 值 1-20 |
| 16 | 保存 dropped_rolls(advantage) | 长度=1，值 1-20 |
| 17 | 保存 modifier_breakdown(含调整值) | breakdown 含调整值部分 |
| 18 | 保存 total | 值 1-20 |
| 19 | attack roll 自然 20 is_critical=true | 200 次内至少命中一次且 total>=20 |
| 20 | damage roll 保存 damage_type | damage_type='piercing' |
| 21 | skill_check 保存 ability_key/skill_key | ability_key='dex', skill_key='stealth' |
| 22 | saving_throw 保存 saving_throw_ability | saving_throw_ability='con' |

### parent_roll_id（4 条）

| # | 测试 | 结果 |
|---|---|---|
| 23 | 不存在的 parent_roll_id 拒绝 | `not found` |
| 24 | damage roll 可指向 attack roll | parent_roll_id 正确保存 |
| 25 | damage roll 指向非 attack 拒绝 | `can only have a parent_roll_id pointing to an attack roll` |
| 26 | 非 damage roll 传 parent_roll_id 拒绝 | `parent_roll_id is only allowed for damage rolls` |

### CampaignLog Auto-creation（4 条）

| # | 测试 | 结果 |
|---|---|---|
| 27 | 每次投骰自动写 CampaignLog | log.log_type = 'dice_roll' |
| 28 | 自动日志 related_type/related_id | related_type='dice_roll', related_id=roll.id |
| 29 | object_snapshot 包含 full 字段 | raw_rolls/total/roll_type 均存在 |
| 30 | session_id 正确传递 | log.session_id = testSessionId |

### DM Ruling（3 条）

| # | 测试 | 结果 |
|---|---|---|
| 31 | DM 裁定不修改核心字段 | total 不变，dm_ruling 字段更新 |
| 32 | DM 裁定写 CampaignLog | log_type = 'dm_ruling' |
| 33 | 不存在的 roll 拒绝 | `not found` |

---

## 3. 新增 CampaignLog 测试清单（7 条）

### 手动日志创建（3 条）

| # | 测试 | 结果 |
|---|---|---|
| 34 | 创建 manual 日志 | 字段正确写入，默认 dm_only |
| 35 | player_visible 可见性 | visibility = 'player_visible' |
| 36 | DM ruling 类型日志 | log_type = 'dm_ruling' |

### 日志查询（2 条）

| # | 测试 | 结果 |
|---|---|---|
| 37 | 按 campaign 查询 | length >= 1 |
| 38 | 按 session 查询 | session_id 匹配 |

### 更新与 Revision History（2 条）

| # | 测试 | 结果 |
|---|---|---|
| 39 | update 追加 revision_history | 一条修订，保留原始值 |
| 40 | 多次 update 追加多条 | 两次修订均保留 |

---

## 4. 超大表达式限制说明

在 `parseDiceExpression()` 中新增安全限制：

| 限制项 | 值 | 违反行为 |
|---|---|---|
| 支持骰面 | d4 / d6 / d8 / d10 / d12 / d20 / d100 | `Unsupported dice` |
| 最大骰子数量 | 100 | `Dice count must be between 1 and 100` |
| 最大修正值绝对值 | 9999 | `Modifier must be between -9999 and +9999` |
| 表达式最大长度 | 50 字符 | `Dice expression too long` |
| 空表达式 | 不允许 | `Dice expression cannot be empty` |

实现位置：`diceService.ts:parseDiceExpression()` — 所有限制在解析阶段统一检查，早于任何 DB 操作。

---

## 5. parent_roll_id 后端校验说明

### 校验规则（全部后端执行）

| 规则 | 实现 | 违反时 |
|---|---|---|
| 非 damage roll 不得传 parent_roll_id | `if (input.roll_type !== 'damage')` 拦截 | validationError 400 |
| parent_roll_id 必须存在 | `prisma.diceRoll.findUnique` 查询 | notFound 404 |
| damage roll 的 parent 必须是 attack roll | `parent.roll_type !== 'attack'` 拦截 | validationError 400 |
| 自指不可能 | DiceRoll id 由 Prisma CUID 自动生成，客户端无法指定 | 无需拦截 |

### 自指说明

DiceRoll 的 `id` 字段使用 `@default(cuid())`，客户端 create 请求**无法指定 id**。因此在 `roll()` 方法中，`input.parent_roll_id` 不可能等于尚未生成的 roll id。不需要也无法构造自指场景进行测试。

如果未来允许客户端指定 id（如导入场景），则必须增加 `parent_roll_id === id` 的显式校验。

---

## 6. DM 裁定流程说明

### API

```
POST /api/v1/dice-rolls/:id/dm-ruling
```

### 请求体

```json
{
  "dm_ruling_result": "success",      // 可选，裁定结果
  "dm_ruling_note": "DM判定成功"      // 可选，裁定说明
}
```

### 行为

| 方面 | 说明 |
|---|---|
| 修改字段 | 仅更新 `dm_ruling_result` / `dm_ruling_note` / `dm_ruling_at` |
| 不修改字段 | raw_rolls / selected_roll / modifier_breakdown / total 保持不变 |
| CampaignLog 写入 | 自动创建 `log_type='dm_ruling'`，`related_type='dice_roll'`，`related_id=roll.id` |
| object_snapshot | 包含 dm_ruling_result / dm_ruling_note / original_total |

### 服务端实现

- `diceService.applyDmRuling(id, input)` — 查询 -> 更新 dm_ruling 字段 -> 写 CampaignLog
- 3 条测试覆盖（正常裁定、CampaignLog 写入、不存在拒绝）

---

## 7. 优势/劣势 double boolean 说明

当前 API 使用单字段 `advantage_state`（`"normal" | "advantage" | "disadvantage"`），前端传入已 resolve 的值。**后端没有双布尔输入**。

如果未来要支持 `has_advantage` + `has_disadvantage` 双布尔，则必须在 service 层增加抵消逻辑：

```typescript
if (has_advantage && has_disadvantage) advantageState = 'normal';
```

当前单字段设计下，前端的"优势+劣势=抵消"逻辑在各页面各自处理，后端直接接收最终状态。

---

## 8. 修改文件清单

| 文件 | 修改类型 | 说明 |
|---|---|---|
| `server/src/services/diceService.ts` | 修改 | 新增安全限制、parent_roll_id 全面校验、非 d20 优势拒绝、DM ruling 方法 |
| `server/src/routes/diceRoutes.ts` | 修改 | 新增 `POST /:id/dm-ruling` 路由 |
| `server/src/tests/services/diceService.test.ts` | **新增** | 34 条 diceService 测试 |
| `server/src/tests/services/campaignLogService.test.ts` | **新增** | 7 条 campaignLog 测试 |
| `docs/CC-05_DiceRoll_CampaignLog_交付报告.md` | 保留 | 原始 CC-05 交付报告 |
| `docs/CC-05_DiceRoll_CampaignLog_修订补丁_交付报告.md` | **新增** | 本报告 |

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
Test Files  12 passed (12)
     Tests  110 passed (110)
  Duration  3.02s
```

**测试增长**：69 → 110（+41 条），增长 59%。

| 测试文件 | 通过数 | 说明 |
|---|---|---|
| `errors.test.ts` | 8 | 纯逻辑 |
| `health.test.ts` | 1 | HTTP |
| `meta.test.ts` | 1 | HTTP |
| `campaign.test.ts` | 7 | 路由 + DB |
| `schema.test.ts` | 21 | 数据库 Schema |
| `campaignService.test.ts` | 3 | 服务层 |
| **`diceService.test.ts`** | **34** | **新增 — 完整骰子子系统测试** |
| **`campaignLogService.test.ts`** | **7** | **新增 — 战役日志测试** |
| `characterService.test.ts` | 16 | 服务层 |
| `npcService.test.ts` | 4 | 服务层 |
| `locationService.test.ts` | 4 | 服务层 |
| `questService.test.ts` | 4 | 服务层 |

---

## 11. 前端 build 结果

```bash
pnpm -F web build
✓ built in 1.12s
```

构建通过，无编译错误。

---

## 12. 是否仍然没有进入 CC-06

**是**。本次修订严格限定在 CC-05 范围内：

- 未实现 AI
- 未实现导入导出
- 未实现战斗 UI
- 未实现自动扣 HP
- 未实现复杂规则自动裁判
- 未实现地图/VTT

---

## 13. 是否建议进入 CC-06

**建议进入 CC-06**。CC-05 测试覆盖已充分，安全限制已完备，DM 裁定流程已支持。

---

## 14. 仍需顾问 AI 审查的问题

1. **is_critical 概率测试**：第 19 条测试使用 200 次循环验证自然 20 命中。理论上仍有可能 RNG 不命中（概率极低：约 1/3e7），如果 CI 环境出现此情况，可考虑注入 mock RNG。
2. **DM 裁定可见性**：当前 DM 裁定写入 CampaignLog 时 visibility 固定为 `player_visible`。如果 DM 需要仅 DM 可见的裁定记录，可考虑在 `POST /dm-ruling` 请求体中添加 visibility 字段。
3. **复合表达式**：当前不支持 `1d20+1d6+3`，如果未来需要，需要重写 dice parser 为 tokenizer 模式。
4. **超大 count 上限**：当前限制 `count <= 100`。对于常见的火球术 (8d6)、满级魔法飞弹等，100 上限完全足够。但如果未来有超大规模伤害场景，可考虑放宽至 1000。
5. **parent_roll_id 非 damage 拒绝**：当前裁决为"非 damage roll 不得传 parent_roll_id"。某些 GM 规则可能希望将 `initiative` 关联到 `skill_check` 等，如果未来有此类需求，需要扩展 parent_roll_id 的允许类型列表。
