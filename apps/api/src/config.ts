import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import { z } from "zod";

const cwd = process.cwd();
const envLocalPath = path.join(cwd, ".env.local");
if (fs.existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath });
} else {
  dotenv.config();
}

const EnvSchema = z.object({
  PORT: z.coerce.number().default(8080),
  APP_ENCRYPTION_KEY: z
    .string()
    .min(32)
    .default("dev-only-key-change-me-32-bytes-minimum"),
  CLIENT_ORIGIN: z.string().default("http://localhost:5173"),
  DATABASE_URL: z.string().min(1).transform((value) => {
    const url = new URL(value);
    if (["require", "prefer", "verify-ca"].includes(url.searchParams.get("sslmode") ?? "")) {
      url.searchParams.set("sslmode", "verify-full");
    }
    return url.toString();
  }),
  LLM_BASE_URL: z.string().default("http://localhost:11434/v1"),
  LLM_API_KEY: z.string().default("ollama"),
  LLM_MODEL: z.string().default("llama3.1"),
  LLM_MODEL_FAST: z.string().optional(),
  LLM_MODEL_FRONTIER: z.string().optional(),
  MODERATION_BASE_URL: z.string().optional(),
  MODERATION_API_KEY: z.string().optional(),
  MODERATION_TIMEOUT_MS: z.coerce.number().int().min(250).max(10000).default(2500),
  MODERATION_POLICY: z.enum(["require_provider", "allow_fallback"]).default("allow_fallback"),
  MODERATION_HEALTH_URL: z.string().optional(),
  MODERATION_HEALTH_INTERVAL_MS: z.coerce.number().int().min(10_000).max(60 * 60 * 1000).default(300_000),
  CRISIS_DEFAULT_REGION: z
    .string()
    .regex(/^[A-Za-z]{2}$/)
    .default("US")
    .transform((value) => value.toUpperCase()),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).max(60 * 60 * 1000).default(60_000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().min(10).max(10_000).default(240),
  RATE_LIMIT_COACH_MAX_REQUESTS: z.coerce.number().int().min(3).max(2000).default(40),
  RATE_LIMIT_AUTH_MAX_REQUESTS: z.coerce.number().int().min(3).max(100).default(10),
  COACH_DAILY_SESSION_LIMIT: z.coerce.number().int().min(1).max(100).default(20),
  V1_1_FEATURES_ENABLED: z
    .string()
    .optional()
    .transform((value) => value === "1" || value?.toLowerCase() === "true"),
});

export function parseEnvironment(source: NodeJS.ProcessEnv = process.env) {
  const cloudRequired = ["DATABASE_URL", "APP_ENCRYPTION_KEY", "CLIENT_ORIGIN"] as const;
  if (source.VERCEL === "1" || source.NODE_ENV === "production") {
    const missing = cloudRequired.filter((name) => !source[name]?.trim());
    if (missing.length > 0) {
      throw new Error(`Missing required deployment environment variables: ${missing.join(", ")}.`);
    }

    try {
      const databaseUrl = new URL(source.DATABASE_URL as string);
      if (databaseUrl.protocol !== "postgres:" && databaseUrl.protocol !== "postgresql:") {
        throw new Error(`Expected a PostgreSQL DATABASE_URL, received protocol "${databaseUrl.protocol}".`);
      }
      if (["localhost", "127.0.0.1", "::1"].includes(databaseUrl.hostname)) {
        throw new Error("Production DATABASE_URL must reference a cloud-accessible database host, not localhost.");
      }
    } catch (error) {
      if (error instanceof Error && (
        error.message.startsWith("Expected a PostgreSQL") ||
        error.message.startsWith("Production DATABASE_URL")
      )) {
        throw error;
      }
      throw new Error("DATABASE_URL is not a valid PostgreSQL connection URL.");
    }
  }

  const parsed = EnvSchema.safeParse(source);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".") || "environment"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration: ${details}`);
  }
  return parsed.data;
}

export const env = parseEnvironment(process.env);
