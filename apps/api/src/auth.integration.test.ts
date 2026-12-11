import assert from "node:assert/strict";
import { after, test } from "node:test";
import request from "supertest";
import { pool } from "./db.js";
import { env } from "./config.js";
import { app } from "./server.js";

process.env.PSIRUK_DISABLE_LISTEN = "1";

after(async () => {
  await pool.end();
});

test("auth session lifecycle for protected routes", async () => {
  const email = `auth-int-${Date.now()}-${Math.floor(Math.random() * 10000)}@example.com`;
  let userId = "";

  try {
    const health = await request(app).get("/health");
    assert.equal(health.status, 200);
    assert.equal(health.body.ok, true);
    assert.equal(health.body.schema, "ready");

    const invalidJson = await request(app)
      .post("/api/v1/onboarding")
      .set("Content-Type", "application/json")
      .send("{bad");
    assert.equal(invalidJson.status, 400);
    assert.equal(invalidJson.body.code, "INVALID_JSON");

    const onboarding = await request(app).post("/api/v1/onboarding").send({
      email,
      password: "correct-horse-battery",
      lensMode: "grounded",
      memoryOptIn: false,
      disclaimerAccepted: true,
      symbolicSeed: 3,
    });

    assert.equal(onboarding.status, 201);
    assert.equal(typeof onboarding.body.userId, "string");
    assert.equal(typeof onboarding.body.sessionToken, "string");
    assert.equal(typeof onboarding.headers["x-request-id"], "string");
    userId = onboarding.body.userId as string;
    let bearer = `Bearer ${onboarding.body.sessionToken as string}`;

    const duplicateOnboarding = await request(app).post("/api/v1/onboarding").send({
      email,
      password: "correct-horse-battery",
      lensMode: "grounded",
      memoryOptIn: false,
      disclaimerAccepted: true,
      symbolicSeed: 3,
    });
    assert.equal(duplicateOnboarding.status, 409);

    const invalidLogin = await request(app).post("/api/v1/auth/login").send({
      email,
      password: "incorrect-password",
    });
    assert.equal(invalidLogin.status, 401);
    assert.equal(invalidLogin.body.error, "Email or password is incorrect.");

    const validLogin = await request(app).post("/api/v1/auth/login").send({
      email,
      password: "correct-horse-battery",
    });
    assert.equal(validLogin.status, 200);
    assert.equal(validLogin.body.userId, userId);
    assert.equal(typeof validLogin.body.sessionToken, "string");

    const noAuth = await request(app).get("/api/v1/field/today");
    assert.equal(noAuth.status, 401);
    assert.equal(typeof noAuth.body.requestId, "string");

    const withAuth = await request(app).get("/api/v1/field/today").set("Authorization", bearer);
    assert.equal(withAuth.status, 200);
    assert.equal(withAuth.body.userId, userId);

    const moderationStatusNoAuth = await request(app).get("/api/v1/ops/moderation-status");
    assert.equal(moderationStatusNoAuth.status, 401);

    const moderationStatus = await request(app)
      .get("/api/v1/ops/moderation-status")
      .set("Authorization", bearer);
    assert.equal(moderationStatus.status, 200);
    assert.equal(typeof moderationStatus.body.policy, "string");
    assert.equal(typeof moderationStatus.body.providerConfigured, "boolean");
    assert.equal(typeof moderationStatus.body.coachAvailable, "boolean");
    assert.equal(typeof moderationStatus.body.lastHealthCheck, "object");
    assert.equal(typeof moderationStatus.body.lastHealthCheck.result, "string");

    const refresh = await request(app).post("/api/v1/auth/refresh").set("Authorization", bearer);
    assert.equal(refresh.status, 200);
    assert.equal(refresh.body.userId, userId);
    assert.equal(typeof refresh.body.sessionToken, "string");
    assert.equal(typeof refresh.body.expiresAt, "string");
    const nextBearer = `Bearer ${refresh.body.sessionToken as string}`;
    assert.notEqual(nextBearer, bearer);

    const oldTokenDenied = await request(app).get("/api/v1/field/today").set("Authorization", bearer);
    assert.equal(oldTokenDenied.status, 401);
    bearer = nextBearer;

    const sessionRead = await request(app).get("/api/v1/auth/session").set("Authorization", bearer);
    assert.equal(sessionRead.status, 200);
    assert.equal(sessionRead.body.userId, userId);
    assert.equal(typeof sessionRead.body.expiresAt, "string");

    const weekly = await request(app).get("/api/v1/reviews/weekly").set("Authorization", bearer);
    assert.equal(weekly.status, 200);
    assert.equal(weekly.body.windowDays, 7);
    assert.equal(typeof weekly.body.recommendations?.focus, "string");
    assert.equal(typeof weekly.body.recommendations?.ritual, "string");
    assert.equal(typeof weekly.body.recommendations?.action, "string");
    assert.equal(typeof weekly.body.recommendations?.reframe, "string");

    const analytics = await request(app)
      .get("/api/v1/analytics/summary?windowDays=14")
      .set("Authorization", bearer);
    assert.equal(analytics.status, 200);
    assert.equal(analytics.body.windowDays, 14);
    assert.equal(Array.isArray(analytics.body.trends), true);
    assert.equal(analytics.body.trends.length, 14);
    assert.equal(typeof analytics.body.northStar?.weeklySovereignLoopCompletionRate, "number");
    assert.equal(typeof analytics.body.northStar?.weeksObserved, "number");
    assert.equal(typeof analytics.body.northStar?.weeksCompleted, "number");
    assert.equal(typeof analytics.body.retention?.daysSinceOnboarding, "number");
    assert.equal(typeof analytics.body.retention?.d7Eligible, "boolean");
    assert.equal(typeof analytics.body.retention?.d30Eligible, "boolean");
    assert.equal(typeof analytics.body.retention?.d7Retained, "boolean");
    assert.equal(typeof analytics.body.retention?.d30Retained, "boolean");

    const manifestation = await request(app).post("/api/v1/manifestations").set("Authorization", bearer).send({
      desire: "Launch my first paid beta cohort",
      underlyingFear: "I might fail publicly",
    });
    assert.equal(manifestation.status, 201);
    assert.equal(typeof manifestation.body.manifestationScript, "string");
    assert.equal(typeof manifestation.body.affirmation, "string");
    assert.equal(typeof manifestation.body.identityShift, "string");

    const manifestations = await request(app).get("/api/v1/manifestations").set("Authorization", bearer);
    assert.equal(manifestations.status, 200);
    assert.equal(Array.isArray(manifestations.body.sessions), true);
    assert.equal(manifestations.body.sessions.length >= 1, true);

    const supportTicket = await request(app).post("/api/v1/support/tickets").set("Authorization", bearer).send({
      category: "privacy",
      priority: "normal",
      subject: "Deletion request did not confirm completion",
      details: "I requested deletion and need confirmation that the purge SLA timeline was applied.",
    });
    assert.equal(supportTicket.status, 201);
    assert.equal(typeof supportTicket.body.id, "string");
    assert.equal(supportTicket.body.category, "privacy");
    assert.equal(typeof supportTicket.body.slaTargetHours, "number");

    const supportTicketList = await request(app).get("/api/v1/support/tickets").set("Authorization", bearer);
    assert.equal(supportTicketList.status, 200);
    assert.equal(Array.isArray(supportTicketList.body.tickets), true);
    assert.equal(supportTicketList.body.tickets.length >= 1, true);

    const opsCheck = await request(app).post("/api/v1/ops/checks").set("Authorization", bearer).send({
      checkType: "privacy_deletion_drill",
      status: "passed",
      notes: "Deletion drill completed within expected SLA.",
      evidenceUrl: "https://evidence.example.com/privacy-drill",
    });
    assert.equal(opsCheck.status, 201);
    assert.equal(opsCheck.body.checkType, "privacy_deletion_drill");
    assert.equal(opsCheck.body.status, "passed");
    assert.equal(opsCheck.body.evidenceUrl, "https://evidence.example.com/privacy-drill");

    const opsCheckList = await request(app).get("/api/v1/ops/checks?windowDays=90").set("Authorization", bearer);
    assert.equal(opsCheckList.status, 200);
    assert.equal(Array.isArray(opsCheckList.body.checks), true);
    assert.equal(opsCheckList.body.checks.length >= 1, true);
    assert.equal(opsCheckList.body.checks[0].evidenceUrl, "https://evidence.example.com/privacy-drill");

    const betaOpsReview = await request(app).post("/api/v1/beta-ops/reviews").set("Authorization", bearer).send({
      weekStart: "2026-11-23",
      invitedUsers: 120,
      activeUsers: 46,
      surveyResponses: 19,
      interviewsCompleted: 4,
      topPriority: "retention",
      notes: "Users need clearer day-2 re-engagement prompts.",
    });
    assert.equal(betaOpsReview.status, 201);
    assert.equal(betaOpsReview.body.topPriority, "retention");
    assert.equal(betaOpsReview.body.invitedUsers, 120);

    const betaOpsReviewList = await request(app).get("/api/v1/beta-ops/reviews?windowDays=90").set("Authorization", bearer);
    assert.equal(betaOpsReviewList.status, 200);
    assert.equal(Array.isArray(betaOpsReviewList.body.reviews), true);
    assert.equal(betaOpsReviewList.body.reviews.length >= 1, true);

    const launchGate = await request(app).post("/api/v1/launch-readiness/gates").set("Authorization", bearer).send({
      gateDate: "2026-11-27",
      decisionsLocked: true,
      backendContractsApproved: true,
      frontendFlowsApproved: true,
      legalDocsDrafted: true,
      crisisResourcesConfigured: true,
      analyticsSchemaApproved: true,
      promptSafetyOwner: "Alex",
      privacyComplianceOwner: "Jordan",
      supportTriageOwner: "Taylor",
      evidenceLinks: {
        decisionsLocked: "https://evidence.example.com/decisions",
      },
      notes: "All gate checks passed.",
    });
    assert.equal(launchGate.status, 201);
    assert.equal(launchGate.body.readyToLaunch, true);
    assert.equal(launchGate.body.evidenceLinks.decisionsLocked, "https://evidence.example.com/decisions");

    const launchGateList = await request(app)
      .get("/api/v1/launch-readiness/gates?windowDays=180")
      .set("Authorization", bearer);
    assert.equal(launchGateList.status, 200);
    assert.equal(Array.isArray(launchGateList.body.gates), true);
    assert.equal(launchGateList.body.gates.length >= 1, true);
    assert.equal(typeof launchGateList.body.latestReadyToLaunch, "boolean");
    assert.equal(launchGateList.body.gates[0].evidenceLinks.decisionsLocked, "https://evidence.example.com/decisions");

    const launchSummary = await request(app)
      .get("/api/v1/launch-readiness/summary?windowDays=180")
      .set("Authorization", bearer);
    assert.equal(launchSummary.status, 200);
    assert.equal(typeof launchSummary.body.launchSignal?.readyToLaunch, "boolean");
    assert.equal(typeof launchSummary.body.launchSignal?.gateReady, "boolean");
    assert.equal(typeof launchSummary.body.launchSignal?.opsReady, "boolean");
    assert.equal(typeof launchSummary.body.launchSignal?.betaCadenceHealthy, "boolean");
    assert.equal(typeof launchSummary.body.opsNeedsFollowupCount, "number");
    assert.equal(typeof launchSummary.body.cadenceAlerts?.hasAlerts, "boolean");

    const ritualLibrary = await request(app).get("/api/v1/rituals/library").set("Authorization", bearer);
    assert.equal(ritualLibrary.status, 200);
    assert.equal(Array.isArray(ritualLibrary.body.rituals), true);
    assert.equal(ritualLibrary.body.rituals.length > 0, true);

    const ritualStart = await request(app)
      .post("/api/v1/rituals/library/worst-case-release/start")
      .set("Authorization", bearer)
      .send({ intent: "Regulate before an important decision" });
    assert.equal(ritualStart.status, 201);
    assert.equal(typeof ritualStart.body.ritualSessionId, "string");
    assert.equal(ritualStart.body.ritual?.key, "worst-case-release");

    const ritualComplete = await request(app)
      .post("/api/v1/rituals/complete")
      .set("Authorization", bearer)
      .send({
        ritualSessionId: ritualStart.body.ritualSessionId,
        reflection: "I felt calmer and more decisive.",
      });
    assert.equal(ritualComplete.status, 201);
    assert.equal(ritualComplete.body.completed, true);

    const milestoneCreate = await request(app).post("/api/v1/milestones").set("Authorization", bearer).send({
      title: "Stayed aligned under pressure",
      insight: "I paused, regulated, and took one clear action.",
    });
    assert.equal(milestoneCreate.status, 201);
    assert.equal(typeof milestoneCreate.body.id, "string");

    const milestoneList = await request(app).get("/api/v1/milestones").set("Authorization", bearer);
    assert.equal(milestoneList.status, 200);
    assert.equal(Array.isArray(milestoneList.body.milestones), true);
    assert.equal(milestoneList.body.milestones.length >= 1, true);

    const logout = await request(app).post("/api/v1/auth/logout").set("Authorization", bearer);
    assert.equal(logout.status, 204);

    const refreshAfterLogout = await request(app).post("/api/v1/auth/refresh").set("Authorization", bearer);
    assert.equal(refreshAfterLogout.status, 401);
    assert.equal(typeof refreshAfterLogout.body.requestId, "string");

    const sessionAfterLogout = await request(app).get("/api/v1/auth/session").set("Authorization", bearer);
    assert.equal(sessionAfterLogout.status, 401);

    const afterLogout = await request(app).get("/api/v1/field/today").set("Authorization", bearer);
    assert.equal(afterLogout.status, 401);
  } finally {
    if (userId) {
      await pool.query("DELETE FROM users WHERE id = $1", [userId]);
    }
  }
});

test("logout all sessions revokes active session", async () => {
  const email = `auth-logout-all-${Date.now()}-${Math.floor(Math.random() * 10000)}@example.com`;
  let userId = "";

  try {
    const onboarding = await request(app).post("/api/v1/onboarding").send({
      email,
      password: "correct-horse-battery",
      lensMode: "grounded",
      memoryOptIn: false,
      disclaimerAccepted: true,
      symbolicSeed: 5,
    });
    assert.equal(onboarding.status, 201);
    userId = onboarding.body.userId as string;
    const bearer = `Bearer ${onboarding.body.sessionToken as string}`;

    const logoutAll = await request(app).post("/api/v1/auth/logout-all").set("Authorization", bearer);
    assert.equal(logoutAll.status, 200);
    assert.equal(typeof logoutAll.body.revokedSessions, "number");
    assert.equal(logoutAll.body.revokedSessions >= 1, true);

    const afterLogoutAll = await request(app).get("/api/v1/field/today").set("Authorization", bearer);
    assert.equal(afterLogoutAll.status, 401);
  } finally {
    if (userId) {
      await pool.query("DELETE FROM users WHERE id = $1", [userId]);
    }
  }
});

test("ops cadence alerts report stale and unresolved items", async () => {
  const email = `auth-cadence-${Date.now()}-${Math.floor(Math.random() * 10000)}@example.com`;
  let userId = "";

  try {
    const onboarding = await request(app).post("/api/v1/onboarding").send({
      email,
      password: "correct-horse-battery",
      lensMode: "grounded",
      memoryOptIn: false,
      disclaimerAccepted: true,
      symbolicSeed: 6,
    });
    assert.equal(onboarding.status, 201);
    userId = onboarding.body.userId as string;
    const bearer = `Bearer ${onboarding.body.sessionToken as string}`;

    await pool.query(
      `INSERT INTO operational_checks (user_id, check_type, status, period_start, notes, evidence_url, created_at)
       VALUES
       ($1, 'safety_qa_audit', 'needs_followup', CURRENT_DATE - INTERVAL '21 days', 'Pending remediation', 'https://evidence.example.com/safety-followup', NOW() - INTERVAL '20 days'),
       ($1, 'privacy_deletion_drill', 'passed', CURRENT_DATE - INTERVAL '2 days', NULL, NULL, NOW() - INTERVAL '2 days'),
       ($1, 'support_triage_review', 'passed', CURRENT_DATE - INTERVAL '3 days', NULL, NULL, NOW() - INTERVAL '3 days')`,
      [userId]
    );

    await pool.query(
      `INSERT INTO beta_ops_reviews (
         user_id, week_start, invited_users, active_users, survey_responses, interviews_completed, top_priority, notes, created_at
       ) VALUES ($1, CURRENT_DATE - INTERVAL '21 days', 100, 40, 12, 2, 'retention', 'Older review', NOW() - INTERVAL '20 days')`,
      [userId]
    );

    const stale = await request(app)
      .get("/api/v1/ops/cadence-alerts?checkWindowDays=14&followupThresholdDays=7&betaWindowDays=14")
      .set("Authorization", bearer);
    assert.equal(stale.status, 200);
    assert.equal(stale.body.hasAlerts, true);
    assert.equal(stale.body.hasOpsAlerts, true);
    assert.equal(stale.body.staleBetaOpsReview.isStale, true);
    assert.equal(stale.body.unresolvedFollowups.count, 1);
    assert.equal(Array.isArray(stale.body.staleOpsChecks), true);
    assert.equal(
      stale.body.staleOpsChecks.some((item: { checkType: string }) => item.checkType === "crisis_resource_review"),
      true
    );

    await pool.query(
      `INSERT INTO operational_checks (user_id, check_type, status, period_start, created_at)
       VALUES
       ($1, 'safety_qa_audit', 'passed', CURRENT_DATE, NOW()),
       ($1, 'crisis_resource_review', 'passed', CURRENT_DATE, NOW())`,
      [userId]
    );
    await pool.query(
      `INSERT INTO beta_ops_reviews (
         user_id, week_start, invited_users, active_users, survey_responses, interviews_completed, top_priority, created_at
       ) VALUES ($1, CURRENT_DATE, 120, 55, 20, 4, 'safety', NOW())`,
      [userId]
    );

    const healthy = await request(app)
      .get("/api/v1/ops/cadence-alerts?checkWindowDays=14&followupThresholdDays=7&betaWindowDays=14")
      .set("Authorization", bearer);
    assert.equal(healthy.status, 200);
    assert.equal(healthy.body.hasOpsAlerts, false);
    assert.equal(healthy.body.staleBetaOpsReview.isStale, false);
    assert.equal(healthy.body.unresolvedFollowups.count, 0);
  } finally {
    if (userId) {
      await pool.query("DELETE FROM users WHERE id = $1", [userId]);
    }
  }
});

test("coach endpoint enforces daily session cap per user", async () => {
  const email = `auth-coach-cap-${Date.now()}-${Math.floor(Math.random() * 10000)}@example.com`;
  let userId = "";
  const previousModerationPolicy = env.MODERATION_POLICY;
  const previousCoachDailyLimit = env.COACH_DAILY_SESSION_LIMIT;

  try {
    env.MODERATION_POLICY = "allow_fallback";
    env.COACH_DAILY_SESSION_LIMIT = 1;

    const onboarding = await request(app).post("/api/v1/onboarding").send({
      email,
      password: "correct-horse-battery",
      lensMode: "grounded",
      memoryOptIn: false,
      disclaimerAccepted: true,
      symbolicSeed: 4,
    });
    assert.equal(onboarding.status, 201);
    userId = onboarding.body.userId as string;
    const bearer = `Bearer ${onboarding.body.sessionToken as string}`;

    const firstMessage = await request(app).post("/api/v1/coach/message").set("Authorization", bearer).send({
      message: "I feel scattered and want a grounded next step.",
    });
    assert.equal(firstMessage.status, 200);
    assert.equal(firstMessage.body.paused, undefined);
    assert.equal(Array.isArray(firstMessage.body.actions), true);
    assert.equal(firstMessage.body.actions.length >= 1, true);

    const secondMessage = await request(app).post("/api/v1/coach/message").set("Authorization", bearer).send({
      message: "I still want another deep coaching pass today.",
    });
    assert.equal(secondMessage.status, 200);
    assert.equal(secondMessage.body.paused, true);
    assert.equal(secondMessage.body.reason, "daily_session_cap_reached");
    assert.equal(Array.isArray(secondMessage.body.actions), true);
    assert.equal(secondMessage.body.actions.length >= 1, true);
    assert.match(String(secondMessage.body.response), /deep coaching limit/i);

    const blockedEvents = await pool.query<{ event_name: string; reason: string | null }>(
      `SELECT event_name, event_data->>'reason' AS reason
       FROM analytics_events
       WHERE user_id = $1
         AND event_name = 'coach_message_blocked'
       ORDER BY created_at DESC
       LIMIT 1`,
      [userId]
    );
    assert.equal(blockedEvents.rowCount, 1);
    assert.equal(blockedEvents.rows[0].reason, "daily_session_cap_reached");
  } finally {
    env.MODERATION_POLICY = previousModerationPolicy;
    env.COACH_DAILY_SESSION_LIMIT = previousCoachDailyLimit;
    if (userId) {
      await pool.query("DELETE FROM users WHERE id = $1", [userId]);
    }
  }
});
