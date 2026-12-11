import assert from "node:assert/strict";
import { test } from "node:test";
import { isOriginAllowed } from "./cors.js";

test("CORS allows exact and project-scoped Vercel preview origins", () => {
  const patterns = [
    "https://vs-test-web.vercel.app",
    "https://vs-test-*-psiruks-projects.vercel.app",
  ];

  assert.equal(isOriginAllowed("https://vs-test-web.vercel.app", patterns), true);
  assert.equal(isOriginAllowed("https://vs-test-hduda3c2l-psiruks-projects.vercel.app", patterns), true);
  assert.equal(isOriginAllowed("https://another-project.vercel.app", patterns), false);
});
