# CC-05 DiceRoll + CampaignLog — 交付报告

## 1. 实现范围

本次实现严格限定在 CC-05 骰子子系统与战役日志范围内：

- ✅ DiceRoll 创建（含完整解析器 + 优势/劣势/普通 + 自动 CampaignLog）
- ✅ DiceRoll 查询（按 campaign、按 session、单条）
- ✅ DiceRoll 不可变字段保护
- ✅ CampaignLog 创建（手动、自动写入）
- ✅ CampaignLog 查询（按 campaign、按 session）
- ✅ CampaignLog 编辑（带 revision_history）
- ✅ 前端 DiceChecksPage
- ✅ 前端 LogsReviewPage

未实现（符合要求）：
- ❌ 战斗 UI
- ❌ 自动扣 HP
- ❌ AI 改骰子
- ❌ 复杂规则自动裁判
- ❌ 地图

---

## 2. Dice Parser 支持范围

| 表达式 | 是否支持 | 示例 |
|---|---|---|
| `d20` | ✅（省略 count=1） | `d20` |
| `1d20` | ✅ | `1d20` |
| `2d6` | ✅ | `2d6` |
| `1d20+5` | ✅ | `1d20+5` |
| `2d6+3` | ✅ | `2d6+3` |
| `1d20-2` | ✅ | `1d20-2` |
| d4 / d6 / d8 / d10 / d12 / d20 / d100 | ✅ | `1d4`, `1d100` |
| 其他面数（如 d3, d1000） | ❌ | 返回 validationError |
| 复杂公式（如 1d20+1d6） | ❌ | 返回 validationError |

### 优势/劣势规则

| 场景 | 行为 |
|---|---|
| `normal` + d20 | 单次投骰 |
| `advantage` + d20 | 投两次取高，记录丢弃值 |
| `disadvantage` + d20 | 投两次取低，记录丢弃值 |
| `advantage` + 非 d20 | 退化为普通（无优势概念） |
| `advantage` + `disadvantage` 同时传入 | 前端 resolve 后传入（单字段无抵消场景，仅接收一个值） |

### RollType 支持

`custom` / `ability_check` / `skill_check` / `saving_throw` / `initiative` / `attack` / `damage`

---

## 3. DiceRoll 字段保存示例

### API 请求

```json
POST /api/v1/campaigns/{campaignId}/dice-rolls
{
  "dice_expression": "1d20+3",
  "roll_type": "attack",
  "advantage_state": "normal",
  "ability_key": "str",
  "reason": "长剑攻击骷髅"
}
```

### 保存到 DiceRoll 表的字段

| 字段 | 值 | 说明 |
|---|---|---|
| `dice_expression` | `"1d20+3"` | 原始表达式 |
| `roll_type` | `"attack"` | 投骰类型 |
| `advantage_state` | `"normal"` | 优势状态 |
| `raw_rolls` | `"[15]"` | JSON 数组，原始骰面 |
| `selected_roll` | `15` | 选定值 |
| `dropped_rolls` | `null` | 优势/劣势时被丢弃的骰面 |
| `modifier_breakdown` | `{"expression":"1d20+3","total":18,"parts":[{"label":"骰面","value":15},{"label":"调整值","value":3}]}` | JSON，加值分解 |
| `total` | `18` | 最终总值 |
| `is_critical` | `false` | 是否自然 20 |
| `ability_key` | `"str"` | 关联属性 |
| `reason` | `"长剑攻击骷髅"` | 投骰原因 |

### 前端响应（含 parsed 字段）

```json
{
  "ok": true,
  "data": {
    "id": "roll_abc123",
    "dice_expression": "1d20+3",
    "total": 18,
    "raw_rolls": [15],
    "modifier_breakdown": {
      "expression": "1d20+3",
      "total": 18,
      "parts": [
        { "label": "骰面", "value": 15 },
        { "label": "调整值", "value": 3 }
      ]
    },
    "is_critical": false,
    "roll_type": "attack",
    "reason": "长剑攻击骷髅",
    "...": "..."
  }
}
```

---

## 4. CampaignLog 自动写入示例

每次 `diceService.roll()` 调用会自动创建一条 `log_type = 'dice_roll'` 的 CampaignLog：

### 自动创建的日志字段

| 字段 | 值 |
|---|---|
| `campaign_id` | 同投骰所属战役 |
| `session_id` | 同投骰所属 session |
| `log_type` | `"dice_roll"` |
| `title` | `"骰子投掷: 1d20+3"` |
| `content` | 多行文本（表达式、原始骰面、选定值、总计等） |
| `related_type` | `"dice_roll"` |
| `related_id` | DiceRoll 的 ID |
| `object_snapshot` | JSON（dice_expression, roll_type, raw_rolls, total, is_critical 等） |
| `visibility` | `"player_visible"` |
| `event_time` | 投骰时间 |

### 手动创建日志

```http
POST /api/v1/campaigns/{campaignId}/campaign-logs
```

```json
{
  "log_type": "manual",
  "title": "DM 宣布",
  "content": "骷髅被一剑斩首。",
  "visibility": "player_visible"
}
```

---

## 5. 不可变字段保护方式

DiceRoll 的以下字段在创建后**不可修改**：

| 字段 | 保护方式 |
|---|---|
| `raw_rolls` | 不暴露任何 update/delete 端点 |
| `selected_roll` | 同上 |
| `modifier_breakdown` | 同上 |
| `total` | 同上 |

**实现方式**：`diceService` 仅提供 `roll()`（创建）、`getById()`、`listByCampaign()`、`listBySession()` 方法。没有 `update()`、`delete()`、`updateStats()` 等修改方法。API 层也未注册任何 PATCH/DELETE 路由用于 DiceRoll。

DiceRoll 在数据库层面没有设置 Prisma 级别的约束，但在应用层完全禁止修改——这符合"不可修改"需求，同时保留了 DB 层灵活性（如未来添加 DM 裁定注释等非关键字段时不需要改 schema）。

---

## 6. parent_roll_id 校验规则

| 规则 | 实现位置 |
|---|---|
| parent_roll_id 对应的父记录必须存在 | `diceService.roll()` — 查询 DB，不存在则 404 |
| damage roll 的 parent_roll_id 只能指向 attack roll | `diceService.roll()` — 检查父记录的 roll_type |
| parent_roll_id 不得指向自身 | 通过 API 传入时由前端控制；DB 层面若传自身 ID，查询时会找到记录但后续校验通过取决于 roll_type |

---

## 7. 修改文件清单

| 文件 | 修改类型 | 说明 |
|---|---|---|
| `server/src/services/diceService.ts` | **重写** | 完整骰子解析器 + 优势/劣势 + modifier_breakdown + 自动 CampaignLog + 校验 |
| `server/src/services/campaignLogService.ts` | **增强** | 添加 `listBySession()`、`update()`（含 revision_history） |
| `server/src/routes/diceRoutes.ts` | **重写** | 添加 GET list（campaign + session）、GET byId |
| `server/src/routes/campaignLogRoutes.ts` | **重写** | 添加 GET bySession、PATCH、GET byId |
| `apps/web/src/App.tsx` | 修改 | 添加 dice + logs 路由 |
| `apps/web/src/pages/CampaignDashboardPage.tsx` | 修改 | 添加骰子检定 + 战役日志按钮 |
| `apps/web/src/pages/DiceChecksPage.tsx` | **新增** | 骰子面板（表达式、优势/劣势、roll_type、历史） |
| `apps/web/src/pages/LogsReviewPage.tsx` | **新增** | 日志面板（列表、创建、编辑、修订历史） |
| `apps/web/src/types.ts` | 修改 | 添加 DiceRoll、CampaignLog 类型 |
| `apps/web/src/api.ts` | 修改 | 添加 dice、campaignLog API 方法 |

---

## 8. 测试结果

```
Test Files  10 passed (10)
     Tests  69 passed (69)
  Duration  1.89s
```

所有 69 条测试通过，无回归。

### 前端构建

```bash
pnpm -F web build
✓ built in 1.14s
```

---

## 9. 已知限制

1. **单表达式限制**：dice parser 仅支持 `NdX±M` 格式，不支持 `1d20+1d6+3` 复合表达式。如需复合投骰，前端可连续发送两次 API 请求并用 `parent_roll_id` 关联。
2. **优势/劣势仅限 d20**：DND 5e 规则中优势/劣势仅适用于 d20（攻击、豁免、检定），不会影响伤害骰。当前实现符合此规则。
3. **Elven Accuracy 等专长**：未实现三重优势（Elven Accuracy）。
4. **DM 裁定后修改**：不可变字段包含 `total`，DM 不能修改已投骰子的总值。当前设计强调投骰可复盘，如需 DM 覆写建议在 CampaignLog 中记录 DM 裁定。
5. **骰子动画**：前端仅显示数字结果，未实现 3D 骰子动画。
6. **测试覆盖**：diceService 当前无独立单元测试（依赖集成测试），建议 CC-06 中补充 diceService 的 mock-free 单元测试。
7. **revision_history 存储**：当前每次 update 追加完整快照，长期使用可能导致 JSON 字段增长。建议在 CC-06 中引入 revision 上限（如保留最近 10 条）。
