# Sovereign Architect Master Specification (MVP + V1.1)

This document is the consolidated implementation contract for this repository. It aligns the existing PSIRUK MVP with V1.1 Pilgrimage Exchange features and the OpenAI-compatible agent tool suite.

## 1) Locked Product and Technical Decisions

- **Brand promise:** From reactive survival to sovereign creation.
- **Persistence:** PostgreSQL via `DATABASE_URL` in `apps/api/.env.local`; raw SQL migrations only.
- **LLM layer:** OpenAI-compatible API (`LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL`) with local Ollama default (`http://localhost:11434/v1`) and provider portability (OpenRouter, Gemini, DeepSeek).
- **Dual-lens UX (`users.lens_mode`):**
  - `grounded` (default): plain, emotionally intelligent coaching language.
  - `esoteric`: symbolic mirror framing (never deterministic fate framing).
- **Visual accessibility:** gold-on-black theme with WCAG AA-friendly contrast.
- **Safety:** tiered distress/crisis handling; Tier-2 must halt coaching and return crisis resources.
- **Privacy/Ethics:** independent onboarding consent for disclaimer and memory opt-in; encrypted birth date or symbolic seed fallback; cascade-delete privacy purge; no financialized breakthrough mechanics.

## 2) Core Loops

### Solo MVP Loop
1. Onboarding consent and profile setup.
2. Daily check-in (mood, energy, intensity) + deterministic field computation.
3. Alchemy coaching progression.
4. Signature ritual completion.
5. Sovereign action commitment (1–3 actions).
6. Weekly review of patterns and completion rates.

### V1.1 Pilgrimage Exchange
- 7-pilgrim cohort containers (7 chambers).
- Proof-of-Shift stars for verified loop completion.
- Constellation Vault: anonymized transmission cards and star-based unlock.

## 3) Data Model (Consolidated)

### Existing MVP tables
- `users`
- `energy_logs`
- `belief_maps`
- `ritual_sessions`
- `sovereign_actions`
- `memory_themes`

### V1.1 tables
- `cohorts`
- `cohort_memberships`
- `constellation_vault`
- `vault_unlocks`
- `star_ledger`

See migration files under `apps/api/migrations/`, especially `001_init.sql` and `012_v1_1_pilgrimage_exchange.sql`.

## 4) Deterministic Temporal Vortex Engine

- `vortexReduce(n) = n <= 0 ? 0 : (n % 9 === 0 ? 9 : n % 9)`
- Active Node: `vortexReduce(universal_day + life_path_or_seed)`
- Active Tormentor: `((day_month_current + day_month_natal) % 3) + 10` (especially surfaced on high-intensity days)
- Node/Tormentor language must remain reflective, not predictive or fatalistic.

## 5) Agent Safety and Prompting Contract

- Runtime injects: `lens_mode`, `progression_state`, vortex field, and user context.
- Tier-2 deterministic crisis classification runs before model coaching.
- Disallowed outputs include validating delusions, encouraging coercion/control, or blame framing for trauma.
- Coach closes loops with concrete offline action and anti-dependency guidance.

## 6) Agent Tool Contract

`apps/api/src/agent/tools.ts` defines the canonical function-tool surface:
- `get_user_field_and_context`
- `log_daily_checkin`
- `save_belief_reframe`
- `create_sovereign_actions`
- `trigger_guided_ritual`
- `update_memory_theme`
- `browse_constellation_vault`
- `unlock_vault_transmission`
- `draft_vault_transmission`
- `trigger_crisis_escalation`

## 7) Tool Execution and Isolation Contract

`apps/api/src/agent/toolRouter.ts` is the authoritative server execution router.

Rules:
- Authenticated `userId` is server-owned (never accepted from model args).
- Memory writes require `memory_opt_in = true`.
- Vault unlock requires positive star balance and approved card.
- Publish path uses PII-stripped vault preview generation.
- Unknown tool names are hard errors.

## 8) API Rollout Notes (Feature-Flagged V1.1)

V1.1 routes are guarded by `V1_1_FEATURES_ENABLED`:
- `GET /api/v1/cohorts/active`
- `GET /api/v1/vault/cards`
- `POST /api/v1/vault/unlock`
- `POST /api/v1/vault/draft`
- `POST /api/v1/vault/publish`

When disabled, these return feature-not-enabled responses without impacting MVP routes.

## 9) Frontend Integration Notes

- Existing onboarding/today/weekly/settings/privacy loops remain primary.
- V1.1 vault UX is additive and isolated to dedicated navigation entry points.
- UI must tolerate disabled V1.1 features gracefully.

## 10) Verification and Quality Gates

- Additive migrations only.
- Focused API tests for tool execution, star spending, memory-consent gates, and crisis escalation outputs.
- Preserve existing behavior of MVP endpoints and pages while introducing V1.1 additions.
