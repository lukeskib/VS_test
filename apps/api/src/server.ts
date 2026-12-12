import cors from "cors";
import express from "express";
import helmet from "helmet";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { z } from "zod";
import { env } from "./config.js";
import { createPasswordVerifier, decryptText, encryptText, verifyPassword } from "./crypto.js";
import { pool } from "./db.js";
import { logger } from "./logger.js";
import { classifySafety, tier2CrisisMessage } from "./safety.js";
import { generateCoachFromLlmWithTools } from "./llm.js";
import { generateManifestationPlan } from "./manifestation.js";
import { getRitualByKey, ritualLibrary } from "./ritual-library.js";
import { buildWeeklyRecommendations, toIsoDay } from "./analytics.js";
import { purgeExpiredSessions } from "./session-maintenance.js";
import { createRateLimiter } from "./rate-limit.js";
import {
  checkModerationHealth,
  getModerationStatus,
  shouldRefreshModerationHealth,
} from "./moderation.js";
import {
  computeFieldReading,
  groundedPatternForTormentor,
  natalVectorsFromBirthDate,
  natalVectorsFromSeed,
  toVectors,
} from "./vortex.js";
import type { LensMode, ProgressionState } from "./types.js";
import { executeAgentTool } from "./agent/toolRouter.js";
import { anonymizeForVault } from "./services/vault-anonymizer.js";
import { spendStarForUnlock } from "./services/star-ledger-service.js";
import { isOriginAllowed, normalizeOriginPattern } from "./cors.js";
import { LlmProviderError } from "./services/llmRouter.js";

export const app = express();
const allowedOrigins = env.CLIENT_ORIGIN.split(",")
  .map(normalizeOriginPattern)
  .filter(Boolean);
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || isOriginAllowed(origin, allowedOrigins)) {
      callback(null, true);
      return;
    }
    callback(new Error("Origin is not allowed by CORS"));
  },
}));
app.use(express.json());
app.use((error: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (
    typeof error === "object" &&
    error !== null &&
    "type" in error &&
    error.type === "entity.parse.failed"
  ) {
    requestLogger(req).warn({ code: "INVALID_JSON" }, "request body contained invalid JSON");
    return res.status(400).json({
      error: "Request body must be valid JSON.",
      code: "INVALID_JSON",
      requestId: req.requestId ?? "unknown",
    });
  }
  return next(error);
});
app.use("/api/v1", createRateLimiter(env.RATE_LIMIT_MAX_REQUESTS, env.RATE_LIMIT_WINDOW_MS));
app.use((req, res, next) => {
  const incomingRequestId = req.headers["x-request-id"];
  const requestId =
    typeof incomingRequestId === "string" && incomingRequestId.trim().length > 0
      ? incomingRequestId.trim()
      : randomUUID();
  req.requestId = requestId;
  res.setHeader("x-request-id", requestId);
  next();
});
app.use((req, res, next) => {
  const startedAt = Date.now();
  res.on("finish", () => {
    logger.info(
      {
        requestId: req.requestId ?? "unknown",
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        durationMs: Date.now() - startedAt,
      },
      "request completed"
    );
  });
  next();
});

const coachRateLimiter = createRateLimiter(env.RATE_LIMIT_COACH_MAX_REQUESTS, env.RATE_LIMIT_WINDOW_MS);
const authRateLimiter = createRateLimiter(env.RATE_LIMIT_AUTH_MAX_REQUESTS, env.RATE_LIMIT_WINDOW_MS);

const OnboardingSchema = z
  .object({
    email: z.email(),
    password: z.string().min(9).max(128),
    lensMode: z.enum(["grounded", "esoteric"]).default("grounded"),
    progressionState: z.enum(["stray_cat", "observer", "sovereign_architect"]).default("stray_cat"),
    memoryOptIn: z.boolean(),
    disclaimerAccepted: z.boolean(),
    birthDate: z.string().optional(),
    symbolicSeed: z.number().int().min(1).max(9).optional(),
  })
  .refine((v) => Boolean(v.birthDate || v.symbolicSeed), "birthDate or symbolicSeed is required");

const LoginSchema = z.object({
  email: z.email(),
  password: z.string().min(1).max(128),
});

const CheckInSchema = z.object({
  moodLabel: z.string().min(1),
  energyLevel: z.number().int().min(1).max(10),
  emotionalIntensity: z.number().int().min(1).max(10),
});

const CoachMessageSchema = z.object({
  message: z.string().min(1),
  history: z
    .array(z.object({
      role: z.enum(["user", "assistant"]),
      content: z.string().min(1).max(4000),
    }))
    .max(20)
    .optional(),
});

const RitualCompleteSchema = z.object({
  ritualSessionId: z.string().uuid().optional(),
  reflection: z.string().optional(),
});

const RitualStartSchema = z.object({
  intent: z.string().max(500).optional(),
});

const AnalyticsSummaryQuerySchema = z.object({
  windowDays: z.coerce.number().int().min(7).max(90).default(30),
});

const ManifestationSchema = z.object({
  desire: z.string().min(3).max(500),
  underlyingFear: z.string().max(500).optional(),
});

const VaultBrowseQuerySchema = z.object({
  activeNode: z.coerce.number().int().min(1).max(9),
});

const VaultUnlockSchema = z.object({
  vaultCardId: z.uuid(),
});

const VaultDraftSchema = z.object({
  beliefMapId: z.uuid(),
  sovereignActionId: z.uuid(),
});

const VaultPublishSchema = z.object({
  beliefMapId: z.uuid(),
  sovereignActionId: z.uuid(),
  activeNode: z.number().int().min(1).max(9),
  activeTormentor: z.number().int().min(10).max(12).optional(),
  cohortId: z.uuid().optional(),
  approveNow: z.boolean().default(false),
});

const MilestoneSchema = z.object({
  title: z.string().min(3).max(200),
  insight: z.string().max(1000).optional(),
});

const SupportTicketSchema = z.object({
  category: z.enum(["bug", "safety", "privacy", "content", "other"]),
  priority: z.enum(["normal", "urgent"]).default("normal"),
  subject: z.string().min(3).max(160),
  details: z.string().min(10).max(4000),
});

const OpsCheckSchema = z.object({
  checkType: z.enum([
    "safety_qa_audit",
    "privacy_deletion_drill",
    "crisis_resource_review",
    "support_triage_review",
  ]),
  status: z.enum(["passed", "needs_followup"]).default("passed"),
  notes: z.string().max(2000).optional(),
  evidenceUrl: z.string().url().max(1000).optional(),
  periodStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

const OpsListQuerySchema = z.object({
  windowDays: z.coerce.number().int().min(7).max(365).default(90),
});

const OpsCadenceAlertsQuerySchema = z.object({
  checkWindowDays: z.coerce.number().int().min(1).max(60).default(14),
  followupThresholdDays: z.coerce.number().int().min(1).max(180).default(14),
  betaWindowDays: z.coerce.number().int().min(1).max(60).default(14),
});

const OPS_CHECK_TYPES = [
  "safety_qa_audit",
  "privacy_deletion_drill",
  "crisis_resource_review",
  "support_triage_review",
] as const;

function isV11Enabled() {
  return Boolean(env.V1_1_FEATURES_ENABLED);
}

const LaunchEvidenceLinksSchema = z
  .object({
    decisionsLocked: z.string().url().max(1000).optional(),
    backendContractsApproved: z.string().url().max(1000).optional(),
    frontendFlowsApproved: z.string().url().max(1000).optional(),
    legalDocsDrafted: z.string().url().max(1000).optional(),
    crisisResourcesConfigured: z.string().url().max(1000).optional(),
    analyticsSchemaApproved: z.string().url().max(1000).optional(),
  })
  .optional();

type LaunchReadinessInput = {
  decisionsLocked: boolean;
  backendContractsApproved: boolean;
  frontendFlowsApproved: boolean;
  legalDocsDrafted: boolean;
  crisisResourcesConfigured: boolean;
  analyticsSchemaApproved: boolean;
  promptSafetyOwner?: string | null;
  privacyComplianceOwner?: string | null;
  supportTriageOwner?: string | null;
};

function computeLaunchReady(input: LaunchReadinessInput) {
  return Boolean(
    input.decisionsLocked &&
    input.backendContractsApproved &&
    input.frontendFlowsApproved &&
    input.legalDocsDrafted &&
    input.crisisResourcesConfigured &&
    input.analyticsSchemaApproved &&
    input.promptSafetyOwner?.trim() &&
    input.privacyComplianceOwner?.trim() &&
    input.supportTriageOwner?.trim()
  );
}

function parseDateMs(value: string | null | undefined) {
  if (!value) return null;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? null : parsed;
}

function daysSinceIso(value: string | null | undefined) {
  const parsedMs = parseDateMs(value);
  if (parsedMs == null) return null;
  return Math.floor((Date.now() - parsedMs) / 86_400_000);
}

type CadenceThresholds = z.infer<typeof OpsCadenceAlertsQuerySchema>;

async function loadOpsCadenceAlerts(userId: string, thresholds: CadenceThresholds) {
  const latestByTypeRows = await pool.query<{
    check_type: (typeof OPS_CHECK_TYPES)[number];
    status: "passed" | "needs_followup";
    period_start: string;
    created_at: string;
    evidence_url: string | null;
  }>(
    `SELECT DISTINCT ON (check_type)
       check_type,
       status,
       period_start::text,
       created_at::text,
       evidence_url
     FROM operational_checks
     WHERE user_id = $1
     ORDER BY check_type, created_at DESC`,
    [userId]
  );

  const byType = new Map(latestByTypeRows.rows.map((row) => [row.check_type, row]));
  const staleOpsChecks = OPS_CHECK_TYPES.flatMap((checkType) => {
    const latest = byType.get(checkType);
    const ageDays = daysSinceIso(latest?.created_at);
    if (!latest || ageDays == null || ageDays > thresholds.checkWindowDays) {
      return [
        {
          checkType,
          status: latest?.status ?? "missing",
          periodStart: latest?.period_start ?? null,
          lastCreatedAt: latest?.created_at ?? null,
          lastEvidenceUrl: latest?.evidence_url ?? null,
          daysSinceLastEntry: ageDays,
        },
      ];
    }
    return [];
  });

  const unresolvedRows = await pool.query<{
    id: string;
    check_type: (typeof OPS_CHECK_TYPES)[number];
    period_start: string;
    created_at: string;
    notes: string | null;
    evidence_url: string | null;
  }>(
    `SELECT
       oc.id,
       oc.check_type,
       oc.period_start::text,
       oc.created_at::text,
       oc.notes,
       oc.evidence_url
     FROM operational_checks oc
     WHERE oc.user_id = $1
       AND oc.status = 'needs_followup'
       AND oc.created_at < NOW() - make_interval(days => $2)
       AND NOT EXISTS (
         SELECT 1
         FROM operational_checks resolved
         WHERE resolved.user_id = oc.user_id
           AND resolved.check_type = oc.check_type
           AND resolved.status = 'passed'
           AND resolved.created_at > oc.created_at
       )
     ORDER BY oc.created_at ASC
     LIMIT 20`,
    [userId, thresholds.followupThresholdDays]
  );

  const unresolvedItems = unresolvedRows.rows.map((row) => ({
    id: row.id,
    checkType: row.check_type,
    periodStart: row.period_start,
    createdAt: row.created_at,
    ageDays: daysSinceIso(row.created_at),
    notes: row.notes,
    evidenceUrl: row.evidence_url,
  }));

  const betaRow = await pool.query<{
    week_start: string;
    created_at: string;
  }>(
    `SELECT week_start::text, created_at::text
     FROM beta_ops_reviews
     WHERE user_id = $1
     ORDER BY week_start DESC, created_at DESC
     LIMIT 1`,
    [userId]
  );

  const lastBeta = betaRow.rows[0];
  const betaAgeDays = daysSinceIso(lastBeta?.created_at);
  const staleBetaOpsReview = {
    isStale: !lastBeta || betaAgeDays == null || betaAgeDays > thresholds.betaWindowDays,
    weekStart: lastBeta?.week_start ?? null,
    createdAt: lastBeta?.created_at ?? null,
    daysSinceLastReview: betaAgeDays,
  };

  const unresolvedFollowups = {
    thresholdDays: thresholds.followupThresholdDays,
    count: unresolvedItems.length,
    items: unresolvedItems,
  };

  const hasOpsAlerts = staleOpsChecks.length > 0 || unresolvedFollowups.count > 0;
  const hasBetaAlert = staleBetaOpsReview.isStale;
  return {
    thresholds,
    staleOpsChecks,
    unresolvedFollowups,
    staleBetaOpsReview,
    hasOpsAlerts,
    hasBetaAlert,
    hasAlerts: hasOpsAlerts || hasBetaAlert,
  };
}

const BetaOpsReviewSchema = z.object({
  weekStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  invitedUsers: z.number().int().min(0).max(10000),
  activeUsers: z.number().int().min(0).max(10000),
  surveyResponses: z.number().int().min(0).max(10000),
  interviewsCompleted: z.number().int().min(0).max(10000),
  topPriority: z.enum(["safety", "clarity", "retention", "polish"]),
  notes: z.string().max(3000).optional(),
});

const LaunchReadinessSchema = z.object({
  gateDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  decisionsLocked: z.boolean(),
  backendContractsApproved: z.boolean(),
  frontendFlowsApproved: z.boolean(),
  legalDocsDrafted: z.boolean(),
  crisisResourcesConfigured: z.boolean(),
  analyticsSchemaApproved: z.boolean(),
  promptSafetyOwner: z.string().max(120).optional(),
  privacyComplianceOwner: z.string().max(120).optional(),
  supportTriageOwner: z.string().max(120).optional(),
  evidenceLinks: LaunchEvidenceLinksSchema,
  notes: z.string().max(3000).optional(),
});

type UserRow = {
  id: string;
  email: string;
  lens_mode: LensMode;
  progression_state: ProgressionState;
  birth_date_encrypted: Buffer | null;
  symbolic_seed: number | null;
  memory_opt_in: boolean;
};

declare global {
  namespace Express {
    interface Request {
      requestId?: string;
    }
  }
}

function requestLogger(req: express.Request) {
  return logger.child({ requestId: req.requestId ?? "unknown" });
}

function getBearerToken(req: express.Request, res: express.Response): string | undefined {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    requestLogger(req).warn({ authOutcome: "missing_bearer", path: req.path }, "auth rejected");
    res.status(401).json({ error: "Missing bearer token", requestId: req.requestId ?? "unknown" });
    return undefined;
  }
  const sessionToken = authHeader.slice("Bearer ".length).trim();
  if (!sessionToken) {
    requestLogger(req).warn({ authOutcome: "invalid_bearer", path: req.path }, "auth rejected");
    res.status(401).json({ error: "Invalid bearer token", requestId: req.requestId ?? "unknown" });
    return undefined;
  }
  return sessionToken;
}

function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

async function createSession(userId: string) {
  const sessionToken = randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(sessionToken);
  await pool.query(
    `INSERT INTO auth_sessions (user_id, token_hash, expires_at)
     VALUES ($1, $2, NOW() + INTERVAL '30 days')`,
    [userId, tokenHash]
  );
  return sessionToken;
}

type AuthSessionRow = UserRow & { session_id: string; session_expires_at: string };

async function requireAuthenticatedUser(req: express.Request, res: express.Response): Promise<UserRow | undefined> {
  const sessionToken = getBearerToken(req, res);
  if (!sessionToken) return undefined;

  const tokenHash = hashSessionToken(sessionToken);
  const result = await pool.query<AuthSessionRow>(
    `SELECT u.*
       , s.id AS session_id
       , s.expires_at::text AS session_expires_at
     FROM auth_sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1
       AND s.expires_at > NOW()
     LIMIT 1`,
    [tokenHash]
  );
  const user = result.rows[0];
  if (!user) {
    requestLogger(req).warn({ authOutcome: "session_invalid_or_expired", path: req.path }, "auth rejected");
    res.status(401).json({ error: "Session expired or invalid", requestId: req.requestId ?? "unknown" });
    return undefined;
  }
  await pool.query("UPDATE auth_sessions SET last_used_at = NOW() WHERE id = $1", [user.session_id]);
  requestLogger(req).debug({ authOutcome: "authenticated", userId: user.id, path: req.path }, "auth accepted");
  return user;
}

async function trackEvent(userId: string, eventName: string, eventData: Record<string, unknown> = {}) {
  try {
    await pool.query(
      `INSERT INTO analytics_events (user_id, event_name, event_data)
       VALUES ($1, $2, $3::jsonb)`,
      [userId, eventName, JSON.stringify(eventData)]
    );
  } catch (error) {
    logger.warn({ error, eventName }, "analytics event insert skipped");
  }
}

const dailyCoachClosureActions = [
  "Step away from the app and take 60 seconds of slow breathing.",
  "Write one sentence naming the next grounded action you will complete offline.",
  "Complete that action before opening coaching again tomorrow.",
];

async function countDailyCoachSessions(userId: string): Promise<number> {
  const result = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count
     FROM analytics_events
     WHERE user_id = $1
       AND event_name = 'coach_message_processed'
       AND created_at::date = CURRENT_DATE`,
    [userId]
  );
  return Number(result.rows[0]?.count ?? "0");
}

function computeUserField(user: UserRow, emotionalIntensity?: number) {
  const current = toVectors(new Date());
  let natal = natalVectorsFromSeed(user.symbolic_seed ?? 1);
  if (user.birth_date_encrypted) {
    try {
      natal = natalVectorsFromBirthDate(new Date(decryptText(user.birth_date_encrypted.toString("utf8"))));
    } catch (error) {
      logger.warn(
        { userId: user.id, error },
        "birth date decrypt failed; falling back to symbolic seed vectors",
      );
    }
  }
  return computeFieldReading(current, natal, emotionalIntensity);
}

app.get("/health", async (req, res) => {
  try {
    const readiness = await pool.query<{
      database_connected: boolean;
      users_table_ready: boolean;
      auth_sessions_table_ready: boolean;
      password_schema_ready: boolean;
    }>(
      `SELECT
         TRUE AS database_connected,
         to_regclass('public.users') IS NOT NULL AS users_table_ready,
         to_regclass('public.auth_sessions') IS NOT NULL AS auth_sessions_table_ready,
         EXISTS (
           SELECT 1
           FROM information_schema.columns
           WHERE table_schema = 'public'
             AND table_name = 'users'
             AND column_name = 'password_verifier'
         ) AS password_schema_ready`
    );
    const state = readiness.rows[0];
    const ready = Boolean(state?.users_table_ready && state?.auth_sessions_table_ready && state?.password_schema_ready);

    return res.status(ready ? 200 : 503).json({
      ok: ready,
      database: "connected",
      schema: ready ? "ready" : "migrations_required",
    });
  } catch (error) {
    requestLogger(req).error({ error }, "health database check failed");
    return res.status(503).json({
      ok: false,
      database: "unavailable",
      schema: "unknown",
    });
  }
});

app.get("/api/v1/ops/moderation-status", async (req, res) => {
  try {
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;
    if (shouldRefreshModerationHealth()) {
      await checkModerationHealth();
    }
    return res.json(getModerationStatus());
  } catch (error) {
    requestLogger(req).error({ error }, "moderation status check failed");
    return res.status(500).json({ error: "Failed to read moderation status" });
  }
});

app.post("/api/v1/onboarding", async (req, res) => {
  try {
    const parsed = OnboardingSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    if (!parsed.data.disclaimerAccepted) {
      return res.status(400).json({ error: "Disclaimer must be accepted." });
    }

    const encryptedBirthDate = parsed.data.birthDate
      ? Buffer.from(encryptText(parsed.data.birthDate), "utf8")
      : null;
    const passwordVerifier = await createPasswordVerifier(parsed.data.password);

    const result = await pool.query<{ id: string }>(
      `INSERT INTO users (
        email, password_verifier, password_updated_at, lens_mode, progression_state,
        birth_date_encrypted, symbolic_seed, memory_opt_in, disclaimer_accepted_at
      ) VALUES ($1,$2,NOW(),$3,$4,$5,$6,$7,NOW())
      RETURNING id`,
      [
        parsed.data.email,
        passwordVerifier,
        parsed.data.lensMode,
        parsed.data.progressionState,
        encryptedBirthDate,
        parsed.data.symbolicSeed ?? null,
        parsed.data.memoryOptIn,
      ]
    );

    const userId = result.rows[0].id;
    const sessionToken = await createSession(userId);

    await trackEvent(userId, "onboarding_completed", {
      lensMode: parsed.data.lensMode,
      memoryOptIn: parsed.data.memoryOptIn,
      usedBirthDate: Boolean(parsed.data.birthDate),
    });

    return res.status(201).json({ userId, sessionToken });
  } catch (error) {
    const pgError = error as { code?: string };
    if (pgError.code === "23505") {
      return res.status(409).json({ error: "Email already exists. Use a different email." });
    }
    requestLogger(req).error({ error }, "onboarding failed");
    return res.status(500).json({ error: "Failed to onboard user" });
  }
});

app.post("/api/v1/auth/login", authRateLimiter, async (req, res) => {
  try {
    const parsed = LoginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }

    const result = await pool.query<{
      id: string;
      password_verifier: string | null;
      progression_state: ProgressionState;
    }>(
      `SELECT id, password_verifier, progression_state
       FROM users
       WHERE email = $1
       LIMIT 1`,
      [parsed.data.email]
    );
    const user = result.rows[0];
    const valid = await verifyPassword(parsed.data.password, user?.password_verifier ?? null);

    if (!user || !valid) {
      requestLogger(req).warn({ authOutcome: "login_failed" }, "login rejected");
      return res.status(401).json({ error: "Email or password is incorrect." });
    }

    const sessionToken = await createSession(user.id);
    await trackEvent(user.id, "session_login_succeeded");

    return res.json({
      userId: user.id,
      sessionToken,
      progressionState: user.progression_state,
    });
  } catch (error) {
    requestLogger(req).error({ error }, "login failed");
    return res.status(500).json({ error: "Failed to sign in" });
  }
});

app.post("/api/v1/auth/logout", async (req, res) => {
  try {
    const sessionToken = getBearerToken(req, res);
    if (!sessionToken) return;
    const tokenHash = hashSessionToken(sessionToken);
    const result = await pool.query<{ user_id: string }>(
      "DELETE FROM auth_sessions WHERE token_hash = $1 RETURNING user_id",
      [tokenHash]
    );
    if (result.rows[0]?.user_id) {
      await trackEvent(result.rows[0].user_id, "session_logged_out");
    }
    return res.status(204).send();
  } catch (error) {
    requestLogger(req).error({ error }, "logout failed");
    return res.status(500).json({ error: "Failed to logout" });
  }
});

app.post("/api/v1/auth/logout-all", async (req, res) => {
  try {
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;
    const result = await pool.query("DELETE FROM auth_sessions WHERE user_id = $1", [user.id]);
    await trackEvent(user.id, "session_logout_all", { revokedSessions: result.rowCount ?? 0 });
    return res.json({ revokedSessions: result.rowCount ?? 0 });
  } catch (error) {
    requestLogger(req).error({ error }, "logout all failed");
    return res.status(500).json({ error: "Failed to logout all sessions" });
  }
});

app.post("/api/v1/auth/refresh", async (req, res) => {
  try {
    const sessionToken = getBearerToken(req, res);
    if (!sessionToken) return;
    const tokenHash = hashSessionToken(sessionToken);

    const nextSessionToken = randomBytes(32).toString("hex");
    const nextTokenHash = hashSessionToken(nextSessionToken);

    const result = await pool.query<{ user_id: string; expires_at: string }>(
      `UPDATE auth_sessions
       SET token_hash = $2,
           expires_at = NOW() + INTERVAL '30 days',
           last_used_at = NOW()
       WHERE token_hash = $1
         AND expires_at > NOW()
       RETURNING user_id, expires_at::text`,
      [tokenHash, nextTokenHash]
    );
    const refreshed = result.rows[0];
    if (!refreshed) {
      return res.status(401).json({ error: "Session expired or invalid", requestId: req.requestId ?? "unknown" });
    }

    await trackEvent(refreshed.user_id, "session_refreshed");

    return res.json({
      userId: refreshed.user_id,
      sessionToken: nextSessionToken,
      expiresAt: refreshed.expires_at,
    });
  } catch (error) {
    requestLogger(req).error({ error }, "session refresh failed");
    return res.status(500).json({ error: "Failed to refresh session" });
  }
});

app.get("/api/v1/auth/session", async (req, res) => {
  try {
    const sessionToken = getBearerToken(req, res);
    if (!sessionToken) return;
    const tokenHash = hashSessionToken(sessionToken);
    const result = await pool.query<{ user_id: string; expires_at: string }>(
      `SELECT user_id, expires_at::text
       FROM auth_sessions
       WHERE token_hash = $1
         AND expires_at > NOW()
       LIMIT 1`,
      [tokenHash]
    );
    const session = result.rows[0];
    if (!session) return res.status(401).json({ error: "Session expired or invalid", requestId: req.requestId ?? "unknown" });
    return res.json({ userId: session.user_id, expiresAt: session.expires_at });
  } catch (error) {
    requestLogger(req).error({ error }, "session read failed");
    return res.status(500).json({ error: "Failed to read session" });
  }
});

app.get("/api/v1/field/today", async (req, res) => {
  try {
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;

    const reading = computeUserField(user);

    return res.json({
      userId: user.id,
      lensMode: user.lens_mode,
      activeNode: reading.activeNode,
      activeTormentor: reading.activeTormentor,
      resonanceDelta: reading.resonanceDelta,
      coherenceState: reading.coherenceState,
      groundedPattern: groundedPatternForTormentor(reading.activeTormentor),
    });
  } catch (error) {
    logger.error({ error }, "field today failed");
    return res.status(500).json({ error: "Failed to compute daily field" });
  }
});

app.post("/api/v1/checkins", async (req, res) => {
  try {
    const parsed = CheckInSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;

    const reading = computeUserField(user, parsed.data.emotionalIntensity);
    const summary = groundedPatternForTormentor(reading.activeTormentor) ?? "Pattern: Emotional fluctuation";

    const result = await pool.query<{ id: string }>(
      `INSERT INTO energy_logs (
        user_id, mood_label, energy_level, emotional_intensity, active_node, active_tormentor, daily_reading_summary
      ) VALUES ($1,$2,$3,$4,$5,$6,$7)
      RETURNING id`,
      [
        user.id,
        parsed.data.moodLabel,
        parsed.data.energyLevel,
        parsed.data.emotionalIntensity,
        reading.activeNode,
        reading.activeTormentor ?? null,
        summary,
      ]
    );

    await trackEvent(user.id, "daily_checkin_completed", {
      activeNode: reading.activeNode,
      activeTormentor: reading.activeTormentor ?? null,
      emotionalIntensity: parsed.data.emotionalIntensity,
    });

    return res.status(201).json({
      checkinId: result.rows[0].id,
      reading,
      openingPrompt: "What feels heavy right now, and what feels alive in you despite it?",
    });
  } catch (error) {
    logger.error({ error }, "checkin failed");
    return res.status(500).json({ error: "Failed to save check-in" });
  }
});

app.post("/api/v1/coach/message", coachRateLimiter, async (req, res) => {
  try {
    const parsed = CoachMessageSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;

    const sessionsToday = await countDailyCoachSessions(user.id);
    if (sessionsToday >= env.COACH_DAILY_SESSION_LIMIT) {
      requestLogger(req).info(
        {
          userId: user.id,
          sessionsToday,
          dailyLimit: env.COACH_DAILY_SESSION_LIMIT,
        },
        "coach paused due to daily session cap"
      );
      await trackEvent(user.id, "coach_message_blocked", {
        reason: "daily_session_cap_reached",
        sessionsToday,
        dailyLimit: env.COACH_DAILY_SESSION_LIMIT,
      });
      return res.status(200).json({
        paused: true,
        reason: "daily_session_cap_reached",
        response: `You've reached today's deep coaching limit (${env.COACH_DAILY_SESSION_LIMIT}). Close the app and complete one grounded action in the physical world before returning tomorrow.`,
        actions: dailyCoachClosureActions,
      });
    }

    if (shouldRefreshModerationHealth()) {
      await checkModerationHealth();
    }
    const moderationStatus = getModerationStatus();
    const coachMode = !moderationStatus.providerConfigured || moderationStatus.lastHealthCheck.result !== "healthy"
      ? "fallback"
      : "provider";
    if (coachMode === "fallback") {
      requestLogger(req).warn(
        {
          moderationPolicy: moderationStatus.policy,
          moderationConfigured: moderationStatus.providerConfigured,
          moderationHealth: moderationStatus.lastHealthCheck.result,
          userId: user.id,
        },
        "coach running with moderation fallback"
      );
    }

    const tier = await classifySafety(parsed.data.message);
    requestLogger(req).info({ safetyTier: tier, moderationConfigured: Boolean(env.MODERATION_BASE_URL) }, "safety classified");
    if (tier === "tier2") {
      requestLogger(req).warn({ safetyTier: tier, userId: user.id }, "coach paused due to tier2 safety");
      await trackEvent(user.id, "coach_message_processed", { tier, actionCount: 0 });
      const crisisRegionHeader = req.headers["x-crisis-region"];
      const crisisRegion = typeof crisisRegionHeader === "string" ? crisisRegionHeader : undefined;
      const acceptLanguage = typeof req.headers["accept-language"] === "string" ? req.headers["accept-language"] : undefined;
      const crisisResponse = tier2CrisisMessage({ regionCode: crisisRegion, acceptLanguage });
      return res.status(200).json({
        tier,
        coachMode,
        response: crisisResponse,
        reply: crisisResponse,
        degradedDepth: false,
        ui_action: "HALT_COACH_SHOW_CRISIS_CARD",
        severity: "tier_2_crisis",
        resources: {
          us_primary: "Call or text 988 (Suicide & Crisis Lifeline) or text HOME to 741741.",
          international: "https://findahelpline.com",
        },
        paused: true,
      });
    }

    const field = computeUserField(user);
    const output = await generateCoachFromLlmWithTools(
      {
        lensMode: tier === "tier1" ? "grounded" : user.lens_mode,
        activeNode: field.activeNode,
        activeTormentor: field.activeTormentor,
        message: parsed.data.message,
        history: parsed.data.history ?? [],
      },
      async (toolName, args) => executeAgentTool(toolName, args, { userId: user.id, db: pool })
    );

    const latestLog = await pool.query<{ id: string }>(
      "SELECT id FROM energy_logs WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1",
      [user.id]
    );
    const latestLogId = latestLog.rows[0]?.id ?? null;

    const actionRows: Array<{ id: string; action_text: string; status: string }> = [];
    for (const actionText of output.actions.slice(0, 3)) {
      const inserted = await pool.query<{ id: string; action_text: string; status: string }>(
        `INSERT INTO sovereign_actions (user_id, energy_log_id, action_text, due_date, status)
         VALUES ($1,$2,$3,CURRENT_DATE,'pending')
         RETURNING id, action_text, status`,
        [user.id, latestLogId, actionText]
      );
      actionRows.push(inserted.rows[0]);
    }

    if (latestLogId) {
      await pool.query(
        `INSERT INTO belief_maps (user_id, energy_log_id, limiting_belief, counter_evidence, reframed_truth, identity_statement)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [
          user.id,
          latestLogId,
          parsed.data.message.slice(0, 500),
          "",
          output.reframe.slice(0, 500),
          "I choose aligned action over reactive loops.",
        ]
      );
    }

    if (user.memory_opt_in) {
      await pool.query(
        `INSERT INTO memory_themes (user_id, theme_category, summary, active, updated_at)
         VALUES ($1,'belief',$2,TRUE,NOW())`,
        [user.id, output.reframe]
      );
    }

    await trackEvent(user.id, "coach_message_processed", { tier, actionCount: actionRows.length });

    return res.json({
      tier,
      coachMode,
      response: output.response,
      reply: output.reply ?? output.response,
      degradedDepth: output.degradedDepth === true,
      ui_action: output.uiAction,
      ritual_type: output.ritualType,
      focus_intention: output.focusIntention,
      belief_reframe: output.beliefReframe,
      severity: output.crisis?.severity,
      resources: output.crisis?.resources,
      actions: actionRows.map((r) => ({ id: r.id, actionText: r.action_text, status: r.status })),
    });
  } catch (error) {
    if (error instanceof LlmProviderError) {
      requestLogger(req).error(
        { error, statusCode: error.statusCode, responseBody: error.responseBody },
        "coach llm provider call failed"
      );
      return res.status(502).json({ error: "Coach temporarily unavailable" });
    }

    requestLogger(req).error({ error }, "coach message failed");
    return res.status(500).json({ error: "Failed to process coach message" });
  }
});

app.post("/api/v1/manifestations", async (req, res) => {
  try {
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;
    const parsed = ManifestationSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

    const generated = await generateManifestationPlan({
      lensMode: user.lens_mode,
      desire: parsed.data.desire,
      underlyingFear: parsed.data.underlyingFear,
    });

    const saved = await pool.query<{ id: string }>(
      `INSERT INTO manifestation_tracks (
        user_id, desire, underlying_fear, manifestation_script, affirmation, identity_shift
      ) VALUES ($1,$2,$3,$4,$5,$6)
      RETURNING id`,
      [
        user.id,
        parsed.data.desire,
        parsed.data.underlyingFear ?? null,
        generated.manifestationScript,
        generated.affirmation,
        generated.identityShift,
      ]
    );

    const actionRows: Array<{ id: string; action_text: string; status: string }> = [];
    for (const actionText of generated.actions) {
      const inserted = await pool.query<{ id: string; action_text: string; status: string }>(
        `INSERT INTO sovereign_actions (user_id, action_text, due_date, status)
         VALUES ($1,$2,CURRENT_DATE,'pending')
         RETURNING id, action_text, status`,
        [user.id, actionText]
      );
      actionRows.push(inserted.rows[0]);
    }

    await trackEvent(user.id, "manifestation_session_created", {
      manifestationId: saved.rows[0].id,
      actionCount: actionRows.length,
    });

    return res.status(201).json({
      manifestationId: saved.rows[0].id,
      desire: parsed.data.desire,
      underlyingFear: parsed.data.underlyingFear ?? null,
      manifestationScript: generated.manifestationScript,
      affirmation: generated.affirmation,
      identityShift: generated.identityShift,
      actions: actionRows.map((r) => ({ id: r.id, actionText: r.action_text, status: r.status })),
    });
  } catch (error) {
    requestLogger(req).error({ error }, "manifestation session failed");
    return res.status(500).json({ error: "Failed to create manifestation session" });
  }
});

app.get("/api/v1/manifestations", async (req, res) => {
  try {
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;

    const rows = await pool.query<{
      id: string;
      desire: string;
      underlying_fear: string | null;
      manifestation_script: string;
      affirmation: string;
      identity_shift: string;
      created_at: string;
    }>(
      `SELECT id, desire, underlying_fear, manifestation_script, affirmation, identity_shift, created_at
       FROM manifestation_tracks
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 15`,
      [user.id]
    );

    return res.json({
      sessions: rows.rows.map((row) => ({
        id: row.id,
        desire: row.desire,
        underlyingFear: row.underlying_fear,
        manifestationScript: row.manifestation_script,
        affirmation: row.affirmation,
        identityShift: row.identity_shift,
        createdAt: row.created_at,
      })),
    });
  } catch (error) {
    requestLogger(req).error({ error }, "manifestation list failed");
    return res.status(500).json({ error: "Failed to list manifestation sessions" });
  }
});

app.post("/api/v1/milestones", async (req, res) => {
  try {
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;
    const parsed = MilestoneSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

    const saved = await pool.query<{ id: string; created_at: string }>(
      `INSERT INTO milestones (user_id, title, insight)
       VALUES ($1, $2, $3)
       RETURNING id, created_at::text`,
      [user.id, parsed.data.title, parsed.data.insight ?? null]
    );

    await trackEvent(user.id, "milestone_logged", { milestoneId: saved.rows[0]?.id ?? null });

    return res.status(201).json({
      id: saved.rows[0]?.id,
      title: parsed.data.title,
      insight: parsed.data.insight ?? null,
      createdAt: saved.rows[0]?.created_at,
    });
  } catch (error) {
    requestLogger(req).error({ error }, "milestone create failed");
    return res.status(500).json({ error: "Failed to save milestone" });
  }
});

app.get("/api/v1/milestones", async (req, res) => {
  try {
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;

    const rows = await pool.query<{ id: string; title: string; insight: string | null; created_at: string }>(
      `SELECT id, title, insight, created_at
       FROM milestones
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 25`,
      [user.id]
    );

    return res.json({
      milestones: rows.rows.map((row) => ({
        id: row.id,
        title: row.title,
        insight: row.insight,
        createdAt: row.created_at,
      })),
    });
  } catch (error) {
    requestLogger(req).error({ error }, "milestone list failed");
    return res.status(500).json({ error: "Failed to load milestones" });
  }
});

function supportSlaTargetHours(
  category: "bug" | "safety" | "privacy" | "content" | "other",
  priority: "normal" | "urgent"
) {
  if (category === "safety") return priority === "urgent" ? 2 : 4;
  if (category === "privacy") return priority === "urgent" ? 12 : 24;
  if (priority === "urgent") return 24;
  return 72;
}

app.post("/api/v1/support/tickets", async (req, res) => {
  try {
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;
    const parsed = SupportTicketSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

    const slaTargetHours = supportSlaTargetHours(parsed.data.category, parsed.data.priority);
    const saved = await pool.query<{ id: string; created_at: string }>(
      `INSERT INTO support_tickets (user_id, category, priority, subject, details, sla_target_hours)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, created_at::text`,
      [
        user.id,
        parsed.data.category,
        parsed.data.priority,
        parsed.data.subject,
        parsed.data.details,
        slaTargetHours,
      ]
    );

    await trackEvent(user.id, "support_ticket_created", {
      category: parsed.data.category,
      priority: parsed.data.priority,
      ticketId: saved.rows[0]?.id ?? null,
      slaTargetHours,
    });

    return res.status(201).json({
      id: saved.rows[0]?.id,
      category: parsed.data.category,
      priority: parsed.data.priority,
      subject: parsed.data.subject,
      details: parsed.data.details,
      triageStatus: "new",
      slaTargetHours,
      createdAt: saved.rows[0]?.created_at,
    });
  } catch (error) {
    requestLogger(req).error({ error }, "support ticket create failed");
    return res.status(500).json({ error: "Failed to create support ticket" });
  }
});

app.get("/api/v1/support/tickets", async (req, res) => {
  try {
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;

    const rows = await pool.query<{
      id: string;
      category: "bug" | "safety" | "privacy" | "content" | "other";
      priority: "normal" | "urgent";
      subject: string;
      details: string;
      triage_status: "new" | "triaged" | "resolved" | "closed";
      sla_target_hours: number;
      created_at: string;
    }>(
      `SELECT id, category, priority, subject, details, triage_status, sla_target_hours, created_at
       FROM support_tickets
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 20`,
      [user.id]
    );

    return res.json({
      tickets: rows.rows.map((row) => ({
        id: row.id,
        category: row.category,
        priority: row.priority,
        subject: row.subject,
        details: row.details,
        triageStatus: row.triage_status,
        slaTargetHours: Number(row.sla_target_hours),
        createdAt: row.created_at,
      })),
    });
  } catch (error) {
    requestLogger(req).error({ error }, "support ticket list failed");
    return res.status(500).json({ error: "Failed to load support tickets" });
  }
});

app.post("/api/v1/ops/checks", async (req, res) => {
  try {
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;
    const parsed = OpsCheckSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

    const periodStart = parsed.data.periodStart ?? toIsoDay(new Date());
    const saved = await pool.query<{ id: string; created_at: string }>(
      `INSERT INTO operational_checks (user_id, check_type, status, notes, evidence_url, period_start)
       VALUES ($1, $2, $3, $4, $5, $6::date)
       RETURNING id, created_at::text`,
      [user.id, parsed.data.checkType, parsed.data.status, parsed.data.notes ?? null, parsed.data.evidenceUrl ?? null, periodStart]
    );

    await trackEvent(user.id, "ops_check_logged", {
      checkType: parsed.data.checkType,
      status: parsed.data.status,
      periodStart,
      checkId: saved.rows[0]?.id ?? null,
    });

    return res.status(201).json({
      id: saved.rows[0]?.id,
      checkType: parsed.data.checkType,
      status: parsed.data.status,
      notes: parsed.data.notes ?? null,
      evidenceUrl: parsed.data.evidenceUrl ?? null,
      periodStart,
      createdAt: saved.rows[0]?.created_at,
    });
  } catch (error) {
    requestLogger(req).error({ error }, "ops check create failed");
    return res.status(500).json({ error: "Failed to save operational check" });
  }
});

app.get("/api/v1/ops/checks", async (req, res) => {
  try {
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;
    const parsed = OpsListQuerySchema.safeParse(req.query);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

    const rows = await pool.query<{
      id: string;
      check_type: string;
      status: "passed" | "needs_followup";
      notes: string | null;
      evidence_url: string | null;
      period_start: string;
      created_at: string;
    }>(
      `SELECT id, check_type, status, notes, evidence_url, period_start::text, created_at::text
       FROM operational_checks
       WHERE user_id = $1
         AND created_at >= NOW() - make_interval(days => $2)
       ORDER BY created_at DESC
       LIMIT 40`,
      [user.id, parsed.data.windowDays]
    );

    return res.json({
      windowDays: parsed.data.windowDays,
      checks: rows.rows.map((row) => ({
        id: row.id,
        checkType: row.check_type,
        status: row.status,
        notes: row.notes,
        evidenceUrl: row.evidence_url,
        periodStart: row.period_start,
        createdAt: row.created_at,
      })),
    });
  } catch (error) {
    requestLogger(req).error({ error }, "ops check list failed");
    return res.status(500).json({ error: "Failed to load operational checks" });
  }
});

app.get("/api/v1/ops/cadence-alerts", async (req, res) => {
  try {
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;
    const parsed = OpsCadenceAlertsQuerySchema.safeParse(req.query);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

    const alerts = await loadOpsCadenceAlerts(user.id, parsed.data);
    return res.json(alerts);
  } catch (error) {
    requestLogger(req).error({ error }, "ops cadence alerts failed");
    return res.status(500).json({ error: "Failed to load ops cadence alerts" });
  }
});

app.post("/api/v1/beta-ops/reviews", async (req, res) => {
  try {
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;
    const parsed = BetaOpsReviewSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

    const saved = await pool.query<{ id: string; created_at: string }>(
      `INSERT INTO beta_ops_reviews (
        user_id, week_start, invited_users, active_users, survey_responses, interviews_completed, top_priority, notes
      ) VALUES ($1, $2::date, $3, $4, $5, $6, $7, $8)
      RETURNING id, created_at::text`,
      [
        user.id,
        parsed.data.weekStart,
        parsed.data.invitedUsers,
        parsed.data.activeUsers,
        parsed.data.surveyResponses,
        parsed.data.interviewsCompleted,
        parsed.data.topPriority,
        parsed.data.notes ?? null,
      ]
    );

    await trackEvent(user.id, "beta_ops_review_logged", {
      weekStart: parsed.data.weekStart,
      invitedUsers: parsed.data.invitedUsers,
      surveyResponses: parsed.data.surveyResponses,
      interviewsCompleted: parsed.data.interviewsCompleted,
      topPriority: parsed.data.topPriority,
      reviewId: saved.rows[0]?.id ?? null,
    });

    return res.status(201).json({
      id: saved.rows[0]?.id,
      weekStart: parsed.data.weekStart,
      invitedUsers: parsed.data.invitedUsers,
      activeUsers: parsed.data.activeUsers,
      surveyResponses: parsed.data.surveyResponses,
      interviewsCompleted: parsed.data.interviewsCompleted,
      topPriority: parsed.data.topPriority,
      notes: parsed.data.notes ?? null,
      createdAt: saved.rows[0]?.created_at,
    });
  } catch (error) {
    requestLogger(req).error({ error }, "beta ops review create failed");
    return res.status(500).json({ error: "Failed to create beta ops review" });
  }
});

app.get("/api/v1/beta-ops/reviews", async (req, res) => {
  try {
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;
    const parsed = OpsListQuerySchema.safeParse(req.query);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

    const rows = await pool.query<{
      id: string;
      week_start: string;
      invited_users: string;
      active_users: string;
      survey_responses: string;
      interviews_completed: string;
      top_priority: "safety" | "clarity" | "retention" | "polish";
      notes: string | null;
      created_at: string;
    }>(
      `SELECT
         id,
         week_start::text,
         invited_users::text,
         active_users::text,
         survey_responses::text,
         interviews_completed::text,
         top_priority,
         notes,
         created_at::text
       FROM beta_ops_reviews
       WHERE user_id = $1
         AND created_at >= NOW() - make_interval(days => $2)
       ORDER BY week_start DESC, created_at DESC
       LIMIT 52`,
      [user.id, parsed.data.windowDays]
    );

    return res.json({
      windowDays: parsed.data.windowDays,
      reviews: rows.rows.map((row) => ({
        id: row.id,
        weekStart: row.week_start,
        invitedUsers: Number(row.invited_users),
        activeUsers: Number(row.active_users),
        surveyResponses: Number(row.survey_responses),
        interviewsCompleted: Number(row.interviews_completed),
        topPriority: row.top_priority,
        notes: row.notes,
        createdAt: row.created_at,
      })),
    });
  } catch (error) {
    requestLogger(req).error({ error }, "beta ops review list failed");
    return res.status(500).json({ error: "Failed to load beta ops reviews" });
  }
});

app.post("/api/v1/launch-readiness/gates", async (req, res) => {
  try {
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;
    const parsed = LaunchReadinessSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

    const gateDate = parsed.data.gateDate ?? toIsoDay(new Date());
    const saved = await pool.query<{ id: string; created_at: string }>(
      `INSERT INTO launch_readiness_gates (
         user_id,
         gate_date,
         decisions_locked,
         backend_contracts_approved,
         frontend_flows_approved,
         legal_docs_drafted,
         crisis_resources_configured,
         analytics_schema_approved,
         prompt_safety_owner,
         privacy_compliance_owner,
         support_triage_owner,
         evidence_links,
         notes
       ) VALUES ($1,$2::date,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13)
       RETURNING id, created_at::text`,
      [
        user.id,
        gateDate,
        parsed.data.decisionsLocked,
        parsed.data.backendContractsApproved,
        parsed.data.frontendFlowsApproved,
        parsed.data.legalDocsDrafted,
        parsed.data.crisisResourcesConfigured,
        parsed.data.analyticsSchemaApproved,
        parsed.data.promptSafetyOwner ?? null,
        parsed.data.privacyComplianceOwner ?? null,
        parsed.data.supportTriageOwner ?? null,
        JSON.stringify(parsed.data.evidenceLinks ?? {}),
        parsed.data.notes ?? null,
      ]
    );

    const readyToLaunch = computeLaunchReady({
      decisionsLocked: parsed.data.decisionsLocked,
      backendContractsApproved: parsed.data.backendContractsApproved,
      frontendFlowsApproved: parsed.data.frontendFlowsApproved,
      legalDocsDrafted: parsed.data.legalDocsDrafted,
      crisisResourcesConfigured: parsed.data.crisisResourcesConfigured,
      analyticsSchemaApproved: parsed.data.analyticsSchemaApproved,
      promptSafetyOwner: parsed.data.promptSafetyOwner ?? null,
      privacyComplianceOwner: parsed.data.privacyComplianceOwner ?? null,
      supportTriageOwner: parsed.data.supportTriageOwner ?? null,
    });

    await trackEvent(user.id, "launch_readiness_logged", {
      gateDate,
      readyToLaunch,
      gateId: saved.rows[0]?.id ?? null,
    });

    return res.status(201).json({
      id: saved.rows[0]?.id,
      gateDate,
      decisionsLocked: parsed.data.decisionsLocked,
      backendContractsApproved: parsed.data.backendContractsApproved,
      frontendFlowsApproved: parsed.data.frontendFlowsApproved,
      legalDocsDrafted: parsed.data.legalDocsDrafted,
      crisisResourcesConfigured: parsed.data.crisisResourcesConfigured,
      analyticsSchemaApproved: parsed.data.analyticsSchemaApproved,
      promptSafetyOwner: parsed.data.promptSafetyOwner ?? null,
      privacyComplianceOwner: parsed.data.privacyComplianceOwner ?? null,
      supportTriageOwner: parsed.data.supportTriageOwner ?? null,
      evidenceLinks: parsed.data.evidenceLinks ?? {},
      notes: parsed.data.notes ?? null,
      readyToLaunch,
      createdAt: saved.rows[0]?.created_at,
    });
  } catch (error) {
    requestLogger(req).error({ error }, "launch readiness gate create failed");
    return res.status(500).json({ error: "Failed to save launch readiness gate" });
  }
});

app.get("/api/v1/launch-readiness/gates", async (req, res) => {
  try {
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;
    const parsed = OpsListQuerySchema.safeParse(req.query);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

    const rows = await pool.query<{
      id: string;
      gate_date: string;
      decisions_locked: boolean;
      backend_contracts_approved: boolean;
      frontend_flows_approved: boolean;
      legal_docs_drafted: boolean;
      crisis_resources_configured: boolean;
      analytics_schema_approved: boolean;
      prompt_safety_owner: string | null;
      privacy_compliance_owner: string | null;
      support_triage_owner: string | null;
      evidence_links: Record<string, string> | null;
      notes: string | null;
      created_at: string;
    }>(
      `SELECT
         id,
         gate_date::text,
         decisions_locked,
         backend_contracts_approved,
         frontend_flows_approved,
         legal_docs_drafted,
         crisis_resources_configured,
         analytics_schema_approved,
         prompt_safety_owner,
         privacy_compliance_owner,
         support_triage_owner,
         evidence_links,
         notes,
         created_at::text
       FROM launch_readiness_gates
       WHERE user_id = $1
         AND created_at >= NOW() - make_interval(days => $2)
       ORDER BY gate_date DESC, created_at DESC
       LIMIT 26`,
      [user.id, parsed.data.windowDays]
    );

    const mapped = rows.rows.map((row) => {
      const readyToLaunch = computeLaunchReady({
        decisionsLocked: row.decisions_locked,
        backendContractsApproved: row.backend_contracts_approved,
        frontendFlowsApproved: row.frontend_flows_approved,
        legalDocsDrafted: row.legal_docs_drafted,
        crisisResourcesConfigured: row.crisis_resources_configured,
        analyticsSchemaApproved: row.analytics_schema_approved,
        promptSafetyOwner: row.prompt_safety_owner,
        privacyComplianceOwner: row.privacy_compliance_owner,
        supportTriageOwner: row.support_triage_owner,
      });
      return {
        id: row.id,
        gateDate: row.gate_date,
        decisionsLocked: row.decisions_locked,
        backendContractsApproved: row.backend_contracts_approved,
        frontendFlowsApproved: row.frontend_flows_approved,
        legalDocsDrafted: row.legal_docs_drafted,
        crisisResourcesConfigured: row.crisis_resources_configured,
        analyticsSchemaApproved: row.analytics_schema_approved,
        promptSafetyOwner: row.prompt_safety_owner,
        privacyComplianceOwner: row.privacy_compliance_owner,
        supportTriageOwner: row.support_triage_owner,
        evidenceLinks: row.evidence_links ?? {},
        notes: row.notes,
        readyToLaunch,
        createdAt: row.created_at,
      };
    });

    return res.json({
      windowDays: parsed.data.windowDays,
      latestReadyToLaunch: mapped[0]?.readyToLaunch ?? false,
      gates: mapped,
    });
  } catch (error) {
    requestLogger(req).error({ error }, "launch readiness gate list failed");
    return res.status(500).json({ error: "Failed to load launch readiness gates" });
  }
});

app.get("/api/v1/launch-readiness/summary", async (req, res) => {
  try {
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;
    const parsed = OpsListQuerySchema.safeParse(req.query);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

    const latestGateRow = await pool.query<{
      gate_date: string;
      decisions_locked: boolean;
      backend_contracts_approved: boolean;
      frontend_flows_approved: boolean;
      legal_docs_drafted: boolean;
      crisis_resources_configured: boolean;
      analytics_schema_approved: boolean;
      prompt_safety_owner: string | null;
      privacy_compliance_owner: string | null;
      support_triage_owner: string | null;
      created_at: string;
    }>(
      `SELECT
         gate_date::text,
         decisions_locked,
         backend_contracts_approved,
         frontend_flows_approved,
         legal_docs_drafted,
         crisis_resources_configured,
         analytics_schema_approved,
         prompt_safety_owner,
         privacy_compliance_owner,
         support_triage_owner,
         created_at::text
       FROM launch_readiness_gates
       WHERE user_id = $1
       ORDER BY gate_date DESC, created_at DESC
       LIMIT 1`,
      [user.id]
    );

    const latestOpsRows = await pool.query<{
      check_type: "safety_qa_audit" | "privacy_deletion_drill" | "crisis_resource_review" | "support_triage_review";
      status: "passed" | "needs_followup";
      period_start: string;
      evidence_url: string | null;
      created_at: string;
    }>(
      `SELECT DISTINCT ON (check_type)
         check_type,
         status,
         period_start::text,
         evidence_url,
         created_at::text
       FROM operational_checks
       WHERE user_id = $1
         AND created_at >= NOW() - make_interval(days => $2)
       ORDER BY check_type, created_at DESC`,
      [user.id, parsed.data.windowDays]
    );

    const latestBetaRow = await pool.query<{
      week_start: string;
      invited_users: string;
      active_users: string;
      survey_responses: string;
      interviews_completed: string;
      top_priority: "safety" | "clarity" | "retention" | "polish";
      created_at: string;
    }>(
      `SELECT
         week_start::text,
         invited_users::text,
         active_users::text,
         survey_responses::text,
         interviews_completed::text,
         top_priority,
         created_at::text
       FROM beta_ops_reviews
       WHERE user_id = $1
         AND created_at >= NOW() - make_interval(days => $2)
       ORDER BY week_start DESC, created_at DESC
       LIMIT 1`,
      [user.id, parsed.data.windowDays]
    );

    const gate = latestGateRow.rows[0]
      ? {
          gateDate: latestGateRow.rows[0].gate_date,
          createdAt: latestGateRow.rows[0].created_at,
          readyToLaunch: computeLaunchReady({
            decisionsLocked: latestGateRow.rows[0].decisions_locked,
            backendContractsApproved: latestGateRow.rows[0].backend_contracts_approved,
            frontendFlowsApproved: latestGateRow.rows[0].frontend_flows_approved,
            legalDocsDrafted: latestGateRow.rows[0].legal_docs_drafted,
            crisisResourcesConfigured: latestGateRow.rows[0].crisis_resources_configured,
            analyticsSchemaApproved: latestGateRow.rows[0].analytics_schema_approved,
            promptSafetyOwner: latestGateRow.rows[0].prompt_safety_owner,
            privacyComplianceOwner: latestGateRow.rows[0].privacy_compliance_owner,
            supportTriageOwner: latestGateRow.rows[0].support_triage_owner,
          }),
        }
      : null;

    const opsChecks = latestOpsRows.rows.map((row) => ({
      checkType: row.check_type,
      status: row.status,
      periodStart: row.period_start,
      evidenceUrl: row.evidence_url,
      createdAt: row.created_at,
    }));

    const opsNeedsFollowupCount = opsChecks.filter((row) => row.status === "needs_followup").length;
    const cadenceAlerts = await loadOpsCadenceAlerts(user.id, {
      checkWindowDays: 14,
      followupThresholdDays: 14,
      betaWindowDays: 14,
    });

    const beta = latestBetaRow.rows[0]
      ? {
          weekStart: latestBetaRow.rows[0].week_start,
          invitedUsers: Number(latestBetaRow.rows[0].invited_users),
          activeUsers: Number(latestBetaRow.rows[0].active_users),
          surveyResponses: Number(latestBetaRow.rows[0].survey_responses),
          interviewsCompleted: Number(latestBetaRow.rows[0].interviews_completed),
          topPriority: latestBetaRow.rows[0].top_priority,
          createdAt: latestBetaRow.rows[0].created_at,
        }
      : null;

    const betaCadenceHealthy = Boolean(
      beta &&
      beta.invitedUsers >= 100 &&
      beta.invitedUsers <= 250 &&
      beta.surveyResponses > 0 &&
      beta.interviewsCompleted > 0
    ) && !cadenceAlerts.staleBetaOpsReview.isStale;

    const opsReady = opsNeedsFollowupCount === 0 && !cadenceAlerts.hasOpsAlerts;
    const gateReady = gate?.readyToLaunch ?? false;

    return res.json({
      windowDays: parsed.data.windowDays,
      launchSignal: {
        readyToLaunch: Boolean(gateReady && opsReady && betaCadenceHealthy),
        gateReady,
        opsReady,
        betaCadenceHealthy,
      },
      latestGate: gate,
      latestOpsChecks: opsChecks,
      latestBetaOps: beta,
      opsNeedsFollowupCount,
      cadenceAlerts,
    });
  } catch (error) {
    requestLogger(req).error({ error }, "launch readiness summary failed");
    return res.status(500).json({ error: "Failed to load launch readiness summary" });
  }
});

app.post("/api/v1/rituals/complete", async (req, res) => {
  try {
    const parsed = RitualCompleteSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;

    let ritualId: string | undefined;

    if (parsed.data.ritualSessionId) {
       const updated = await pool.query<{ id: string }>(
         `UPDATE ritual_sessions
          SET completed = TRUE,
              post_ritual_reflection = $1
          WHERE id = $2 AND user_id = $3
          RETURNING id`,
         [parsed.data.reflection ?? null, parsed.data.ritualSessionId, user.id]
       );
       ritualId = updated.rows[0]?.id;
       if (!ritualId) return res.status(404).json({ error: "Ritual session not found" });
    } else {
       const created = await pool.query<{ id: string }>(
         `INSERT INTO ritual_sessions (user_id, completed, post_ritual_reflection)
          VALUES ($1, TRUE, $2)
          RETURNING id`,
         [user.id, parsed.data.reflection ?? null]
       );
       ritualId = created.rows[0]?.id;
    }

    await trackEvent(user.id, "ritual_completed", { ritualId: ritualId ?? null });

    return res.status(201).json({ ritualId, completed: true });
  } catch (error) {
    logger.error({ error }, "ritual completion failed");
    return res.status(500).json({ error: "Failed to record ritual completion" });
  }
});

app.get("/api/v1/rituals/library", async (req, res) => {
  try {
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;
    return res.json({ rituals: ritualLibrary });
  } catch (error) {
    requestLogger(req).error({ error }, "ritual library fetch failed");
    return res.status(500).json({ error: "Failed to load ritual library" });
  }
});

app.post("/api/v1/rituals/library/:key/start", async (req, res) => {
  try {
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;

    const parsed = RitualStartSchema.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

    const ritual = getRitualByKey(req.params.key);
    if (!ritual) return res.status(404).json({ error: "Ritual not found" });

    const started = await pool.query<{ id: string }>(
       `INSERT INTO ritual_sessions (user_id, ritual_type, duration_seconds, completed, post_ritual_reflection)
        VALUES ($1, $2, $3, FALSE, $4)
        RETURNING id`,
       [user.id, ritual.key, ritual.durationMinutes * 60, parsed.data.intent ?? null]
    );

    await trackEvent(user.id, "ritual_started", {
       ritualSessionId: started.rows[0]?.id ?? null,
       ritualKey: ritual.key,
    });

    return res.status(201).json({
       ritualSessionId: started.rows[0]?.id,
       ritual,
    });
  } catch (error) {
    requestLogger(req).error({ error }, "ritual start failed");
    return res.status(500).json({ error: "Failed to start ritual" });
  }
});

app.get("/api/v1/actions", async (req, res) => {
  try {
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;

    const rows = await pool.query<{
      id: string;
      action_text: string;
      status: "pending" | "completed" | "skipped";
      due_date: string;
    }>(
      `SELECT id, action_text, status, due_date
       FROM sovereign_actions
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 15`,
      [user.id]
    );

    return res.json({
      actions: rows.rows.map((r) => ({ id: r.id, actionText: r.action_text, status: r.status, dueDate: r.due_date })),
    });
  } catch (error) {
    logger.error({ error }, "list actions failed");
    return res.status(500).json({ error: "Failed to list actions" });
  }
});

app.patch("/api/v1/actions/:id", async (req, res) => {
  try {
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;

    const statusSchema = z.object({ status: z.enum(["pending", "completed", "skipped"]) });
    const parsed = statusSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

    const result = await pool.query<{
      id: string;
      user_id: string;
      action_text: string;
      status: string;
      completed_at: string | null;
    }>(
      `UPDATE sovereign_actions
       SET status = $1, completed_at = CASE WHEN $1 = 'completed' THEN NOW() ELSE NULL END
       WHERE id = $2 AND user_id = $3
       RETURNING id, user_id, action_text, status, completed_at`,
      [parsed.data.status, req.params.id, user.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: "Action not found" });

    await trackEvent(result.rows[0].user_id, "sovereign_action_updated", { status: result.rows[0].status });

    return res.json({
      id: result.rows[0].id,
      userId: result.rows[0].user_id,
      actionText: result.rows[0].action_text,
      status: result.rows[0].status,
      completedAt: result.rows[0].completed_at,
    });
  } catch (error) {
    logger.error({ error }, "action update failed");
    return res.status(500).json({ error: "Failed to update action" });
  }
});

app.get("/api/v1/cohorts/active", async (req, res) => {
  try {
    if (!isV11Enabled()) return res.status(404).json({ error: "Feature not enabled" });
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;

    const active = await pool.query<{
      cohort_id: string;
      name: string;
      status: string;
      chamber_number: number;
      threshold_goal: string;
      star_balance: string;
      start_date: string;
      end_date: string;
    }>(
      `SELECT c.id AS cohort_id,
              c.name,
              c.status,
              cm.chamber_number,
              cm.threshold_goal,
              COALESCE(SUM(sl.delta), 0)::text AS star_balance,
              c.start_date::text,
              c.end_date::text
       FROM cohort_memberships cm
       JOIN cohorts c ON c.id = cm.cohort_id
       LEFT JOIN star_ledger sl ON sl.user_id = cm.user_id AND (sl.cohort_id = cm.cohort_id OR sl.cohort_id IS NULL)
       WHERE cm.user_id = $1 AND c.status = 'active'
       GROUP BY c.id, c.name, c.status, cm.chamber_number, cm.threshold_goal, c.start_date, c.end_date
       LIMIT 1`,
      [user.id]
    );

    if (!active.rows[0]) return res.json({ activeCohort: null });
    return res.json({
      activeCohort: {
        cohortId: active.rows[0].cohort_id,
        name: active.rows[0].name,
        status: active.rows[0].status,
        chamberNumber: active.rows[0].chamber_number,
        thresholdGoal: active.rows[0].threshold_goal,
        starBalance: Number(active.rows[0].star_balance),
        startDate: active.rows[0].start_date,
        endDate: active.rows[0].end_date,
      },
    });
  } catch (error) {
    requestLogger(req).error({ error }, "active cohort lookup failed");
    return res.status(500).json({ error: "Failed to load active cohort" });
  }
});

app.get("/api/v1/vault/cards", async (req, res) => {
  try {
    if (!isV11Enabled()) return res.status(404).json({ error: "Feature not enabled" });
    const parsed = VaultBrowseQuerySchema.safeParse(req.query);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;

    const cards = await executeAgentTool(
      "browse_constellation_vault",
      { active_node: parsed.data.activeNode },
      { userId: user.id, db: pool }
    );
    return res.json(cards);
  } catch (error) {
    requestLogger(req).error({ error }, "vault browse failed");
    return res.status(500).json({ error: "Failed to browse vault" });
  }
});

app.post("/api/v1/vault/unlock", async (req, res) => {
  try {
    if (!isV11Enabled()) return res.status(404).json({ error: "Feature not enabled" });
    const parsed = VaultUnlockSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;

    const result = await spendStarForUnlock(pool, user.id, parsed.data.vaultCardId);
    return res.json(result);
  } catch (error) {
    requestLogger(req).error({ error }, "vault unlock failed");
    return res.status(500).json({ error: "Failed to unlock vault transmission" });
  }
});

app.post("/api/v1/vault/draft", async (req, res) => {
  try {
    if (!isV11Enabled()) return res.status(404).json({ error: "Feature not enabled" });
    const parsed = VaultDraftSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;

    const preview = await anonymizeForVault(pool, user.id, parsed.data.beliefMapId, parsed.data.sovereignActionId);
    return res.json({ preview });
  } catch (error) {
    requestLogger(req).error({ error }, "vault draft failed");
    return res.status(500).json({ error: "Failed to draft vault transmission" });
  }
});

app.post("/api/v1/vault/publish", async (req, res) => {
  try {
    if (!isV11Enabled()) return res.status(404).json({ error: "Feature not enabled" });
    const parsed = VaultPublishSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;

    const preview = await anonymizeForVault(pool, user.id, parsed.data.beliefMapId, parsed.data.sovereignActionId);
    const inserted = await pool.query<{ id: string; created_at: string }>(
      `INSERT INTO constellation_vault (
         author_user_id, cohort_id, source_belief_map_id, active_node, active_tormentor,
         anonymized_fear, reframe_statement, action_taken, is_approved
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id, created_at::text`,
      [
        user.id,
        parsed.data.cohortId ?? null,
        parsed.data.beliefMapId,
        parsed.data.activeNode,
        parsed.data.activeTormentor ?? null,
        preview.anonymized_fear,
        preview.reframe_statement,
        preview.action_taken,
        parsed.data.approveNow,
      ]
    );

    await pool.query(
      `INSERT INTO star_ledger (user_id, cohort_id, delta, reason, reference_id)
       VALUES ($1, $2, 1, 'card_published', $3)`,
      [user.id, parsed.data.cohortId ?? null, inserted.rows[0].id]
    );

    return res.status(201).json({
      cardId: inserted.rows[0].id,
      createdAt: inserted.rows[0].created_at,
      approved: parsed.data.approveNow,
    });
  } catch (error) {
    requestLogger(req).error({ error }, "vault publish failed");
    return res.status(500).json({ error: "Failed to publish vault transmission" });
  }
});

app.get("/api/v1/reviews/weekly", async (req, res) => {
  try {
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;

    const logsStats = await pool.query<{
      total_checkins: string;
      avg_intensity: string | null;
      high_intensity_days: string;
    }>(
      `SELECT
         COUNT(*)::text AS total_checkins,
         AVG(emotional_intensity)::text AS avg_intensity,
         COUNT(*) FILTER (WHERE emotional_intensity >= 7)::text AS high_intensity_days
       FROM energy_logs
       WHERE user_id = $1 AND created_at >= NOW() - INTERVAL '7 days'`,
      [user.id]
    );

    const actionStats = await pool.query<{
      total_actions: string;
      completed_actions: string;
    }>(
      `SELECT
         COUNT(*)::text AS total_actions,
         COUNT(*) FILTER (WHERE status = 'completed')::text AS completed_actions
       FROM sovereign_actions
       WHERE user_id = $1 AND created_at >= NOW() - INTERVAL '7 days'`,
      [user.id]
    );

    const dominantNode = await pool.query<{ active_node: number }>(
      `SELECT active_node
       FROM energy_logs
       WHERE user_id = $1 AND created_at >= NOW() - INTERVAL '7 days'
       GROUP BY active_node
       ORDER BY COUNT(*) DESC
       LIMIT 1`,
      [user.id]
    );

    const tormentorRows = await pool.query<{ active_tormentor: number; occurrences: string }>(
      `SELECT active_tormentor, COUNT(*)::text AS occurrences
       FROM energy_logs
       WHERE user_id = $1
         AND created_at >= NOW() - INTERVAL '7 days'
         AND active_tormentor IS NOT NULL
       GROUP BY active_tormentor
       ORDER BY COUNT(*) DESC
       LIMIT 3`,
      [user.id]
    );

    const beliefRows = await pool.query<{ reframed_truth: string; occurrences: string }>(
      `SELECT reframed_truth, COUNT(*)::text AS occurrences
       FROM belief_maps
       WHERE user_id = $1
         AND created_at >= NOW() - INTERVAL '7 days'
         AND length(trim(reframed_truth)) > 0
       GROUP BY reframed_truth
       ORDER BY COUNT(*) DESC, MAX(created_at) DESC
       LIMIT 3`,
      [user.id]
    );

    const themeRows = await pool.query<{ theme_category: string; occurrences: string }>(
      `SELECT theme_category, COUNT(*)::text AS occurrences
       FROM memory_themes
       WHERE user_id = $1
         AND active = TRUE
       GROUP BY theme_category
       ORDER BY COUNT(*) DESC
       LIMIT 4`,
      [user.id]
    );

    const totalCheckins = Number(logsStats.rows[0]?.total_checkins ?? "0");
    const averageIntensity = Number(logsStats.rows[0]?.avg_intensity ?? "0");
    const highIntensityDays = Number(logsStats.rows[0]?.high_intensity_days ?? "0");
    const totalActions = Number(actionStats.rows[0]?.total_actions ?? "0");
    const completedActions = Number(actionStats.rows[0]?.completed_actions ?? "0");
    const actionCompletionRate = totalActions > 0 ? Number((completedActions / totalActions).toFixed(2)) : 0;
    const weeklySovereignLoopCompleted = totalCheckins >= 3 && completedActions >= 1;

    const topTormentor = tormentorRows.rows[0]?.active_tormentor;
    const topReframe = beliefRows.rows[0]?.reframed_truth;
    const topThemeCategory = themeRows.rows[0]?.theme_category;

    const recommendations = buildWeeklyRecommendations({
      topThemeCategory,
      topTormentor,
      actionCompletionRate,
      topReframe,
    });

    await trackEvent(user.id, "weekly_review_viewed", {
      totalCheckins,
      completedActions,
      actionCompletionRate,
      weeklySovereignLoopCompleted,
      topTormentor: topTormentor ?? null,
    });

    return res.json({
      windowDays: 7,
      totalCheckins,
      completedActions,
      totalActions,
      actionCompletionRate,
      averageIntensity,
      highIntensityDays,
      dominantNode: dominantNode.rows[0]?.active_node,
      recurringTormentors: tormentorRows.rows.map((r) => ({
        tormentor: r.active_tormentor,
        occurrences: Number(r.occurrences),
      })),
      topReframes: beliefRows.rows.map((r) => ({
        reframe: r.reframed_truth,
        occurrences: Number(r.occurrences),
      })),
      activeThemeCategories: themeRows.rows.map((r) => ({
        category: r.theme_category,
        occurrences: Number(r.occurrences),
      })),
      recommendations,
      weeklySovereignLoopCompleted,
      encouragement: weeklySovereignLoopCompleted
        ? "Strong sovereign loop this week. Keep momentum with one aligned action each day."
        : "Target 3 check-ins and at least 1 completed aligned action this week.",
    });
  } catch (error) {
    logger.error({ error }, "weekly review failed");
    return res.status(500).json({ error: "Failed to generate weekly review" });
  }
});

app.get("/api/v1/analytics/summary", async (req, res) => {
  try {
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;

    const parsed = AnalyticsSummaryQuerySchema.safeParse(req.query);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

    const { windowDays } = parsed.data;

    const engagementRows = await pool.query<{
      total_checkins: string;
      avg_intensity: string | null;
      high_intensity_days: string;
      total_rituals_completed: string;
    }>(
      `SELECT
         (SELECT COUNT(*)::text
          FROM energy_logs
          WHERE user_id = $1 AND created_at >= NOW() - make_interval(days => $2)) AS total_checkins,
         (SELECT AVG(emotional_intensity)::text
          FROM energy_logs
          WHERE user_id = $1 AND created_at >= NOW() - make_interval(days => $2)) AS avg_intensity,
         (SELECT COUNT(*)::text
          FROM energy_logs
          WHERE user_id = $1
            AND emotional_intensity >= 7
            AND created_at >= NOW() - make_interval(days => $2)) AS high_intensity_days,
         (SELECT COUNT(*)::text
          FROM ritual_sessions
          WHERE user_id = $1
            AND completed = TRUE
            AND created_at >= NOW() - make_interval(days => $2)) AS total_rituals_completed`,
      [user.id, windowDays]
    );

    const actionRows = await pool.query<{ status: "pending" | "completed" | "skipped"; count: string }>(
      `SELECT status, COUNT(*)::text AS count
       FROM sovereign_actions
       WHERE user_id = $1
       GROUP BY status`,
      [user.id]
    );

    const topTormentorRows = await pool.query<{ active_tormentor: number; occurrences: string }>(
      `SELECT active_tormentor, COUNT(*)::text AS occurrences
       FROM energy_logs
       WHERE user_id = $1
         AND created_at >= NOW() - make_interval(days => $2)
         AND active_tormentor IS NOT NULL
       GROUP BY active_tormentor
       ORDER BY COUNT(*) DESC
       LIMIT 3`,
      [user.id, windowDays]
    );

    const trendRows = await pool.query<{
      day: string | Date;
      checkins: string;
      coach_messages: string;
      rituals_completed: string;
      action_updates: string;
    }>(
      `WITH days AS (
         SELECT generate_series(
           CURRENT_DATE - ($2::int - 1),
           CURRENT_DATE,
           INTERVAL '1 day'
         )::date AS day
       ),
       events AS (
         SELECT created_at::date AS day, event_name
         FROM analytics_events
         WHERE user_id = $1
           AND created_at >= NOW() - make_interval(days => $2)
       )
       SELECT
         days.day,
         COUNT(*) FILTER (WHERE events.event_name = 'daily_checkin_completed')::text AS checkins,
         COUNT(*) FILTER (WHERE events.event_name = 'coach_message_processed')::text AS coach_messages,
         COUNT(*) FILTER (WHERE events.event_name = 'ritual_completed')::text AS rituals_completed,
         COUNT(*) FILTER (WHERE events.event_name = 'sovereign_action_updated')::text AS action_updates
       FROM days
       LEFT JOIN events ON events.day = days.day
       GROUP BY days.day
       ORDER BY days.day`,
      [user.id, windowDays]
    );

    const safetyRows = await pool.query<{
      tier1_count: string;
      tier2_count: string;
      last_tier2_at: string | null;
    }>(
      `SELECT
         COUNT(*) FILTER (WHERE event_data->>'tier' = 'tier1')::text AS tier1_count,
         COUNT(*) FILTER (WHERE event_data->>'tier' = 'tier2')::text AS tier2_count,
         MAX(created_at) FILTER (WHERE event_data->>'tier' = 'tier2')::text AS last_tier2_at
       FROM analytics_events
       WHERE user_id = $1
         AND event_name = 'coach_message_processed'
         AND created_at >= NOW() - make_interval(days => $2)`,
      [user.id, windowDays]
    );

    const weeklyLoopRows = await pool.query<{ review_views: string; loop_completion_rate: string | null }>(
      `SELECT
         COUNT(*)::text AS review_views,
         AVG((event_data->>'weeklySovereignLoopCompleted')::boolean::int)::text AS loop_completion_rate
       FROM analytics_events
       WHERE user_id = $1
         AND event_name = 'weekly_review_viewed'
         AND created_at >= NOW() - make_interval(days => $2)`,
      [user.id, windowDays]
    );

    const northStarRows = await pool.query<{
      weeks_observed: string;
      weeks_completed: string;
      completion_rate: string | null;
    }>(
      `WITH weeks AS (
         SELECT generate_series(
           date_trunc('week', CURRENT_DATE - ($2::int - 1)),
           date_trunc('week', CURRENT_DATE),
           INTERVAL '1 week'
         )::date AS week_start
       ),
       checkins AS (
         SELECT
           week_start,
           COUNT(DISTINCT e.log_date)::int AS checkin_days
         FROM weeks
         LEFT JOIN energy_logs e
           ON e.user_id = $1
          AND e.log_date >= week_start
          AND e.log_date < week_start + INTERVAL '7 days'
         GROUP BY week_start
       ),
       completions AS (
         SELECT
           week_start,
           COUNT(*)::int AS completed_actions
         FROM weeks
         LEFT JOIN sovereign_actions a
           ON a.user_id = $1
          AND a.status = 'completed'
          AND a.completed_at IS NOT NULL
          AND a.completed_at::date >= week_start
          AND a.completed_at::date < week_start + INTERVAL '7 days'
         GROUP BY week_start
       ),
       loop_eval AS (
         SELECT
           weeks.week_start,
           (COALESCE(checkins.checkin_days, 0) >= 3 AND COALESCE(completions.completed_actions, 0) >= 1)::int AS loop_completed
         FROM weeks
         LEFT JOIN checkins ON checkins.week_start = weeks.week_start
         LEFT JOIN completions ON completions.week_start = weeks.week_start
       )
       SELECT
         COUNT(*)::text AS weeks_observed,
         SUM(loop_completed)::text AS weeks_completed,
         AVG(loop_completed)::text AS completion_rate
       FROM loop_eval`,
      [user.id, windowDays]
    );

    const retentionRows = await pool.query<{
      days_since_onboarding: string;
      d7_retained: boolean;
      d30_retained: boolean;
    }>(
      `SELECT
         GREATEST(0, FLOOR(EXTRACT(EPOCH FROM (NOW() - u.created_at)) / 86400))::text AS days_since_onboarding,
         EXISTS(
           SELECT 1
           FROM analytics_events ae
           WHERE ae.user_id = u.id
             AND ae.created_at >= u.created_at + INTERVAL '7 days'
             AND ae.created_at < u.created_at + INTERVAL '14 days'
         ) AS d7_retained,
         EXISTS(
           SELECT 1
           FROM analytics_events ae
           WHERE ae.user_id = u.id
             AND ae.created_at >= u.created_at + INTERVAL '30 days'
             AND ae.created_at < u.created_at + INTERVAL '37 days'
         ) AS d30_retained
       FROM users u
       WHERE u.id = $1
       LIMIT 1`,
      [user.id]
    );

    const actionStatus = actionRows.rows.reduce(
      (acc, row) => {
        acc[row.status] = Number(row.count);
        return acc;
      },
      { pending: 0, completed: 0, skipped: 0 } as Record<"pending" | "completed" | "skipped", number>
    );

    return res.json({
      userId: user.id,
      windowDays,
      engagement: {
        totalCheckins: Number(engagementRows.rows[0]?.total_checkins ?? "0"),
        averageIntensity: Number(engagementRows.rows[0]?.avg_intensity ?? "0"),
        highIntensityDays: Number(engagementRows.rows[0]?.high_intensity_days ?? "0"),
        totalRitualsCompleted: Number(engagementRows.rows[0]?.total_rituals_completed ?? "0"),
      },
      actions: {
        pending: actionStatus.pending,
        completed: actionStatus.completed,
        skipped: actionStatus.skipped,
      },
      trends: trendRows.rows.map((row) => ({
        day: toIsoDay(row.day),
        checkins: Number(row.checkins),
        coachMessages: Number(row.coach_messages),
        ritualsCompleted: Number(row.rituals_completed),
        actionUpdates: Number(row.action_updates),
      })),
      safety: {
        tier1Count: Number(safetyRows.rows[0]?.tier1_count ?? "0"),
        tier2Count: Number(safetyRows.rows[0]?.tier2_count ?? "0"),
        lastTier2At: safetyRows.rows[0]?.last_tier2_at,
      },
      weeklyLoop: {
        reviewViews: Number(weeklyLoopRows.rows[0]?.review_views ?? "0"),
        completionRate: Number(weeklyLoopRows.rows[0]?.loop_completion_rate ?? "0"),
      },
      northStar: {
        weeklySovereignLoopCompletionRate: Number(northStarRows.rows[0]?.completion_rate ?? "0"),
        weeksObserved: Number(northStarRows.rows[0]?.weeks_observed ?? "0"),
        weeksCompleted: Number(northStarRows.rows[0]?.weeks_completed ?? "0"),
      },
      retention: {
        daysSinceOnboarding: Number(retentionRows.rows[0]?.days_since_onboarding ?? "0"),
        d7Eligible: Number(retentionRows.rows[0]?.days_since_onboarding ?? "0") >= 7,
        d30Eligible: Number(retentionRows.rows[0]?.days_since_onboarding ?? "0") >= 30,
        d7Retained: Boolean(retentionRows.rows[0]?.d7_retained),
        d30Retained: Boolean(retentionRows.rows[0]?.d30_retained),
      },
      topTormentors: topTormentorRows.rows.map((row) => ({
        tormentor: row.active_tormentor,
        occurrences: Number(row.occurrences),
      })),
    });
  } catch (error) {
    logger.error({ error }, "analytics summary failed");
    return res.status(500).json({ error: "Failed to load analytics summary" });
  }
});

app.get("/api/v1/privacy/memory", async (req, res) => {
  try {
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;

    const themes = await pool.query<{
      id: string;
      theme_category: string;
      summary: string;
      active: boolean;
      updated_at: string;
    }>(
      `SELECT id, theme_category, summary, active, updated_at
       FROM memory_themes
       WHERE user_id = $1
       ORDER BY updated_at DESC`,
      [user.id]
    );

    return res.json({
      memoryOptIn: user.memory_opt_in,
      lensMode: user.lens_mode,
      themes: themes.rows.map((t) => ({
        id: t.id,
        themeCategory: t.theme_category,
        summary: t.summary,
        active: t.active,
        updatedAt: t.updated_at,
      })),
    });
  } catch (error) {
    logger.error({ error }, "memory fetch failed");
    return res.status(500).json({ error: "Failed to fetch memory themes" });
  }
});

app.patch("/api/v1/privacy/memory", async (req, res) => {
  try {
    const schema = z.object({
      memoryOptIn: z.boolean().optional(),
      lensMode: z.enum(["grounded", "esoteric"]).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;

    const nextMemory = parsed.data.memoryOptIn ?? user.memory_opt_in;
    const nextLens = parsed.data.lensMode ?? user.lens_mode;

    await pool.query(`UPDATE users SET memory_opt_in = $1, lens_mode = $2 WHERE id = $3`, [nextMemory, nextLens, user.id]);

    await trackEvent(user.id, "memory_settings_updated", { memoryOptIn: nextMemory, lensMode: nextLens });

    return res.json({ userId: user.id, memoryOptIn: nextMemory, lensMode: nextLens });
  } catch (error) {
    logger.error({ error }, "memory settings update failed");
    return res.status(500).json({ error: "Failed to update memory settings" });
  }
});

app.delete("/api/v1/privacy/memory", async (req, res) => {
  try {
    const user = await requireAuthenticatedUser(req, res);
    if (!user) return;

    await pool.query("DELETE FROM users WHERE id = $1", [user.id]);
    return res.status(204).send();
  } catch (error) {
    logger.error({ error }, "privacy purge failed");
    return res.status(500).json({ error: "Failed to purge user data" });
  }
});

app.post("/api/v1/dev/test-user", async (_req, res) => {
  try {
    if (process.env.NODE_ENV === "production") {
      return res.status(403).json({ error: "Dev helper is disabled in production" });
    }

    const existing = await pool.query<{ id: string }>(
      `SELECT id FROM users WHERE email = 'devtest@example.com' LIMIT 1`
    );

    if (existing.rows[0]?.id) {
      const userId = existing.rows[0].id;
      const sessionToken = await createSession(userId);
      return res.json({ userId, sessionToken, reused: true });
    }

    const encryptedBirthDate = Buffer.from(encryptText("1990-01-01"), "utf8");
    const passwordVerifier = await createPasswordVerifier("Devtest-2026!");
    const created = await pool.query<{ id: string }>(
      `INSERT INTO users (
        email, password_verifier, password_updated_at, lens_mode, progression_state,
        birth_date_encrypted, symbolic_seed, memory_opt_in, disclaimer_accepted_at
      ) VALUES ('devtest@example.com',$1,NOW(),'grounded','observer',$2,3,TRUE,NOW())
      RETURNING id`,
      [passwordVerifier, encryptedBirthDate]
    );

    const userId = created.rows[0].id;
    const sessionToken = await createSession(userId);

    await trackEvent(userId, "onboarding_completed", {
      lensMode: "grounded",
      memoryOptIn: true,
      usedBirthDate: true,
      source: "dev_test_user",
    });

    return res.status(201).json({ userId, sessionToken, reused: false });
  } catch (error) {
    logger.error({ error }, "dev test user creation failed");
    return res.status(500).json({ error: "Failed to create dev test user" });
  }
});

if (process.env.PSIRUK_DISABLE_LISTEN !== "1" && process.env.VERCEL !== "1") {
  app.listen(env.PORT, () => {
    logger.info(`API running on http://localhost:${env.PORT}`);
    if (!env.MODERATION_BASE_URL) {
      logger.info(
        { moderationPolicy: env.MODERATION_POLICY, moderationConfigured: false },
        "moderation provider not configured; keyword fallback moderation active"
      );
    } else {
      void checkModerationHealth()
        .then((health) => {
          if (health.result !== "healthy") {
            logger.warn(
              { moderationPolicy: env.MODERATION_POLICY, moderationConfigured: true, health: health.result, checkedAt: health.checkedAt },
              "moderation provider preflight unavailable"
            );
          }
        })
        .catch((error) => logger.error({ error }, "moderation provider preflight failed"));

      const moderationHealthTimer = setInterval(() => {
        void checkModerationHealth();
      }, env.MODERATION_HEALTH_INTERVAL_MS);
      moderationHealthTimer.unref();
    }
    void purgeExpiredSessions()
      .then((purgedCount) => logger.info({ purgedCount }, "expired sessions purged at startup"))
      .catch((error) => logger.warn({ error }, "failed to purge expired sessions at startup"));

    const intervalMs = 6 * 60 * 60 * 1000;
    const maintenanceTimer = setInterval(() => {
      void purgeExpiredSessions()
        .then((purgedCount) => logger.info({ purgedCount }, "expired sessions purged on schedule"))
        .catch((error) => logger.warn({ error }, "failed scheduled expired session purge"));
    }, intervalMs);
    maintenanceTimer.unref();
  });
}

export default app;

