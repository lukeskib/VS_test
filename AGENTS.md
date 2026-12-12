# AGENTS.md — Sovereign Architect Backend Rules

## Stack & Persistence
- Runtime: Node.js + TypeScript + Express + PostgreSQL (`pg` Pool, raw SQL migrations in `migrations/`). Do NOT introduce Prisma or other ORMs.
- Schema: Strictly use the 6 MVP tables (`users`, `energy_logs`, `belief_maps`, `ritual_sessions`, `sovereign_actions`, `memory_themes`) and V1.1 tables (`cohorts`, `cohort_memberships`, `constellation_vault`, `vault_unlocks`, `star_ledger`).
- Privacy Law: NEVER store raw chat transcripts in PostgreSQL. Only store distilled themes in `memory_themes` when `users.memory_opt_in = TRUE`.

## LLM & Safety Architecture
- All LLM calls MUST go through `src/services/llmRouter.ts` (OpenAI-compatible API via `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL`, optional `LLM_MODEL_FAST`, `LLM_MODEL_FRONTIER`). Never call providers directly inside route handlers.
- Validate all incoming request bodies with `zod`.
- Run deterministic Tier-2 crisis checks before every coaching LLM call. If triggered, halt coaching and return `ui_action: "HALT_COACH_SHOW_CRISIS_CARD"` with 988 + `https://findahelpline.com`.

## Frontend Contract
- Keep endpoints aligned with the web client integration in `apps/web/src/lib/api.ts` and `apps/web/src/pages/*.tsx`.
- Core coach/today flow endpoints:
  - `/api/v1/field/today`
  - `/api/v1/checkins`
  - `/api/v1/coach/message`
  - `/api/v1/rituals/complete`
  - `/api/v1/actions/:id`
  - `/api/v1/privacy/memory`
  - `/api/v1/cohorts/active`
  - `/api/v1/vault/cards`
