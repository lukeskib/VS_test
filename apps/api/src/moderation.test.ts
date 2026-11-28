import assert from "node:assert/strict";
import test from "node:test";
import { isCoachAvailable } from "./moderation.js";

test("require_provider availability requires configuration and healthy provider", () => {
  assert.equal(
    isCoachAvailable("require_provider", false, { result: "unknown", checkedAt: null, statusCode: null, error: null }),
    false
  );
  assert.equal(
    isCoachAvailable("require_provider", true, { result: "unknown", checkedAt: null, statusCode: null, error: null }),
    false
  );
  assert.equal(
    isCoachAvailable("require_provider", true, { result: "unhealthy", checkedAt: "2026-11-27T00:00:00.000Z", statusCode: 503, error: "HTTP 503" }),
    false
  );
  assert.equal(
    isCoachAvailable("require_provider", true, { result: "healthy", checkedAt: "2026-11-27T00:00:00.000Z", statusCode: 200, error: null }),
    true
  );
});

test("allow_fallback keeps coach available without a provider", () => {
  assert.equal(
    isCoachAvailable("allow_fallback", false, { result: "unknown", checkedAt: null, statusCode: null, error: null }),
    true
  );
});
