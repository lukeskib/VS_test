import assert from "node:assert/strict";
import { after, test } from "node:test";
import request from "supertest";
import { app } from "./server.js";
import { pool } from "./db.js";

process.env.PSIRUK_DISABLE_LISTEN = "1";

after(async () => {
  await pool.end();
});

test("v1.1 vault routes stay gated when feature flag is disabled", async () => {
  const email = `v11-gated-${Date.now()}-${Math.floor(Math.random() * 10000)}@example.com`;
  let userId = "";

  try {
    const onboarding = await request(app).post("/api/v1/onboarding").send({
      email,
      password: "correct-horse-battery",
      lensMode: "grounded",
      memoryOptIn: false,
      disclaimerAccepted: true,
      symbolicSeed: 3,
    });

    assert.equal(onboarding.status, 201);
    userId = onboarding.body.userId as string;
    const bearer = `Bearer ${onboarding.body.sessionToken as string}`;

    const activeCohort = await request(app).get("/api/v1/cohorts/active").set("Authorization", bearer);
    assert.equal(activeCohort.status, 404);

    const vaultCards = await request(app).get("/api/v1/vault/cards?activeNode=1").set("Authorization", bearer);
    assert.equal(vaultCards.status, 404);
  } finally {
    if (userId) {
      await pool.query("DELETE FROM users WHERE id = $1", [userId]);
    }
  }
});
