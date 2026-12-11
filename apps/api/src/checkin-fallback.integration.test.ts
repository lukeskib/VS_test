import assert from "node:assert/strict";
import { after, test } from "node:test";
import request from "supertest";
import { pool } from "./db.js";
import { app } from "./server.js";

process.env.PSIRUK_DISABLE_LISTEN = "1";

after(async () => {
  await pool.end();
});

test("check-in falls back to symbolic seed when encrypted birth date cannot be decrypted", async () => {
  const email = `checkin-fallback-${Date.now()}-${Math.floor(Math.random() * 10000)}@example.com`;
  let userId = "";

  try {
    const onboarding = await request(app).post("/api/v1/onboarding").send({
      email,
      password: "correct-horse-battery",
      lensMode: "grounded",
      memoryOptIn: false,
      disclaimerAccepted: true,
      birthDate: "1990-01-01",
    });

    assert.equal(onboarding.status, 201);
    userId = onboarding.body.userId as string;
    const bearer = `Bearer ${onboarding.body.sessionToken as string}`;

    await pool.query("UPDATE users SET birth_date_encrypted = $2 WHERE id = $1", [userId, Buffer.from("corrupted-payload", "utf8")]);

    const checkin = await request(app).post("/api/v1/checkins").set("Authorization", bearer).send({
      moodLabel: "fallback-checkin",
      energyLevel: 6,
      emotionalIntensity: 7,
    });

    assert.equal(checkin.status, 201);
    assert.equal(typeof checkin.body.checkinId, "string");
    assert.equal(typeof checkin.body.reading?.activeNode, "number");
  } finally {
    if (userId) {
      await pool.query("DELETE FROM users WHERE id = $1", [userId]);
    }
  }
});
