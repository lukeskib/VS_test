import assert from "node:assert/strict";
import test from "node:test";
import type { Request, Response } from "express";
import { createRateLimiter } from "./rate-limit.js";

function createMockResponse() {
  const payload: { status?: number; body?: unknown; headers: Record<string, string> } = {
    headers: {},
  };
  const res = {
    setHeader(name: string, value: string) {
      payload.headers[name] = value;
      return res;
    },
    status(code: number) {
      payload.status = code;
      return res;
    },
    json(value: unknown) {
      payload.body = value;
      return res;
    },
  } as unknown as Response;
  return { res, payload };
}

test("rate limiter blocks when request count exceeds threshold", () => {
  const limiter = createRateLimiter(1, 60_000);
  const req = { ip: "127.0.0.1", path: "/api/v1/coach/message", headers: {} } as Request;
  const { res, payload } = createMockResponse();

  let nextCalls = 0;
  limiter(req, res, () => {
    nextCalls += 1;
  });
  limiter(req, res, () => {
    nextCalls += 1;
  });

  assert.equal(nextCalls, 1);
  assert.equal(payload.status, 429);
  assert.equal(typeof payload.headers["Retry-After"], "string");
});
