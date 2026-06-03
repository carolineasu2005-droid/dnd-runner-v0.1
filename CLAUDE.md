# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

DND跑团程序 V0.1 — A local DND session companion console. Single-user, local-first, AI-assisted DND 5e 2014/SRD 5.1 campaign manager.

## Tech Stack

- **Frontend**: React + Vite + TypeScript + Tailwind CSS
- **Backend**: Node.js + Fastify + TypeScript
- **Database**: SQLite via Prisma ORM (Phase 1+)
- **Package Manager**: pnpm workspace
- **Testing**: Vitest

## Commands

```bash
pnpm install        # Install all workspace dependencies
pnpm dev:server     # Start API dev at :3001
pnpm dev:web        # Start web dev at :5173
pnpm test           # Run all server tests (Vitest)
```

## Project Structure

```
dnd-runner-v0.1/
  apps/web/            # React + Vite frontend
    src/               # Source code
  server/              # Fastify API server
    src/
      routes/          # API route handlers
      services/        # Business logic
      ai/              # AI integration
      db/              # Database client
      import-export/   # Import/export logic
      backup/          # Backup logic
      tests/           # Test files
  prisma/              # Prisma schema & migrations
  data/                # SQLite DB, exports, backups
  docs/                # Documentation
  scripts/             # Utility scripts
```

## Working Rules

每次完成一个阶段或任务后，必须在 `docs/` 目录下生成对应的交付报告（`.md`），记录已完成内容、未完成内容、修改文件清单、测试结果、风险与问题等。

## Status

**Current: CC-03 后端基础架构与 Service 骨架 — 已完成**
- 12 个 service 文件（campaignService / sessionService / diceService 完整实现）
- 14 组 route 文件（含 health + meta）
- 统一错误类型（AppError + ErrorCodes）
- 统一 API 响应格式（success / list / error）
- 事务辅助函数（withTransaction）
- 基础验证辅助（requireField / requireNonEmptyString / validateRequiredFields）
- GET /health（已有）+ GET /api/v1/meta（新增）
- 38 个测试全部通过

**Next: CC-04**

## Key Constraints

1. Frontend never touches the database.
2. Random dice rolls only from diceService.
3. AI never writes to formal tables.
4. All state changes must be traceable via CampaignLog.
5. Import/restore/bulk-delete must call backupService first.
6. All JSON exports include appVersion, schemaVersion, exportedAt.
