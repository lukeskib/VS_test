import { clearSession, getSessionToken } from "./session";
import { getApiConfigurationError, resolveApiBaseUrl } from "./api-base";

const RUNTIME_LOCATION = typeof window !== "undefined" ? window.location : undefined;
const API_BASE = resolveApiBaseUrl(import.meta.env.VITE_API_BASE_URL, RUNTIME_LOCATION);
export const API_CONFIGURATION_ERROR = getApiConfigurationError(
  import.meta.env.VITE_API_BASE_URL,
  RUNTIME_LOCATION,
  !import.meta.env.DEV,
);

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
    public readonly reason?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (API_CONFIGURATION_ERROR) {
    throw new ApiError(API_CONFIGURATION_ERROR, 0, "API_CONFIGURATION_ERROR");
  }

  const sessionToken = getSessionToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {}),
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    if (res.status === 401) {
      clearSession();
      if (typeof window !== "undefined" && !window.location.pathname.startsWith("/onboarding")) {
        window.location.assign("/onboarding?reason=session-expired");
      }
      throw new ApiError("Session expired. Please sign in again.", res.status);
    }
    const body = await res.text();
    if (body) {
      try {
        const parsed = JSON.parse(body) as { error?: string; code?: string; reason?: string };
        if (parsed.error) {
          throw new ApiError(parsed.error, res.status, parsed.code, parsed.reason);
        }
      } catch (error) {
        if (error instanceof ApiError) throw error;
        throw new ApiError(body, res.status);
      }
    }
    throw new ApiError("Request failed", res.status);
  }
  if (res.status === 204) return {} as T;
  return res.json() as Promise<T>;
}

export const api = {
  onboarding: (payload: unknown) =>
    request<{ userId: string; sessionToken: string }>("/onboarding", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload: { email: string; password: string }) =>
    request<{ userId: string; sessionToken: string; progressionState: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  devTestUser: () => request<{ userId: string; sessionToken: string; reused: boolean }>("/dev/test-user", { method: "POST" }),
  logout: () => request<void>("/auth/logout", { method: "POST" }),
  logoutAll: () => request<{ revokedSessions: number }>("/auth/logout-all", { method: "POST" }),
  refreshSession: () =>
    request<{ userId: string; sessionToken: string; expiresAt: string }>("/auth/refresh", { method: "POST" }),
  getSession: () => request<{ userId: string; expiresAt: string }>("/auth/session"),
  fieldToday: () => request(`/field/today`),
  checkin: (payload: unknown) => request("/checkins", { method: "POST", body: JSON.stringify(payload) }),
  coachMessage: (payload: unknown) => request("/coach/message", { method: "POST", body: JSON.stringify(payload) }),
  createManifestation: (payload: unknown) => request("/manifestations", { method: "POST", body: JSON.stringify(payload) }),
  listManifestations: () => request("/manifestations"),
  createMilestone: (payload: unknown) => request("/milestones", { method: "POST", body: JSON.stringify(payload) }),
  listMilestones: () => request("/milestones"),
  createSupportTicket: (payload: unknown) => request("/support/tickets", { method: "POST", body: JSON.stringify(payload) }),
  listSupportTickets: () => request("/support/tickets"),
  createOpsCheck: (payload: unknown) => request("/ops/checks", { method: "POST", body: JSON.stringify(payload) }),
  listOpsChecks: (windowDays = 90) => request(`/ops/checks?windowDays=${windowDays}`),
  listOpsCadenceAlerts: (query: { checkWindowDays?: number; followupThresholdDays?: number; betaWindowDays?: number } = {}) => {
    const params = new URLSearchParams();
    if (query.checkWindowDays != null) params.set("checkWindowDays", String(query.checkWindowDays));
    if (query.followupThresholdDays != null) params.set("followupThresholdDays", String(query.followupThresholdDays));
    if (query.betaWindowDays != null) params.set("betaWindowDays", String(query.betaWindowDays));
    const suffix = params.toString();
    return request(`/ops/cadence-alerts${suffix ? `?${suffix}` : ""}`);
  },
  createBetaOpsReview: (payload: unknown) => request("/beta-ops/reviews", { method: "POST", body: JSON.stringify(payload) }),
  listBetaOpsReviews: (windowDays = 90) => request(`/beta-ops/reviews?windowDays=${windowDays}`),
  createLaunchReadinessGate: (payload: unknown) =>
    request("/launch-readiness/gates", { method: "POST", body: JSON.stringify(payload) }),
  listLaunchReadinessGates: (windowDays = 180) => request(`/launch-readiness/gates?windowDays=${windowDays}`),
  launchReadinessSummary: (windowDays = 180) => request(`/launch-readiness/summary?windowDays=${windowDays}`),
  getActiveCohort: () => request(`/cohorts/active`),
  browseVaultCards: (activeNode: number) => request(`/vault/cards?activeNode=${activeNode}`),
  browseVaultCardsFlexible: (activeNode?: number) =>
    request(`/vault/cards${typeof activeNode === "number" ? `?activeNode=${activeNode}` : ""}`),
  unlockVaultCard: (vaultCardId: string) =>
    request(`/vault/unlock`, { method: "POST", body: JSON.stringify({ vaultCardId }) }),
  draftVaultTransmission: (payload: { beliefMapId: string; sovereignActionId: string }) =>
    request(`/vault/draft`, { method: "POST", body: JSON.stringify(payload) }),
  publishVaultTransmission: (payload: {
    beliefMapId: string;
    sovereignActionId: string;
    activeNode: number;
    activeTormentor?: number;
    cohortId?: string;
    approveNow?: boolean;
  }) => request(`/vault/publish`, { method: "POST", body: JSON.stringify(payload) }),
  listActions: () => request(`/actions`),
  updateAction: (actionId: string, status: "pending" | "completed" | "skipped") =>
    request(`/actions/${actionId}`, { method: "PATCH", body: JSON.stringify({ status }) }),
  weeklyReview: () => request(`/reviews/weekly`),
  analyticsSummary: (windowDays = 30) => request(`/analytics/summary?windowDays=${windowDays}`),
  listRitualLibrary: () => request("/rituals/library"),
  startRitual: (ritualKey: string, payload: { intent?: string } = {}) =>
    request(`/rituals/library/${ritualKey}/start`, { method: "POST", body: JSON.stringify(payload) }),
  getMemory: () => request(`/privacy/memory`),
  deleteMemoryTheme: (themeId: string) => request(`/privacy/memory/themes/${themeId}`, { method: "DELETE" }),
  updateMemorySettings: (payload: { memoryOptIn?: boolean; lensMode?: "grounded" | "esoteric" }) =>
    request(`/privacy/memory`, { method: "PATCH", body: JSON.stringify(payload) }),
  updateUserPreferences: (payload: Record<string, unknown>) =>
    request(`/users/preferences`, { method: "PATCH", body: JSON.stringify(payload) }),
  purgeMemory: () => request(`/privacy/memory`, { method: "DELETE" }),
  completeRitual: (payload: unknown) =>
    request("/rituals/complete", { method: "POST", body: JSON.stringify(payload) }),
};
