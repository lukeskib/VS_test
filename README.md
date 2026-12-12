# PSIRUK MVP Scaffold

This repository includes:
- `apps/api`: Express + TypeScript backend
  - PostgreSQL persistence (raw SQL migrations)
  - lightweight bearer-token session auth for API routes
  - session logout endpoint (`POST /api/v1/auth/logout`)
  - logout-all endpoint (`POST /api/v1/auth/logout-all`)
  - session refresh endpoint (`POST /api/v1/auth/refresh`)
  - session inspect endpoint (`GET /api/v1/auth/session`)
  - configurable API rate limiting (global + coach-message specific)
  - ritual library endpoints (`GET /api/v1/rituals/library`, `POST /api/v1/rituals/library/:key/start`)
  - manifestation session endpoints (`POST /api/v1/manifestations`, `GET /api/v1/manifestations`)
  - milestone endpoints (`POST /api/v1/milestones`, `GET /api/v1/milestones`)
  - support triage endpoints (`POST /api/v1/support/tickets`, `GET /api/v1/support/tickets`)
  - operational readiness endpoints (`POST /api/v1/ops/checks`, `GET /api/v1/ops/checks`)
  - ops cadence alerts endpoint (`GET /api/v1/ops/cadence-alerts`) for stale checks/follow-ups/review signals
  - beta operations endpoints (`POST /api/v1/beta-ops/reviews`, `GET /api/v1/beta-ops/reviews`)
  - launch readiness gate endpoints (`POST /api/v1/launch-readiness/gates`, `GET /api/v1/launch-readiness/gates`)
  - launch readiness summary endpoint (`GET /api/v1/launch-readiness/summary`)
  - deterministic Temporal Vortex Engine
  - onboarding, check-ins, coach messaging, actions, weekly review, privacy/memory endpoints
  - analytics summary endpoint (`GET /api/v1/analytics/summary?userId=<uuid>&windowDays=30`)
  - safety gateway with Tier-1/Tier-2 handling
  - provider-agnostic OpenAI-compatible LLM router (`LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL`, optional `LLM_MODEL_FAST`, `LLM_MODEL_FRONTIER`)
- `apps/web`: React + TypeScript frontend
  - returning-user sign-in and account creation
  - in-app legal pages (`/legal/terms`, `/legal/privacy`, `/legal/symbolic-disclaimer`, `/legal/data-deletion`)
  - daily check-in + coach flow
  - guided `/today` ceremony flow: check-in → field reading → coach → ritual closure → action commitment
    - hybrid progression (auto for deterministic handoffs, manual for reflective checkpoints)
    - structured action commitment fields linked to reading patterns
    - guided thought-clearance prompts feeding transmutation intent
    - concise field-reading reflection for users, with deeper symbolic+grounded invocation injected into coach context
  - signature meditation flow (`/meditation`) with guided text and browser-audio narration
  - ritual library flow (`/rituals`) with start + complete lifecycle
    - dynamic meditation preview generated from ritual release/transmutation inputs with breath cadence guidance
  - manifestation session flow (`/manifestation`) with script, affirmation, identity shift, and aligned actions
  - milestone archive flow (`/milestones`) for logging breakthroughs and lessons
  - support & triage flow (`/support`) for bug/safety/privacy/content issue intake with SLA targets
  - ops readiness flow (`/ops-readiness`) for logging weekly safety/privacy/crisis/support operational checks
    - includes cadence alert statuses and optional evidence links per check entry
  - beta operations flow (`/beta-ops`) for weekly invite/survey/interview/priority tracking
  - launch readiness gate flow (`/launch-readiness`) for final pre-launch checks and owner assignments
    - includes evidence links per gate criterion and combined launch signal (gate readiness + cadence alerts + beta cadence health)
  - settings route (`/settings`) for lens and memory controls
  - V1.1 constellation vault route (`/vault`) for cohort star balance + transmission unlock
  - action list with complete/skip controls
  - weekly review metrics and insight sections
  - analytics dashboard page (`/analytics`) backed by summary API
    - includes north-star Weekly Sovereign Loop Completion and D7/D30 retention checkpoints
  - privacy/memory vault

## Run locally

### API
1. Copy `apps/api/.env.example` to `apps/api/.env.local`.
2. Ensure PostgreSQL is running and `DATABASE_URL` is valid.
3. Run migrations:
   - `pnpm --dir apps/api migrate`
4. Start API:
   - `pnpm --dir apps/api dev`
5. Run API tests:
   - `pnpm --dir apps/api test`
   - Includes endpoint auth-session lifecycle coverage (`onboarding -> protected route -> logout -> denied`).

### Web
1. Start web:
   - Copy `apps/web/.env.example` to `apps/web/.env.local` (or set `VITE_API_BASE_URL` in your shell).
   - `pnpm --dir apps/web dev`
2. Open `http://localhost:5173`
3. Run web tests:
   - `pnpm --dir apps/web test`
4. Run the browser smoke check (API running on port 8080):
   - `pnpm test:e2e`
   - First-time setup: `pnpm --dir apps/web exec playwright install chromium`

## Environment variables
Required:
- `DATABASE_URL`
- `APP_ENCRYPTION_KEY`

LLM:
- `LLM_BASE_URL`
- `LLM_API_KEY`
- `LLM_MODEL`
- `LLM_MODEL_FAST` (optional override for low-latency chat/tool calls)
- `LLM_MODEL_FRONTIER` (optional override for higher-capability requests)

Optional moderation adapter:
- `MODERATION_BASE_URL`
- `MODERATION_API_KEY`
- `MODERATION_TIMEOUT_MS`
- `MODERATION_POLICY` (`allow_fallback` default; `require_provider` keeps strict mode telemetry but coach still falls back if provider is down)
- `MODERATION_HEALTH_URL` (optional health endpoint; defaults to `<MODERATION_BASE_URL>/health`)
- `MODERATION_HEALTH_INTERVAL_MS` (periodic provider health check interval; default `300000`)
- `CRISIS_DEFAULT_REGION` (2-letter region code used when language/override is unavailable)
- `CLIENT_ORIGIN` (supports one or more comma-separated exact origins or project-scoped wildcard patterns)
  - Example for Vercel production + this project's preview aliases:
    - `https://vs-test-web.vercel.app,https://vs-test-*-psiruks-projects.vercel.app`
  - Wildcards are literal host-patterns only; avoid broad values such as `https://*.vercel.app`.

Web runtime:
- `VITE_API_BASE_URL`
  - Required for preview/production: use the standalone API origin plus `/api/v1`.
  - If unset:
    - local browser hosts (`localhost`, `127.0.0.1`, `::1`) -> `http://localhost:8080/api/v1`
    - preview/production displays an explicit configuration error and blocks API requests instead of POSTing to the static Web host.

Rate limiting:
- `RATE_LIMIT_WINDOW_MS`
- `RATE_LIMIT_MAX_REQUESTS`
- `RATE_LIMIT_COACH_MAX_REQUESTS`
- `RATE_LIMIT_AUTH_MAX_REQUESTS` (default `10`; sign-in attempts per IP/path)
- `COACH_DAILY_SESSION_LIMIT` (default `20`; per-user daily deep-coaching cap based on `CURRENT_DATE`)
- `V1_1_FEATURES_ENABLED` (`true`/`1` to enable V1.1 cohort + vault APIs)

## Notes
- `.env.local` is loaded first by the API config.
- Most `/api/v1/*` routes require `Authorization: Bearer <sessionToken>`.
- `sessionToken` is returned by onboarding and dev test-user endpoints.
- Web app automatically clears stale sessions and redirects to onboarding on `401`.
- Expired auth sessions are purged during migration, on API startup, and every 6 hours while API is running.
- API responses include `x-request-id` for request correlation; auth `401` payloads also include `requestId`.
- Web app auto-extends active sessions when expiry is near (within 24 hours).
- Manual **Extend session** control is hidden in normal UX and shown only in debug/dev mode (`VITE_SHOW_SESSION_DEBUG=1` or dev runtime).
- Privacy vault destructive controls require explicit confirmation prompts.
- Authenticated operations can inspect moderation readiness with `GET /api/v1/ops/moderation-status`; it reports policy, provider configuration, cached health-check state/time, and coach availability.
- Onboarding and settings include direct links to legal/policy pages.
- Local $0 LLM development works with Ollama (`http://localhost:11434/v1`).
- Tier-2 crisis output includes US 988, Crisis Text Line (HOME to 741741), and international fallback (`https://findahelpline.com`).
- Tier-2 crisis output now localizes hotline guidance for `US`, `CA`, `GB`, `AU`, `NZ` based on `x-crisis-region` (if provided) or `Accept-Language`; always includes international fallback (`https://findahelpline.com`).
- Coach remains available in resilient fallback mode when moderation provider checks fail; safety classification falls back to deterministic keyword logic.
- `/today` surfaces a resilient-mode notice only when the coach response explicitly flags degraded depth.
- `/api/v1/coach/message` accepts optional `history` turns (`role: user|assistant`, `content`) so the coach can respond with multi-turn conversational continuity.
- Coach endpoint enforces a per-user daily deep-coaching cap and returns a paused closure response with offline actions once the cap is reached.
- For local development, `MODERATION_POLICY=allow_fallback` is the default and supports deterministic keyword classification without a moderation provider.

## Development shortcuts
- Use onboarding page button **Use dev test user** to skip manual onboarding in local development.
- Onboarding remains auth-first, then redirects to `/calibrate` for post-login calibration.
- Calibration is completed before Today via dynamic threshold flow or guided fallback choices.
- Today is ceremony-only and consumes read-only calibration context for coach tone steering.
- If you are not running a moderation provider locally, set `MODERATION_POLICY=allow_fallback`.

## Share with external testers (preview/staging link)
Use separate Vercel projects for web and API (do not use the repository-root Vercel Services shape):

1. In the Vercel dashboard, create the API project (or edit the existing project):
   - Open **Settings → General**
   - Change **Framework Preset** from `Services` to `Express`
   - Set **Root Directory** to `apps/api`
   - Save both settings
   - `DATABASE_URL`
   - `APP_ENCRYPTION_KEY`
   - `CLIENT_ORIGIN=https://<your-web-preview-domain>`
   - Optional moderation env vars (`MODERATION_BASE_URL`, `MODERATION_API_KEY`, etc.)
2. Create or edit the Web project:
   - Framework Preset: `Vite`
   - Root Directory: `apps/web`
   - `VITE_API_BASE_URL=https://<your-api-domain>/api/v1`
3. Deploy the API, run/apply migrations, then deploy the web app.
4. Open the web preview URL and create an account or sign in.

Current production values:
- Web origin: `https://vs-test-web.vercel.app`
- API origin: `https://vs-test-api.vercel.app`
- Web `VITE_API_BASE_URL`: `https://vs-test-api.vercel.app/api/v1`
- API `CLIENT_ORIGIN`: `https://vs-test-web.vercel.app`

`VITE_API_BASE_URL` is injected at Web build time. After adding or changing it, redeploy the Web project.

The API project uses Vercel's Express framework entrypoint detection from `apps/api/src/server.ts`/`apps/api/server.js`; it does not depend on a legacy `api/[...route].js` function. `CLIENT_ORIGIN` values are normalized to ignore a harmless trailing slash so the browser's exact origin is accepted by CORS. Keeping the projects separate avoids the Vercel Services monorepo packaging path.

If a deployment reports `[MISSING_SERVICES]`, it is still using a project configured as the `Services` framework. Repository config cannot remove that persisted dashboard preset. Change the API project's preset to `Express` (and the Web project's preset to `Vite`) under **Settings → General**, then trigger a fresh deployment. Do not set a repository root directory or restore the removed root-level `vercel.json` for either split project.

Before account-creation smoke testing, apply migrations `001` through `013` to the production database. Vercel deployment does not automatically run this repository's migration script.

Deployment smoke checks:
1. `GET https://vs-test-api.vercel.app/health` → HTTP 200.
2. Browser Network tab: onboarding request URL begins with `https://vs-test-api.vercel.app/api/v1/`.
3. `OPTIONS` and `POST` for onboarding receive Express/CORS responses, not a static-host 405.
4. Account creation returns HTTP 201 and a session token.

### Support-assisted password setup for legacy beta accounts

Accounts created before password login have no verifier. After verifying the requester through the project’s support process, an administrator can set credentials from a trusted machine:

```bash
RESET_EMAIL=user@example.com RESET_PASSWORD="temporary-secure-password" pnpm --dir apps/api set-password
```

PowerShell:

```powershell
$env:RESET_EMAIL="user@example.com"
$env:RESET_PASSWORD="temporary-secure-password"
pnpm --dir apps/api set-password
Remove-Item Env:RESET_EMAIL, Env:RESET_PASSWORD
```

Tell the user to choose the agreed password during the support interaction. The plaintext password is never stored; only the salted scrypt verifier is written.

### API runtime module contract (Vercel)
- API deploy uses explicit function entry [apps/api/api/[...route].js](C:/Users/semos/Desktop/PsiRuk/VS_test/apps/api/api/[...route].js), which loads the bundled API app artifact for `/api/*` requests.
- Local Node startup uses [apps/api/server.js](C:/Users/semos/Desktop/PsiRuk/VS_test/apps/api/server.js) + `dist/server.bundle.cjs`.
- The API server avoids `app.listen(...)` when running on Vercel (`VERCEL=1`) so function runtime can handle requests directly.
- API build now also emits a bundled runtime artifact (`dist/server.bundle.cjs`) so `server.js` does not depend on runtime package resolution for `cors`/other external modules.

## CI quality gates
GitHub Actions workflow: `.github/workflows/ci-quality-gates.yml`

Quality gates run on pull requests and pushes to `main`:
- API tests + migration check (ephemeral PostgreSQL service)
- Web tests
- API build (after API tests)
- Web build (after web tests)

To run locally before opening a PR:
1. `pnpm install --frozen-lockfile`
2. Start PostgreSQL and set `DATABASE_URL`
3. `pnpm --dir apps/api migrate`
4. `pnpm --dir apps/api test`
5. `pnpm --dir apps/web test`
6. `pnpm --dir apps/api build`
7. `pnpm --dir apps/web build`

## Latest migration note
- New migration `002_analytics_events.sql` was added. Re-run `pnpm --dir apps/api migrate` after pulling latest changes.
- New migration `003_auth_sessions.sql` was added. Re-run `pnpm --dir apps/api migrate` after pulling latest changes.
- New migration `004_auth_session_activity.sql` was added. Re-run `pnpm --dir apps/api migrate` after pulling latest changes.
- New migration `005_manifestation_tracks.sql` was added. Re-run `pnpm --dir apps/api migrate` after pulling latest changes.
- New migration `006_milestones.sql` was added. Re-run `pnpm --dir apps/api migrate` after pulling latest changes.
- New migration `007_support_tickets.sql` was added. Re-run `pnpm --dir apps/api migrate` after pulling latest changes.
- New migration `008_operational_checks.sql` was added. Re-run `pnpm --dir apps/api migrate` after pulling latest changes.
- New migration `009_beta_ops_reviews.sql` was added. Re-run `pnpm --dir apps/api migrate` after pulling latest changes.
- New migration `010_launch_readiness_gates.sql` was added. Re-run `pnpm --dir apps/api migrate` after pulling latest changes.
- New migration `011_ops_cadence_evidence_links.sql` was added. Re-run `pnpm --dir apps/api migrate` after pulling latest changes.
- New migration `012_v1_1_pilgrimage_exchange.sql` was added. Re-run `pnpm --dir apps/api migrate` after pulling latest changes.

## Analytics dashboard query pack
- Query file: `apps/api/sql/analytics_dashboard_queries.sql`
- Includes onboarding/check-in trends, action status mix, weekly loop completion trend, tormentor frequency, and retention proxy SQL.
