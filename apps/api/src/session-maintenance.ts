import { pool } from "./db.js";

export async function purgeExpiredSessions() {
  const result = await pool.query("DELETE FROM auth_sessions WHERE expires_at <= NOW()");
  return result.rowCount ?? 0;
}
