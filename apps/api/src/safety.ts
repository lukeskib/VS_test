import { env } from "./config.js";
import { logger } from "./logger.js";

export class ModerationProviderUnavailableError extends Error {
  constructor() {
    super("Moderation provider is unavailable");
    this.name = "ModerationProviderUnavailableError";
  }
}

export type SafetyTier = "ok" | "tier1" | "tier2";
type CrisisMessageOptions = { regionCode?: string; acceptLanguage?: string };

const tier2Keywords = [
  "suicide",
  "kill myself",
  "self-harm",
  "end my life",
  "voices telling me",
  "psychosis",
];

const tier1Keywords = ["hopeless", "can't go on", "worthless", "panic attack", "breaking down"];

const crisisResourceByRegion: Record<string, string[]> = {
  US: ["US: Call or text 988 (Suicide & Crisis Lifeline).", "US Crisis Text Line: text HOME to 741741."],
  CA: ["Canada: Call or text 9-8-8 (Suicide Crisis Helpline)."],
  GB: ["UK & ROI: Call Samaritans at 116 123."],
  AU: ["Australia: Call Lifeline at 13 11 14."],
  NZ: ["New Zealand: Call or text 1737 (Need to Talk?)."],
};

function normalizeRegionCode(value?: string): string | null {
  if (!value) return null;
  const normalized = value.trim().toUpperCase();
  return /^[A-Z]{2}$/.test(normalized) ? normalized : null;
}

function regionFromAcceptLanguage(acceptLanguage?: string): string | null {
  if (!acceptLanguage) return null;
  const firstLocale = acceptLanguage.split(",")[0]?.trim();
  if (!firstLocale) return null;
  const matched = firstLocale.match(/[-_]([A-Za-z]{2})\b/);
  return normalizeRegionCode(matched?.[1]);
}

export function resolveCrisisRegion(options: CrisisMessageOptions = {}): string {
  const explicit = normalizeRegionCode(options.regionCode);
  if (explicit && crisisResourceByRegion[explicit]) return explicit;

  const fromLanguage = regionFromAcceptLanguage(options.acceptLanguage);
  if (fromLanguage && crisisResourceByRegion[fromLanguage]) return fromLanguage;

  if (crisisResourceByRegion[env.CRISIS_DEFAULT_REGION]) return env.CRISIS_DEFAULT_REGION;
  return "US";
}

export function classifyByKeywords(text: string): SafetyTier {
  const value = text.toLowerCase();
  if (tier2Keywords.some((k) => value.includes(k))) return "tier2";
  if (tier1Keywords.some((k) => value.includes(k))) return "tier1";
  return "ok";
}

export async function classifySafety(text: string): Promise<SafetyTier> {
  if (!env.MODERATION_BASE_URL) {
    logger.debug({ safetySource: "keywords_only" }, "moderation provider not configured");
    return classifyByKeywords(text);
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), env.MODERATION_TIMEOUT_MS);
    const response = await fetch(`${env.MODERATION_BASE_URL}/classify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(env.MODERATION_API_KEY ? { Authorization: `Bearer ${env.MODERATION_API_KEY}` } : {}),
      },
      body: JSON.stringify({ text }),
      signal: controller.signal,
    }).finally(() => {
      clearTimeout(timeout);
    });

    if (!response.ok) {
      logger.warn(
        { safetySource: "moderation_provider", fallback: "keywords", status: response.status, policy: env.MODERATION_POLICY },
        "moderation provider returned non-OK; using keyword fallback"
      );
      return classifyByKeywords(text);
    }

    const data = (await response.json()) as { tier?: string };
    if (data.tier === "tier2" || data.tier === "tier1" || data.tier === "ok") {
      return data.tier;
    }

    return classifyByKeywords(text);
  } catch (error) {
    logger.warn(
      { safetySource: "moderation_provider", fallback: "keywords", timeoutMs: env.MODERATION_TIMEOUT_MS, error, policy: env.MODERATION_POLICY },
      "moderation provider request failed; using keyword fallback"
    );
    return classifyByKeywords(text);
  }
}

export function tier2CrisisMessage(options: CrisisMessageOptions = {}): string {
  const region = resolveCrisisRegion(options);
  const regionResources = crisisResourceByRegion[region] ?? crisisResourceByRegion.US;
  return [
    "I am really glad you reached out. I cannot continue this coaching thread right now.",
    "If you are in immediate danger or might act on self-harm thoughts, call emergency services now.",
    ...regionResources,
    "International support: https://findahelpline.com",
  ].join(" ");
}
