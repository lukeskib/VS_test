import { env } from "./config.js";
import { logger } from "./logger.js";

export type ModerationHealthResult = "healthy" | "unhealthy" | "unknown";

export type ModerationHealthState = {
  result: ModerationHealthResult;
  checkedAt: string | null;
  statusCode: number | null;
  error: string | null;
};

let healthState: ModerationHealthState = {
  result: "unknown",
  checkedAt: null,
  statusCode: null,
  error: null,
};

let healthCheckInFlight: Promise<ModerationHealthState> | null = null;

export function isCoachAvailable(
  policy: "require_provider" | "allow_fallback",
  providerConfigured: boolean,
  health: ModerationHealthState
): boolean {
  if (policy === "allow_fallback") return true;
  return providerConfigured && health.result === "healthy";
}

export function getModerationStatus(): {
  policy: "require_provider" | "allow_fallback";
  providerConfigured: boolean;
  coachAvailable: boolean;
  lastHealthCheck: ModerationHealthState;
} {
  const providerConfigured = Boolean(env.MODERATION_BASE_URL);
  return {
    policy: env.MODERATION_POLICY,
    providerConfigured,
    coachAvailable: true,
    lastHealthCheck: { ...healthState },
  };
}

export function shouldRefreshModerationHealth(): boolean {
  if (!env.MODERATION_BASE_URL) return false;
  if (!healthState.checkedAt) return true;
  const ageMs = Date.now() - new Date(healthState.checkedAt).getTime();
  return ageMs >= env.MODERATION_HEALTH_INTERVAL_MS;
}

export async function checkModerationHealth(): Promise<ModerationHealthState> {
  if (!env.MODERATION_BASE_URL) {
    healthState = {
      result: "unknown",
      checkedAt: new Date().toISOString(),
      statusCode: null,
      error: null,
    };
    return healthState;
  }

  if (healthCheckInFlight) return healthCheckInFlight;

  healthCheckInFlight = (async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), env.MODERATION_TIMEOUT_MS);
    const baseUrl = env.MODERATION_HEALTH_URL ?? `${env.MODERATION_BASE_URL!.replace(/\/$/, "")}/health`;

    try {
      const response = await fetch(baseUrl, {
        method: "GET",
        headers: env.MODERATION_API_KEY ? { Authorization: `Bearer ${env.MODERATION_API_KEY}` } : undefined,
        signal: controller.signal,
      });
      const next: ModerationHealthState = {
        result: response.ok ? "healthy" : "unhealthy",
        checkedAt: new Date().toISOString(),
        statusCode: response.status,
        error: response.ok ? null : `HTTP ${response.status}`,
      };
      const previous = healthState.result;
      healthState = next;
      if (!response.ok) {
        logger.warn(
          { moderationProviderConfigured: true, statusCode: response.status, checkedAt: next.checkedAt },
          "moderation provider health check unavailable"
        );
      } else if (previous === "unhealthy" || previous === "unknown") {
        logger.info({ moderationProviderConfigured: true, checkedAt: next.checkedAt }, "moderation provider healthy");
      }
      return healthState;
    } catch (error) {
      const next: ModerationHealthState = {
        result: "unhealthy",
        checkedAt: new Date().toISOString(),
        statusCode: null,
        error: error instanceof Error ? error.name : "unknown_error",
      };
      healthState = next;
      logger.error(
        { moderationProviderConfigured: true, checkedAt: next.checkedAt, error: next.error },
        "moderation provider health check failed"
      );
      return healthState;
    } finally {
      clearTimeout(timeout);
    }
  })();

  try {
    return await healthCheckInFlight;
  } finally {
    healthCheckInFlight = null;
  }
}

