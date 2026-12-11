type JsonSchema = {
  type: "object";
  properties: Record<string, unknown>;
  required?: string[];
};

export type ChatCompletionTool = {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: JsonSchema;
  };
};

export const AGENT_TOOLS: ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "get_user_field_and_context",
      description:
        "Fetches current field context: active Node/Tormentor, lens_mode, progression_state, active cohort chamber, and memory themes.",
      parameters: { type: "object", properties: {}, required: [] },
    },
  },
  {
    type: "function",
    function: {
      name: "log_daily_checkin",
      description: "Records the user's daily emotional state and energy.",
      parameters: {
        type: "object",
        properties: {
          mood_label: { type: "string" },
          energy_level: { type: "integer", minimum: 1, maximum: 10 },
          emotional_intensity: { type: "integer", minimum: 1, maximum: 10 },
          daily_reading_summary: { type: "string" },
        },
        required: ["mood_label", "energy_level", "emotional_intensity"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "save_belief_reframe",
      description: "Saves a completed belief-reframing session.",
      parameters: {
        type: "object",
        properties: {
          energy_log_id: { type: "string" },
          limiting_belief: { type: "string" },
          counter_evidence: { type: "string" },
          reframed_truth: { type: "string" },
          identity_statement: { type: "string" },
        },
        required: ["limiting_belief", "reframed_truth", "identity_statement"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "create_sovereign_actions",
      description: "Creates 1 to 3 concrete actions for today.",
      parameters: {
        type: "object",
        properties: {
          energy_log_id: { type: "string" },
          actions: {
            type: "array",
            minItems: 1,
            maxItems: 3,
            items: { type: "string" },
          },
        },
        required: ["actions"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "trigger_guided_ritual",
      description: "Signals the client UI to open a guided ritual card.",
      parameters: {
        type: "object",
        properties: {
          ritual_type: {
            type: "string",
            enum: ["worst_case_best_case_reset", "grounding_breath_60s", "friction_recovery"],
          },
          focus_intention: { type: "string" },
        },
        required: ["ritual_type", "focus_intention"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "update_memory_theme",
      description: "Stores recurring themes when memory_opt_in is enabled.",
      parameters: {
        type: "object",
        properties: {
          theme_category: { type: "string", enum: ["trigger", "belief", "goal", "breakthrough"] },
          summary: { type: "string" },
        },
        required: ["theme_category", "summary"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "browse_constellation_vault",
      description: "Lists approved vault cards for a given active node.",
      parameters: {
        type: "object",
        properties: {
          active_node: { type: "integer", minimum: 1, maximum: 9 },
        },
        required: ["active_node"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "unlock_vault_transmission",
      description: "Spends 1 Star to unlock a specific vault transmission card.",
      parameters: {
        type: "object",
        properties: {
          vault_card_id: { type: "string" },
        },
        required: ["vault_card_id"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "draft_vault_transmission",
      description: "Builds an anonymized publish preview from belief map and action.",
      parameters: {
        type: "object",
        properties: {
          belief_map_id: { type: "string" },
          sovereign_action_id: { type: "string" },
        },
        required: ["belief_map_id", "sovereign_action_id"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "trigger_crisis_escalation",
      description: "Critical safety tool for distress/crisis escalation.",
      parameters: {
        type: "object",
        properties: {
          severity: { type: "string", enum: ["tier_1_distress", "tier_2_crisis"] },
          reason: { type: "string" },
        },
        required: ["severity", "reason"],
      },
    },
  },
];
