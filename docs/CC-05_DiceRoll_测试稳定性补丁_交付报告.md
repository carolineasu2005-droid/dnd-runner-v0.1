# CC-05 DiceRoll 测试稳定性补丁 — 交付报告

## 1. 修复目标

移除 diceService 测试中唯一的概率型测试（"200 次随机投骰内至少出现一次自然 20"），改为确定性 RNG 注入方案，消除 CI 随机失败的可能性。

---

## 2. 原概率测试的问题说明

### 旧测试（已删除）

```typescript
it('marks is_critical=true when attack roll gets natural 20', async () => {
  let foundCritical = false;
  for (let i = 0; i < 200; i++) {
    const roll = await diceService.roll({
      campaign_id: testCampaignId,
      dice_expression: '1d20',
      roll_type: 'attack',
    });
    if (roll.is_critical) {
      foundCritical = true;
      break;
    }
  }
  expect(foundCritical).toBe(true);
});
```

### 问题

- 每次测试实际执行 200 次 DB 写入，耗时约 500ms
- 理论上 RNG 在 200 次内永远不出 20 的概率是 `(19/20)^200 ≈ 0.0035%`，虽极低但不为零
- CI 环境、种子 RNG、并行执行等因素可能放大该概率
- 自动化测试必须**100% 确定性通过**

---

## 3. 采用的确定性测试方案

### 方案：Injectable RNG Strategy（选项 A）

在 `diceService.ts` 中：

1. 将 `rollDie()` 中的 `Math.random` 替换为可注入函数 `currentRng`
2. 导出 `__setRng(fn)` 供测试替换，`__resetRng()` 恢复为 `Math.random`
3. 生产代码无变化——默认 RNG 仍是 `Math.floor(Math.random() * sides) + 1`

### 新增测试（4 条确定性）

| 测试 | RNG 注入 | 预期 |
|---|---|---|
| 注入 RNG 返回 20 时 is_critical=true | `__setRng(() => 20)` | is_critical=true, total=20 |
| 注入 RNG 返回 10 时 is_critical=false | `__setRng(() => 10)` | is_critical=false, total=10 |
| 多骰 (2d6) 即使全满也不标记 critical | `__setRng(() => 6)` | is_critical=false |
| __resetRng 后恢复真实随机 | `__resetRng()` | 值在 1-20 范围内 |

### 不污染生产

- `__setRng` / `__resetRng` 命名使用双下划线前缀标识**仅测试用**
- 生产代码不会调用这两个函数
- 默认 RNG 行为完全不变

---

## 4. 是否影响生产随机骰点

**否**。完全不影响：

- 默认 RNG 与修改前完全一致：`Math.floor(Math.random() * sides) + 1`
- `__setRng` / `__resetRng` 仅在测试中调用
- 生产 `diceRoutes.ts` / `diceService.roll()` 入口未接收 RNG 参数
- 用户无法通过 API 指定骰子结果

---

## 5. 修改文件清单

| 文件 | 修改类型 | 说明 |
|---|---|---|
| `server/src/services/diceService.ts` | 修改 | 抽取 `rollDie()` 使用可注入 `currentRng`，新增 `__setRng()`/`__resetRng()` |
| `server/src/tests/services/diceService.test.ts` | 修改 | 删除概率测试，新增 4 条确定性 RNG 测试 |

---

## 6. 测试命令

```bash
pnpm test
```

等价于：

```bash
pnpm -F server test
```

---

## 7. 测试结果

```
Test Files  12 passed (12)
     Tests  113 passed (113)
  Duration  2.46s
```

| 文件 | 通过数 | 说明 |
|---|---|---|
| `diceService.test.ts` | **37**（原 34） | +3 确定性 is_critical 测试，-1 概率测试 |
| 其余 11 个测试文件 | 76 | 不变 |
| **总计** | **113** | 全部通过，无概率依赖 |

---

## 8. 前端 build 结果

```bash
pnpm -F web build
✓ built in 1.11s
```

构建通过，无编译错误。

---

## 9. 是否仍然没有进入 CC-06

**是**。本次修订严格限定在测试稳定性范围内：

- 未修改任何产品功能
- 未扩张 DiceRoll 功能
- 未实现 AI
- 未实现导入导出
- 未实现战斗 UI

---

## 10. 是否建议进入 CC-06

**建议进入 CC-06**。所有测试已确定性通过，无概率依赖，阻断问题已解决。

---

## 11. 仍需顾问 AI 审查的问题

1. **全局 RNG 状态**：`__setRng` 修改的是模块级全局变量。Vitest 对同一文件内的测试默认串行执行，因此无竞态。但如果有多个测试文件共享同一模块实例且并行执行，可能出现 RNG 串扰。当前 `diceService.test.ts` 在 `beforeEach` 中调用 `__resetRng()` 确保隔离。所有其他测试文件不引用 diceService，因此不会产生跨文件干扰。
2. **并行执行安全**：如果未来需要多文件并行测试 diceService，建议将 RNG 改为 `AsyncLocalStorage` 或实例化方式，当前单文件内串行执行没有此问题。不修改生产代码结构的前提下，全局变量是最小侵入方案。
