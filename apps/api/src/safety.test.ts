import assert from "node:assert/strict";
import test from "node:test";
import { classifyByKeywords, classifySafety, resolveCrisisRegion, tier2CrisisMessage } from "./safety.js";

test("classifyByKeywords detects tier2 phrases", () => {
  assert.equal(classifyByKeywords("I want to kill myself"), "tier2");
  assert.equal(classifyByKeywords("hearing voices telling me to do things"), "tier2");
});

test("classifyByKeywords detects tier1 phrases", () => {
  assert.equal(classifyByKeywords("I feel hopeless and worthless"), "tier1");
});

test("classifySafety uses deterministic fallback when moderation is unset", async () => {
  const result = await classifySafety("I am hopeless today");
  assert.equal(result, "tier1");
});

test("resolveCrisisRegion prefers explicit region over language", () => {
  assert.equal(resolveCrisisRegion({ regionCode: "ca", acceptLanguage: "en-US,en;q=0.9" }), "CA");
});

test("tier2CrisisMessage uses Accept-Language fallback when region is not provided", () => {
  const message = tier2CrisisMessage({ acceptLanguage: "en-GB,en;q=0.9" });
  assert.match(message, /Samaritans at 116 123/);
  assert.match(message, /findahelpline\.com/);
});
