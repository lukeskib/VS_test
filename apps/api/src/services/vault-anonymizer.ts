import type { Pool } from "pg";

type VaultPreview = {
  active_node: number;
  active_tormentor: number | null;
  anonymized_fear: string;
  reframe_statement: string;
  action_taken: string;
};

function stripLikelyPii(value: string) {
  return value
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[redacted-email]")
    .replace(/\b\+?\d[\d\s().-]{7,}\b/g, "[redacted-phone]")
    .replace(/\b\d{1,5}\s+[A-Za-z0-9.'-]+\s(?:St|Street|Ave|Avenue|Rd|Road|Blvd|Lane|Ln|Dr|Drive)\b/gi, "[redacted-address]")
    .replace(/\s+/g, " ")
    .trim();
}

export async function anonymizeForVault(
  db: Pool,
  userId: string,
  beliefMapId: string,
  sovereignActionId: string
): Promise<VaultPreview> {
  const belief = await db.query<{
    limiting_belief: string;
    reframed_truth: string;
    energy_log_id: string | null;
  }>(
    `SELECT limiting_belief, reframed_truth, energy_log_id
     FROM belief_maps
     WHERE id = $1 AND user_id = $2
     LIMIT 1`,
    [beliefMapId, userId]
  );
  if (!belief.rows[0]) {
    throw new Error("Belief map not found");
  }

  const action = await db.query<{ action_text: string }>(
    `SELECT action_text
     FROM sovereign_actions
     WHERE id = $1 AND user_id = $2
     LIMIT 1`,
    [sovereignActionId, userId]
  );
  if (!action.rows[0]) {
    throw new Error("Sovereign action not found");
  }

  let activeNode = 1;
  let activeTormentor: number | null = null;
  if (belief.rows[0].energy_log_id) {
    const reading = await db.query<{ active_node: number; active_tormentor: number | null }>(
      `SELECT active_node, active_tormentor
       FROM energy_logs
       WHERE id = $1 AND user_id = $2
       LIMIT 1`,
      [belief.rows[0].energy_log_id, userId]
    );
    if (reading.rows[0]?.active_node) {
      activeNode = reading.rows[0].active_node;
      activeTormentor = reading.rows[0].active_tormentor;
    }
  }

  return {
    active_node: activeNode,
    active_tormentor: activeTormentor,
    anonymized_fear: stripLikelyPii(belief.rows[0].limiting_belief),
    reframe_statement: stripLikelyPii(belief.rows[0].reframed_truth),
    action_taken: stripLikelyPii(action.rows[0].action_text),
  };
}
