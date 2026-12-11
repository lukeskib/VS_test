import assert from "node:assert/strict";
import { test } from "node:test";
import { createPasswordVerifier, verifyPassword } from "./crypto.js";

test("password verifier validates only the original password", async () => {
  const verifier = await createPasswordVerifier("correct-horse-battery");
  assert.notEqual(verifier.includes("correct-horse-battery"), true);
  assert.equal(await verifyPassword("correct-horse-battery", verifier), true);
  assert.equal(await verifyPassword("incorrect-password", verifier), false);
  assert.equal(await verifyPassword("correct-horse-battery", null), false);
});
