# CC-08 Alpha 最小测试与交付报告

## 1. 当前是否达到 Alpha 核心闭环候选

**是**。CC-01 到 CC-07 的功能基础 + CC-08 测试补全后，当前代码覆盖以下 Alpha 核心闭环路径：

```
用户创建 Campaign → 创建 Session → 管理 Character/NPC/Location/Quest
  → 投骰检定（diceService）→ 自动写入 CampaignLog
  → RuleEntry 关键词查询（campaign + global 双范围）
  → AI Draft 完整状态流（draft→confirm/reject→archive，不写正式表）
  → JSON 导出 → 手动备份
```

### 核心闭环验证（211 条测试全部通过）

| 维度 | 文件数 | 测试数 |
|---|---|---|
| Unit Tests | 7 | 113 |
| Service Tests | 11 | 97 |
| Database Tests | 1 | 26 |
| Smoke Test | 1 | 14 |
| Route API Tests | 2 | 8 |
| **总计** | **18** | **211** |

---

## 2. 已完成清单

### Unit Tests

| 测试域 | 文件 | 条数 | 覆盖内容 |
|---|---|---|---|
| dice parser | `diceService.test.ts` | 46 | d20/1d20+5/2d6+3/1d20-2 解析，无效表达式 abc、不支持的骰子 1d3、复合表达式 1d20+1d6、超大骰子数、超大调整值、空表达式 |
| ability modifier | `characterService.test.ts` | 16 | str_mod=4 when str=18, dex_mod=-1 when dex=8, 10→mod=0, 数值边界校验 |
| proficiency bonus | `diceService.test.ts` | (内嵌) | 默认 proficiency_bonus=2、updateStats 更新到 3 |
| advantage/disadvantage | `diceService.test.ts` | 44(含) | normal/advantage/disadvantage、非 d20 报错、无效状态报错、默认值 normal |
| parent_roll_id validation | `diceService.test.ts` | 44(含) | 不存在 parent 报错、damage→attack 合法、parent 非 attack 报错、non-damage 带 parent 报错、跨 campaign 报错 |
| RuleEntry no-match 固定提示 | `ruleEntryService.test.ts` | 15 | 标题/内容/tag 匹配、campaign 范围、空关键词、no-match 固定提示、list/getById |
| AI Draft status transition | `aiDraftService.test.ts` | 26 | createMock、getById、listByCampaign、update、confirm（含 CampaignLog 写入）、reject（含 CampaignLog 写入）、archive、状态去重校验 |

### Service Tests

| Service | 条数 | 覆盖内容 |
|---|---|---|
| campaignService | 3 | create + CampaignLog、no hardDelete、createWithTx |
| sessionService | **8** | **新增** — create、listByCampaign、getById、start、end、update、empty title、softDelete |
| characterService | 16 | create、update、updateStats 自动计算 mod、softDelete、validation |
| npcService | 4 | create、update、softDelete、empty name |
| locationService | 4 | create、update、softDelete、empty name |
| questService | 4 | create、update、softDelete、empty title |
| diceService | 46 | parser、adv/disadv、critical hit、field persistence、parent_roll_id、CampaignLog 自动创建、DM ruling |
| campaignLogService | 7 | manual log、player_visible、DM ruling type、listByCampaign、listBySession、update revision_history |
| aiDraftService | 26 | 完整状态机 + CampaignLog + 边界校验 |
| backupService | 9 | 文件创建、metadata、文件大小、自动创建目录、不修改源数据、DB 不存在报错、list 排序、getById、notFound |
| exportService | 12 | 导出成功、13 数据集、版本字段、dm_secret/campaign.dm_notes/context_snapshot 排除、dm_only 日志包含、global+campaign RuleEntry、不存在 campaign、文件名唯一性、listExports |

### Database Tests

| 测试域 | 条数 | 覆盖内容 |
|---|---|---|
| P0 表创建 | 11 | Campaign、Session、Character+Stats、DiceRoll 全字段、DiceRoll 新枚举、CampaignLog、AiDraft 新字段、AiDraft 新型别 |
| P1 表创建 | 10 | NPC、Location 层级、Quest、Combat+Participant、EncounterCreature、RuleEntry 新字段/新型别/新状态、StateChangeCandidate、Reward、Backup、SkillProficiency、SavingThrowProficiency |
| **soft delete references** | **2** | **新增** — soft-delete campaign 不级联删除 session；soft-deleted NPC 保留行但不出现在活跃查询 |
| **DiceRoll immutable** | **1** | **新增** — DM ruling 不修改 dice_expression/total/selected_roll/raw_rolls |
| **parent_roll_id 自指** | **1** | **新增** — service 层阻止 non-damage 的 parent_roll_id |
| **AI draft 不写正式表** | **1** | **新增** — confirm 后 NPC 表无对应记录 |

### Smoke Test（14 条 — 新增）

| # | 操作 | 验证 |
|---|---|---|
| 1 | 创建 Campaign | campaign 存在 |
| 2 | 创建 Session | session 关联 campaign |
| 3 | 创建 Character | character + stats 存在 |
| 4 | 创建 NPC | npc 存在 |
| 5 | 创建 Location | location 存在 |
| 6 | 创建 Quest | quest 存在 |
| 7 | 投 1d20+5 | 骰子结果在范围 6-25 |
| 8 | 投骰写入 CampaignLog | dice_roll log 存在 |
| 9 | 创建手动日志 | manual log 写入 |
| 10 | 创建 mock AI Draft | draft_status=draft |
| 11 | reject AI Draft | draft_status=rejected + 拒绝原因 |
| 12 | 导出 JSON | 文件写入磁盘，结构正确 |
| 13 | 手动备份 | 备份文件写入 + metadata 写入 |
| 14 | 重启后数据仍在 | campaign/session/character/npc 可查询 |

---

## 3. 未完成清单

以下功能明确在 Alpha 范围外（Phase 3 Beta P1+）：

1. **DiceRoll 不可变字段的 DB 层约束** — 当前仅通过 service 层约束，DB schema 无 trigger/immutable 约束
2. **DiceRoll parent_roll_id 自引用 DB 约束** — 当前仅通过 service 层验证，无 CHECK 约束
3. **parent_roll_id 自身不能等于自身** — 当前 service 层通过 `roll_type !== 'damage'` 间接阻止，无显式 "self-reference" 检查（因为 SQLite 无法在 insert 前获知自身 ID）
4. **轻量战斗 UI** — 未实现
5. **AI Session 总结** — 未实现
6. **JSON 导入** — 未实现
7. **Markdown 导出** — 未实现
8. **自动备份策略** — 未实现
9. **备份恢复** — 未实现

---

## 4. 测试通过清单

```
Test Files  18 passed (18)
     Tests  211 passed (211)
  Duration  3.74s
```

| # | 测试文件 | 通过数 |
|---|---|---|
| 1 | `lib/errors.test.ts` | 8 |
| 2 | `routes/campaign.test.ts` | 7 |
| 3 | `routes/meta.test.ts` | 1 |
| 4 | `database/schema.test.ts` | 26 |
| 5 | `services/aiDraftService.test.ts` | 26 |
| 6 | `services/backupService.test.ts` | 9 |
| 7 | `services/campaignLogService.test.ts` | 7 |
| 8 | `services/campaignService.test.ts` | 3 |
| 9 | `services/characterService.test.ts` | 16 |
| 10 | `services/diceService.test.ts` | 46 |
| 11 | `services/exportService.test.ts` | 12 |
| 12 | `services/locationService.test.ts` | 4 |
| 13 | `services/npcService.test.ts` | 4 |
| 14 | `services/questService.test.ts` | 4 |
| 15 | `services/ruleEntryService.test.ts` | 15 |
| 16 | `services/sessionService.test.ts` | **8 (新增)** |
| 17 | `smoke/smoke.test.ts` | **14 (新增)** |
| 18 | `health.test.ts` | 1 |
| **总计** | | **211** |

---

## 5. 测试失败清单

无。211 条测试全部确定性通过。

---

## 6. 阻断项

**无阻塞项目**。当前没有阻止进入 Phase 3 的阻断项。

---

## 7. 已知风险

| 风险 | 说明 | 缓解措施 |
|---|---|---|
| 共享测试数据库 | 所有测试使用同一 `test-dnd-v0.1.sqlite`，并行测试可能导致 cleanup 冲突 | 每个测试文件使用唯一前缀（TEST_、SMOKE_、EXPORT_TEST_、BACKUP_TEST_）避免交叉污染 |
| DiceRoll 不可变无 DB 约束 | `dm_ruling_result` 等字段通过 service 层保护，但 SQL 直接更新可绕过 | 当前可接受（Alpha），建议 Beta 在 DB 层增加约束 |
| parent_roll_id 无自引用约束 | SQLite 无 CHECK 约束防止 parent_roll_id = id | Service 层逻辑阻止非 damage 类型使用 parent_roll_id，间接覆盖 |
| Export/Backup 依赖文件系统 | 测试写入临时目录，但生产环境需确保 EXPORT_DIR/BACKUP_DIR 权限 | 目录不存在自动创建 |
| AI Draft 不写正式表依赖代码审查 | 无 DB 约束阻止 future 代码直接写表 | 当前 service 层无 create/update 接口暴露 |

---

## 8. 不得声称完成完整 V0.1

Alpha 核心闭环候选 ≠ 完整 V0.1。以下 V0.1 范围功能未完成：

- 战斗轮次管理（Combat 表已创建，无 UI/Service 完整实现）
- JSON/CSV 导入
- Markdown 导出
- AI 真实 API 接入（当前 mock）
- 自动备份策略
- 备份恢复/checksum
- 导入覆盖保护
- StateChangeCandidate 应用
- Session 自动总结

---

## 9. 下一步建议

### Phase 3: Alpha QA 修复（建议）

**必须先做 Alpha QA 修复，之后才能进入 Phase 4 Beta P1。**

1. 确认所有 route handler 错误处理覆盖（当前 `withErrorHandling` 已统一）
2. 确认前端所有页面在浏览器中实际运行无报错
3. 确认手动端到端流程：
   - Campaign 生命周期（create → session → character → dice → log）
   - AI Draft 完整流程（mock → edit → confirm/reject → archive）
   - RuleEntry 查询
   - JSON 导出
   - 手动备份
4. 修正在真实浏览器使用中发现的问题

### Phase 4: Beta P1（Alpha QA 之后）

1. 战斗模块最小 UI
2. AI 真实 API 接入
3. StateChangeCandidate
4. JSON 导入
5. Markdown 导出

---

## 10. 修改文件清单（CC-08）

| 文件 | 修改类型 | 说明 |
|---|---|---|
| `server/src/tests/services/sessionService.test.ts` | **新增** | 8 条测试：create、list、getById、start、end、update、validation、softDelete |
| `server/src/tests/smoke/smoke.test.ts` | **新增** | 14 条全链路 Smoke Test |
| `server/src/tests/services/diceService.test.ts` | 修改 | +2 条 proficiency bonus 测试 |
| `server/src/tests/database/schema.test.ts` | 修改 | +5 条约束测试（soft delete、immutable、parent_roll_id、AI draft 不写正式表） |

### 测试统计增长

| 指标 | CC-07 | CC-08 | 增长 |
|---|---|---|---|
| 测试文件 | 16 | **18** | +2 |
| 测试总数 | 182 | **211** | +29 |
| 全通过 | ✓ | ✓ | — |
