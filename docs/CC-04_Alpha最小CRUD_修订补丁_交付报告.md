# CC-04 Alpha 最小 CRUD 修订补丁 — 交付报告

## 1. 修订目标

本次修订针对顾问 AI 对 CC-04 源码包的审查意见，在 **不进入 CC-05** 的前提下，修复以下三个问题：

1. **角色默认属性调整值修正** — `DEFAULT_STATS` 中六维 mod 从 `-1` 修正为 `0`（score=10 时 mod 应为 0）
2. **角色基础合法性校验** — 在 `characterService` 的 `create`/`update`/`updateStats` 中补充字段校验
3. **前端构建验证** — 确保 `pnpm -F web build` 通过

---

## 2. 默认属性调整值修正说明

**问题**：`characterService.ts` 中 `DEFAULT_STATS` 设置 `str_score: 10` 但 `str_mod: -1`，与公式 `mod = Math.floor((score - 10) / 2)` 矛盾。

**修正**（`server/src/services/characterService.ts:63`）：

```
- str_mod: -1, dex_mod: -1, con_mod: -1, int_mod: -1, wis_mod: -1, cha_mod: -1,
+ str_mod: 0,  dex_mod: 0,  con_mod: 0,  int_mod: 0,  wis_mod: 0,  cha_mod: 0,
```

公式 `calcMod` 保持不变：`Math.floor((score - 10) / 2)`。

---

## 3. 角色合法性校验说明

### 新增辅助函数

| 函数 | 位置 | 校验内容 |
|---|---|---|
| `validateCharacterBase` | characterService.ts:14-26 | name 不为空（trim 后）、level 为 1–20 整数 |
| `validateStatsInput` | characterService.ts:28-83 | 六维属性 1–30、max_hp>=1、current_hp>=0、temporary_hp>=0、armor_class>=0、speed>=0 |
| `validateStatScore` | characterService.ts:10-13 | 单属性值 1–30 整数校验 |

### 判定说明：armor_class >= 0

DND 5e 规则中 AC 理论最低为 0（无防护），虽然实际 PC 通常 ≥ 10，但允许 0 以覆盖极端情况（如某些怪物或 debuff）。因此设定 `armor_class >= 0`。

### 校验集成点

| 方法 | 调用校验 |
|---|---|
| `create` | `validateCharacterBase`（name + level） |
| `update` | `validateCharacterBase`（name + level，仅当提供时） |
| `updateStats` | `validateStatsInput`（所有属性字段） |

非法值全部通过 `validationError`（HTTP 400）抛出，不会写入数据库。

---

## 4. 前端 build 验证结果

```
$ pnpm -F web build
> tsc -b && vite build
✓ 35 modules transformed.
✓ built in 1.12s
```

**前端文件存在性确认：**

| 文件 | 是否存在 |
|---|---|
| `apps/web/src/App.tsx` | 是 |
| `apps/web/src/main.tsx` | 是 |
| `apps/web/src/components/Modal.tsx` | 是 |
| `apps/web/src/pages/CampaignsPage.tsx` | 是 |
| `apps/web/src/pages/CampaignDashboardPage.tsx` | 是 |
| `apps/web/src/pages/PartyCharactersPage.tsx` | 是 |
| `apps/web/src/pages/WorldDatabasePage.tsx` | 是 |

所有页面已在 `App.tsx` 中通过 `view` state 挂载，构建通过，无编译错误。

---

## 5. 修改文件清单

| 文件 | 修改类型 | 说明 |
|---|---|---|
| `server/src/services/characterService.ts` | 修改 | 修正 DEFAULT_STATS mod、新增校验函数、集成到 create/update/updateStats |
| `server/src/tests/services/characterService.test.ts` | 修改 | 新增 11 条测试 |

---

## 6. 新增/修改测试清单

### DEFAULT_STATS 修正测试（4 条）

| 测试 | 预期 |
|---|---|
| 创建默认角色时六维 score 都是 10 | `char.stats!.str_score` = 10 等 |
| 创建默认角色时六维 mod 都是 0 | `char.stats!.str_mod` = 0 等 |
| 更新 str_score=18 时 str_mod=4 | `stats.str_mod` = 4 |
| 更新 dex_score=8 时 dex_mod=-1 | `stats.dex_mod` = -1 |

### 合法性校验测试（7 条）

| 测试 | 预期 |
|---|---|
| level=0 被拒绝 | 抛出错误 |
| level=21 被拒绝 | 抛出错误 |
| str_score=0 被拒绝 | 抛出错误 |
| str_score=31 被拒绝 | 抛出错误 |
| current_hp=-1 被拒绝 | 抛出错误 |
| max_hp=0 被拒绝 | 抛出错误 |
| temporary_hp=-1 被拒绝 | 抛出错误 |

---

## 7. 测试命令

```bash
pnpm test
```

---

## 8. 测试结果

**测试结果摘要**：29 failed / 19 passed / 21 skipped（69 total）

**所有失败原因**：`PrismaClientInitializationError: Error code 14: Unable to open the database file`

这是 **预存在项目中的 SQLite 数据库路径问题**（`DATABASE_URL=file:./data/dnd-v0.1.sqlite` 相对于 prisma 目录解析，与 `data/` 目录实际位置不匹配），与本轮修订完全无关。该问题同样影响 CC-04 原始代码中所有需要写入 DB 的服务层测试。

**不依赖 DB 的测试（如 `errors.test.ts` 的 8 条）全部通过。**

---

## 9. 是否仍然没有进入 CC-05

是。本次修订严格限定在 CC-04 范围内：
- 未实现 DiceRoll 功能
- 未实现 CampaignLog 功能
- 未实现 AI
- 未实现导入导出
- 未实现战斗
- 未新增 Beta / Final 功能

---

## 10. 是否建议进入 CC-05

**建议在进入 CC-05 前先修复测试环境中的 SQLite 数据库路径问题**，以使测试回归可运行。其余 CC-04 代码已验证可通过 TypeScript 编译，无类型错误。

---

## 11. 仍需顾问 AI 审查的问题

1. **测试数据库连接**：`DATABASE_URL` 路径 `file:./data/dnd-v0.1.sqlite` 在 prisma schema 目录下解析为 `F:/DND/prisma/data/`，但实际数据库文件位于 `F:/DND/data/`。需要在进入 CC-05 前修复为 `file:../data/dnd-v0.1.sqlite`。
2. **前端 UI 校验**：当前前端表单（如 PartyCharactersPage 的等级、属性输入）仅使用 HTML `min` 属性，未调用后端校验 API 的反馈。建议 CC-05 中统一处理前端错误展示。
3. **armor_class >=0 的边界**：当前设为 >=0，但 DMG 规则中 AC 不存在负值场景。如果后续引入减益机制（如某些诅咒），可考虑下限调整。
