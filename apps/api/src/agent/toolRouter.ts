import type { Pool } from "pg";
import { anonymizeForVault } from "../services/vault-anonymizer.js";
import { spendStarForUnlock } from "../services/star-ledger-service.js";
import { computeVortexField } from "../services/vortex-engine.js";

export interface ToolExecutionContext {
  userId: string;
  db: Pool;
}

function readString(args: Record<string, unknown>, key: string, required = true): string | null {
  const value = args[key];
  if (typeof value === "string" && value.trim().length > 0) return value;
  if (required) throw new Error(`Missing required argument: ${key}`);
  return null;
}

function readNumber(args: Record<string, unknown>, key: string, required = true): number | null {
  const value = args[key];
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (required) throw new Error(`Missing required argument: ${key}`);
  return null;
}

function readStringArray(args: Record<string, unknown>, key: string): string[] {
  const value = args[key];
  if (!Array.isArray(value)) throw new Error(`Missing required argument: ${key}`);
  const items = value.filter((v): v is string => typeof v === "string").map((v) => v.trim()).filter(Boolean);
  if (items.length === 0) throw new Error(`Missing required argument: ${key}`);
  return items;
}

export async function executeAgentTool(
  toolName: string,
  args: Record<string, unknown>,
  ctx: ToolExecutionContext
): Promise<Record<string, unknown>> {
  const { userId, db } = ctx;

  switch (toolName) {
    case "get_user_field_and_context": {
      const userRes = await db.query<{
        lens_mode: "grounded" | "esoteric";
        progression_state: string;
        birth_date_encrypted: Buffer | null;
        symbolic_seed: number | null;
        memory_opt_in: boolean;
      }>(
        `SELECT lens_mode, progression_state, birth_date_encrypted, symbolic_seed, memory_opt_in
         FROM users WHERE id = $1`,
        [userId]
      );
      const user = userRes.rows[0];
      if (!user) throw new Error("User not found");

      const field = computeVortexField(new Date(), user.birth_date_encrypted, user.symbolic_seed);
      let memories: Array<{ theme_category: string; summary: string }> = [];
      if (user.memory_opt_in) {
        const memRes = await db.query<{ theme_category: string; summary: string }>(
          `SELECT theme_category, summary
           FROM memory_themes
           WHERE user_id = $1 AND active = TRUE
           ORDER BY updated_at DESC
           LIMIT 8`,
          [userId]
        );
        memories = memRes.rows;
      }

      const cohortRes = await db.query<{
        name: string;
        chamber_number: number;
        threshold_goal: string;
        star_balance: number;
      }>(
        `SELECT c.name, cm.chamber_number, cm.threshold_goal, COALESCE(SUM(sl.delta), 0)::int AS star_balance
         FROM cohort_memberships cm
         JOIN cohorts c ON c.id = cm.cohort_id
         LEFT JOIN star_ledger sl ON sl.user_id = cm.user_id AND (sl.cohort_id = cm.cohort_id OR sl.cohort_id IS NULL)
         WHERE cm.user_id = $1 AND c.status = 'active'
         GROUP BY c.name, cm.chamber_number, cm.threshold_goal
         LIMIT 1`,
        [userId]
      );

      return {
        lens_mode: user.lens_mode,
        progression_state: user.progression_state,
        vortex_field: field,
        memory_opt_in: user.memory_opt_in,
        memories,
        active_cohort: cohortRes.rows[0] ?? null,
      };
    }

    case "log_daily_checkin": {
      const moodLabel = readString(args, "mood_label");
      const energyLevel = readNumber(args, "energy_level");
      const emotionalIntensity = readNumber(args, "emotional_intensity");
      const summary = readString(args, "daily_reading_summary", false);

      const res = await db.query<{ id: string; log_date: string }>(
        `INSERT INTO energy_logs (user_id, mood_label, energy_level, emotional_intensity, daily_reading_summary)
         VALUES ($1, $2, $3, $4, $5) RETURNING id, log_date::text`,
        [userId, moodLabel, energyLevel, emotionalIntensity, summary]
      );
      return { status: "logged", energy_log_id: res.rows[0].id, log_date: res.rows[0].log_date };
    }

    case "save_belief_reframe": {
      const res = await db.query<{ id: string }>(
        `INSERT INTO belief_maps (user_id, energy_log_id, limiting_belief, counter_evidence, reframed_truth, identity_statement)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id`,
        [
          userId,
          readString(args, "energy_log_id", false),
          readString(args, "limiting_belief"),
          readString(args, "counter_evidence", false),
          readString(args, "reframed_truth"),
          readString(args, "identity_statement"),
        ]
      );
      return { status: "saved", belief_map_id: res.rows[0].id };
    }

    case "create_sovereign_actions": {
      const actions = readStringArray(args, "actions").slice(0, 3);
      const energyLogId = readString(args, "energy_log_id", false);
      const actionIds: string[] = [];

      for (const actionText of actions) {
        const inserted = await db.query<{ id: string }>(
          `INSERT INTO sovereign_actions (user_id, energy_log_id, action_text)
           VALUES ($1, $2, $3)
           RETURNING id`,
          [userId, energyLogId, actionText]
        );
        actionIds.push(inserted.rows[0].id);
      }

      return { status: "created", action_ids: actionIds };
    }

    case "trigger_guided_ritual": {
      return {
        ui_action: "OPEN_RITUAL_CARD",
        ritual_type: readString(args, "ritual_type"),
        focus_intention: readString(args, "focus_intention"),
      };
    }

    case "update_memory_theme": {
      const optInRes = await db.query<{ memory_opt_in: boolean }>(
        `SELECT memory_opt_in FROM users WHERE id = $1`,
        [userId]
      );
      if (!optInRes.rows[0]?.memory_opt_in) {
        return { status: "skipped", reason: "User has not opted into Transformational Memory." };
      }
      const saved = await db.query<{ id: string }>(
        `INSERT INTO memory_themes (user_id, theme_category, summary)
         VALUES ($1, $2, $3)
         RETURNING id`,
        [userId, readString(args, "theme_category"), readString(args, "summary")]
      );
      return { status: "saved", memory_id: saved.rows[0].id };
    }

    case "browse_constellation_vault": {
      const activeNode = readNumber(args, "active_node");
      const res = await db.query<{
        id: string;
        active_node: number;
        active_tormentor: number | null;
        unlock_count: number;
        is_unlocked: boolean;
        anonymized_fear: string | null;
        reframe_statement: string | null;
        action_taken: string | null;
      }>(
        `SELECT cv.id, cv.active_node, cv.active_tormentor, cv.unlock_count,
                (vu.id IS NOT NULL) AS is_unlocked,
                CASE WHEN vu.id IS NOT NULL THEN cv.anonymized_fear ELSE NULL END AS anonymized_fear,
                CASE WHEN vu.id IS NOT NULL THEN cv.reframe_statement ELSE NULL END AS reframe_statement,
                CASE WHEN vu.id IS NOT NULL THEN cv.action_taken ELSE NULL END AS action_taken
         FROM constellation_vault cv
         LEFT JOIN vault_unlocks vu ON vu.vault_card_id = cv.id AND vu.user_id = $1
         WHERE cv.active_node = $2 AND cv.is_approved = TRUE
         ORDER BY cv.unlock_count DESC
         LIMIT 10`,
        [userId, activeNode]
      );
      return { cards: res.rows };
    }

    case "unlock_vault_transmission":
      return spendStarForUnlock(db, userId, readString(args, "vault_card_id") as string);

    case "draft_vault_transmission": {
      const preview = await anonymizeForVault(
        db,
        userId,
        readString(args, "belief_map_id") as string,
        readString(args, "sovereign_action_id") as string
      );
      return { ui_action: "OPEN_PUBLISH_PREVIEW_MODAL", preview };
    }

    case "trigger_crisis_escalation":
      return {
        ui_action: "HALT_COACH_SHOW_CRISIS_CARD",
        severity: readString(args, "severity"),
        resources: {
          us_primary: "Call or text 988 (Suicide & Crisis Lifeline) or text HOME to 741741.",
          international: "https://findahelpline.com",
        },
      };

    default:
      throw new Error(`Unknown agent tool: ${toolName}`);
  }
}
