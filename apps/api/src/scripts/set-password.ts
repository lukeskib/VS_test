import { z } from "zod";
import { createPasswordVerifier } from "../crypto.js";
import { pool } from "../db.js";

const ResetSchema = z.object({
  RESET_EMAIL: z.string().email(),
  RESET_PASSWORD: z.string().min(10).max(128),
});

async function run() {
  const parsed = ResetSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error("Set RESET_EMAIL and a RESET_PASSWORD of at least 10 characters.");
  }

  const verifier = await createPasswordVerifier(parsed.data.RESET_PASSWORD);
  const result = await pool.query<{ id: string }>(
    `UPDATE users
     SET password_verifier = $1, password_updated_at = NOW()
     WHERE email = $2
     RETURNING id`,
    [verifier, parsed.data.RESET_EMAIL]
  );

  if (!result.rows[0]) {
    throw new Error("No user exists for RESET_EMAIL.");
  }

  console.log(`Password verifier updated for ${parsed.data.RESET_EMAIL}.`);
}

run()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Password reset failed.");
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
