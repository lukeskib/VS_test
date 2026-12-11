import assert from "node:assert/strict";
import { test } from "node:test";
import { parseEnvironment } from "./config.js";

test("deployment config names missing required variables", () => {
  assert.throws(
    () => parseEnvironment({ VERCEL: "1" }),
    /Missing required deployment environment variables: DATABASE_URL, APP_ENCRYPTION_KEY, CLIENT_ORIGIN/,
  );
});

test("deployment config accepts the required production variables", () => {
  const parsed = parseEnvironment({
    VERCEL: "1",
    NODE_ENV: "production",
    DATABASE_URL: "postgresql://user:password@db.example.com/app",
    APP_ENCRYPTION_KEY: "a-stable-production-key-at-least-32-characters",
    CLIENT_ORIGIN: "https://app.example.com",
  });

  assert.equal(parsed.CLIENT_ORIGIN, "https://app.example.com");
  assert.equal(parsed.V1_1_FEATURES_ENABLED, false);
});

test("deployment config upgrades Neon sslmode to verify-full", () => {
  const parsed = parseEnvironment({
    VERCEL: "1",
    DATABASE_URL: "postgresql://user:password@db.example.com/app?sslmode=require",
    APP_ENCRYPTION_KEY: "a-stable-production-key-at-least-32-characters",
    CLIENT_ORIGIN: "https://app.example.com",
  });

  assert.match(parsed.DATABASE_URL, /sslmode=verify-full/);
});

test("deployment config rejects localhost database URLs", () => {
  assert.throws(
    () => parseEnvironment({
      VERCEL: "1",
      DATABASE_URL: "postgresql://user:password@localhost:5432/app",
      APP_ENCRYPTION_KEY: "a-stable-production-key-at-least-32-characters",
      CLIENT_ORIGIN: "https://app.example.com",
    }),
    /cloud-accessible database host/,
  );
});
