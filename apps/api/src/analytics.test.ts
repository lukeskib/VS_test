import assert from "node:assert/strict";
import test from "node:test";
import { buildWeeklyRecommendations, toIsoDay } from "./analytics.js";

test("buildWeeklyRecommendations returns trigger + tormentor-10 guidance", () => {
  const result = buildWeeklyRecommendations({
    topThemeCategory: "trigger",
    topTormentor: 10,
    actionCompletionRate: 0.25,
    topReframe: "I can pause and choose.",
  });

  assert.equal(result.focus, "Regulate first, then decide.");
  assert.equal(result.ritual, "Boundary + breath reset ritual");
  assert.equal(result.action, "Complete one pending sovereign action before opening a new coaching thread.");
  assert.equal(result.reframe, "I can pause and choose.");
});

test("buildWeeklyRecommendations uses safe defaults when no top data exists", () => {
  const result = buildWeeklyRecommendations({
    actionCompletionRate: 0.8,
  });

  assert.equal(result.focus, "Stabilize momentum with one completed sovereign action daily.");
  assert.equal(result.ritual, "Worst-case release / best-case embodiment ritual");
  assert.equal(result.action, "Maintain action cadence with one aligned completion per day.");
  assert.equal(result.reframe, "This emotion is information, not identity. I can choose aligned action now.");
});

test("toIsoDay normalizes date inputs", () => {
  assert.equal(toIsoDay("2026-11-27T17:12:55.277Z"), "2026-11-27");
  assert.equal(toIsoDay(new Date("2026-11-27T00:00:00.000Z")), "2026-11-27");
});
