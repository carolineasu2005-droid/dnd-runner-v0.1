# DND 跑团中控台 V0.1

A local DND session companion console. Single-user, local-first, AI-assisted DND 5e 2014 campaign manager.

## Tech Stack

- **Frontend**: React + Vite + TypeScript + Tailwind CSS
- **Backend**: Node.js + Fastify + TypeScript
- **Database**: SQLite via Prisma ORM (Phase 1+)
- **Package Manager**: pnpm workspace
- **Testing**: Vitest

## Quick Start

```bash
pnpm install
pnpm dev:server   # API → http://localhost:3001
pnpm dev:web      # Web → http://localhost:5173
pnpm test         # Run tests
```

## Project Structure

```
dnd-runner-v0.1/
  apps/web/            # React + Vite frontend
  server/              # Fastify API server
    src/routes/        # API route handlers
    src/services/      # Business logic
    src/ai/            # AI integration
    src/db/            # Database client
    src/import-export/ # Import/export logic
    src/backup/        # Backup logic
    src/tests/         # Test files
  prisma/              # Prisma schema & migrations
  data/                # SQLite DB, exports, backups
  docs/                # Documentation
  scripts/             # Utility scripts
```

## Development Phases

| Phase | Scope |
|---|---|
| Alpha (current) | P0 core loop |
| Beta | Combat, AI summary, Markdown export |
| Final | Hardening, backup/restore, DM secret control |
