# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

DND跑团程序 V0.1 — A local DND session companion console. Single-user, local-first, AI-assisted DND 5e 2014/SRD 5.1 campaign manager.

## Tech Stack

- **Frontend**: React + Vite + TypeScript + Tailwind CSS + Zustand
- **Backend**: Node.js + Fastify + TypeScript
- **Database**: SQLite via Prisma ORM
- **AI**: aiService + promptTemplateRegistry + aiValidationService (isolated from formal data)
- **Package Manager**: pnpm workspace
- **Testing**: Vitest (+ light-my-request for API tests, Playwright for E2E)

## Key Commands

```bash
pnpm install              # Install all workspace dependencies
pnpm dev:server           # Start API dev at :3001
pnpm dev:web              # Start web dev at :5173
pnpm test                 # Run all tests (Vitest)
pnpm test:unit            # Unit tests only
pnpm test:service         # Service layer tests
pnpm test:ai-mock         # AI mock tests
pnpm db:generate          # Generate Prisma Client
pnpm db:migrate           # Run Prisma migrations
pnpm db:seed              # Seed minimal rules + test campaign data
pnpm db:studio            # Open Prisma Studio
pnpm lint                 # TypeScript type-check + lint

# Note: pnpm install needs to be followed by `pnpm -F server db:generate`
# because Prisma Client generation requires the schema path explicitly.
```

## Architecture

### Monorepo Layout (pnpm workspace)

```
dnd-runner-v0.1/
  apps/web/          # React + Vite frontend
  server/            # Fastify API server
  prisma/            # Schema, migrations, seed
  data/              # SQLite DB, exports, backups
  scripts/           # Dev utility scripts
  docs/              # Engineering docs + product inputs
```

### Key Architectural Constraints

1. **Frontend never touches the database** — all data goes through API routes.
2. **Frontend never contains core business rules** — display, forms, API calls only.
3. **Random dice rolls only from `diceService`** — no Math.random() in frontend or AI.
4. **AI never writes to formal tables** — AI output goes to `ai_drafts` or `state_change_candidates`.
5. **AI never calls state-mutating services** (e.g. `characterService.patchHp`).
6. **All state changes must be traceable** — service method + CampaignLog entry.
7. **Import/restore/bulk-delete must call `backupService` first**.
8. **All JSON exports include `appVersion`, `schemaVersion`, `exportedAt`**.

### Data Flow

**Main write path:**
UI → API routes → Service layer → Prisma → SQLite

**AI path:**
UI → Feature service → contextBuilder → aiService → aiValidationService → aiDraftService/stateChangeCandidateService → Richard confirm/edit/reject → normal service writes formal tables → CampaignLog audit

### Write Isolation Rules

| Service | Can Write | Cannot Write |
|---|---|---|
| campaignService | campaigns, campaign_logs | dice_rolls, ai_drafts |
| diceService | dice_rolls, campaign_logs | character_stats, npcs, quests |
| aiDraftService | ai_drafts, campaign_logs | npcs, locations, quests (formal) |
| stateChangeCandidateService | state_change_candidates, campaign_logs | bypass normal service on apply |

### P0 Tables (Alpha)

campaigns, sessions, characters, character_stats, skill_proficiencies, saving_throw_proficiencies, dice_rolls, campaign_logs, ai_drafts, backups

### P1 Tables (Beta)

npcs, locations, quests, combats, combat_participants, encounter_creatures, rule_entries, state_change_candidates, rewards

### P2 Tables (Deferred)

inventory_items, spell_resources, world_state_summaries, rule_collections, favorite_rules, export_records, import_records

### Critical Design Rules

- **Soft delete** for all core objects (`archived_at`/`deleted_at`), no hard deletes.
- **DiceRoll core fields are immutable** after creation (only `dm_ruling_*` can be added later).
- **CampaignLog stores object_snapshot** at event time, so logs survive object deletion.
- **AI output validated via JSON Schema** (`/server/src/ai/schemas/`) before entering pending state.
- **AI prompts** in `/server/src/ai/prompts/*.md` — centralized, not scattered in services.
- **DM secret isolation** — `include_dm_secret=false` by default in context building and exports.

## Test Structure

```
server/src/tests/unit/       # dice parser, ability calc, AI validation
server/src/tests/service/    # campaign/session/character/dice/log services
server/src/tests/database/   # Prisma relations, soft delete refs
server/src/tests/ai-mock/    # AI JSON validation, forbidden field scan
apps/web/src/tests/e2e/      # Playwright smoke tests
```

## Release Phases

| Phase | Scope |
|---|---|
| Alpha (current) | P0 core loop: Campaign → Session → Character → Dice → Log → AI Draft → JSON Export → Backup → Persist |
| Beta | Add Combat, EncounterCreature, RuleEntry, AI Summary, StateChangeCandidate, Markdown Export, JSON Import |
| Final | Hardening: import rollback, backup/restore, DiceRoll immutability, DM secret control, full AI mock tests |

## AI Safety Rules

- AI provider defaults to `mock` in `.env` — manual CRUD, dice, logs, export must work without AI.
- `aiValidationService` scans for forbidden fields: `direct_write`, `write_to_table`, `apply_now`, `hp auto apply`, `quest auto complete`.
- RuleEntry no-match → do NOT call AI, return fixed message.
- Defiance in Phlan original text must never appear in seed data or prompts.
