import type { LensMode } from "./types.js";
import { AGENT_TOOLS } from "./agent/tools.js";
import { invokeLlm, LlmProviderError } from "./services/llmRouter.js";
import type { RouterMessage } from "./services/llmRouter.js";

interface LlmContext {
  lensMode: LensMode;
  activeNode: number;
  activeTormentor?: 10 | 11 | 12;
  message: string;
  history?: Array<{
    role: "user" | "assistant";
    content: string;
  }>;
}

interface LlmActionOutput {
  response: string;
  actions: string[];
  reframe: string;
  reply?: string;
  degradedDepth?: boolean;
  uiAction?: string;
  ritualType?: string;
  focusIntention?: string;
  beliefReframe?: {
    limiting_belief: string;
    reframed_truth: string;
    identity_statement: string;
  };
  crisis?: {
    severity: string;
    resources: {
      us_primary: string;
      international: string;
    };
  };
}

type ToolExecutor = (toolName: string, args: Record<string, unknown>) => Promise<Record<string, unknown>>;

type ParsedModelPayload = {
  response?: unknown;
  actions?: unknown;
  reframe?: unknown;
};

const systemPrompt = `You are the Transformation Coach for a metaphysical wellness app.
You are warm, grounded, and non-diagnostic.
Never validate delusions, grandiosity, or control over others.
Never blame people for trauma or harm.
End sessions with 1-3 concrete offline actions.
Return JSON only with keys: response, actions, reframe.`;

function fallbackOutput(): LlmActionOutput {
  return {
    response: "Take one slow breath. Name what feels most true right now, and we will choose one clear grounded action.",
    reply: "Take one slow breath. Name what feels most true right now, and we will choose one clear grounded action.",
    degradedDepth: true,
    actions: [
      "Take 60 seconds of breathing before your next decision.",
      "Write one sentence that challenges today's limiting story.",
      "Complete one small action your future self would respect.",
    ],
    reframe: "This emotion is information, not identity. I can choose aligned action now.",
  };
}

export async function generateCoachFromLlm(context: LlmContext): Promise<LlmActionOutput> {
  return generateCoachFromLlmWithTools(context);
}

export async function generateCoachFromLlmWithTools(
  context: LlmContext,
  executeTool?: ToolExecutor
): Promise<LlmActionOutput> {
  const messages: RouterMessage[] = [
    { role: "system", content: systemPrompt },
    ...(context.history ?? []).map((entry) => ({
      role: entry.role,
      content: entry.content,
    })),
    {
      role: "user",
      content: JSON.stringify({
        lensMode: context.lensMode,
        activeNode: context.activeNode,
        activeTormentor: context.activeTormentor,
        message: context.message,
      }),
    },
  ];

  let beliefReframe: LlmActionOutput["beliefReframe"] | undefined;
  let uiAction: string | undefined;
  let ritualType: string | undefined;
  let focusIntention: string | undefined;
  let crisis: LlmActionOutput["crisis"] | undefined;

  for (let turn = 0; turn < 4; turn += 1) {
    const data = await invokeLlm({
      tier: "fast",
      messages,
      tools: AGENT_TOOLS,
      responseFormat: {
        type: "json_schema",
        json_schema: {
          name: "coach_response",
          schema: {
            type: "object",
            properties: {
              response: { type: "string" },
              actions: { type: "array", items: { type: "string" }, minItems: 1, maxItems: 3 },
              reframe: { type: "string" },
            },
            required: ["response", "actions", "reframe"],
            additionalProperties: false,
          },
        },
      },
      temperature: 0.4,
    });

    const message = data.choices?.[0]?.message;
    const toolCalls = message?.tool_calls ?? [];
    if (toolCalls.length > 0) {
      if (!executeTool) {
        throw new LlmProviderError("LLM returned tool calls but no tool executor was provided");
      }

      messages.push({
        role: "assistant",
        content: message?.content ?? "",
        tool_calls: toolCalls,
      });

      for (const toolCall of toolCalls) {
        if (!toolCall.id || !toolCall.function?.name) continue;
        let parsedArgs: Record<string, unknown> = {};
        if (toolCall.function.arguments) {
          try {
            parsedArgs = JSON.parse(toolCall.function.arguments) as Record<string, unknown>;
          } catch {
            parsedArgs = {};
          }
        }

        const result = await executeTool(toolCall.function.name, parsedArgs);
        const nextUiAction = typeof result.ui_action === "string" ? result.ui_action : undefined;
        if (nextUiAction) {
          uiAction = nextUiAction;
          if (nextUiAction === "OPEN_RITUAL_CARD") {
            ritualType = typeof result.ritual_type === "string" ? result.ritual_type : undefined;
            focusIntention = typeof result.focus_intention === "string" ? result.focus_intention : undefined;
          }
          if (nextUiAction === "HALT_COACH_SHOW_CRISIS_CARD") {
            crisis = {
              severity: typeof result.severity === "string" ? result.severity : "tier_2_crisis",
              resources: {
                us_primary:
                  typeof (result.resources as Record<string, unknown> | undefined)?.us_primary === "string"
                    ? ((result.resources as Record<string, string>).us_primary)
                    : "Call or text 988 (Suicide & Crisis Lifeline) or text HOME to 741741.",
                international:
                  typeof (result.resources as Record<string, unknown> | undefined)?.international === "string"
                    ? ((result.resources as Record<string, string>).international)
                    : "https://findahelpline.com",
              },
            };
          }
        }

        if (toolCall.function.name === "save_belief_reframe") {
          const limitingBelief = typeof parsedArgs.limiting_belief === "string" ? parsedArgs.limiting_belief : "";
          const reframedTruth = typeof parsedArgs.reframed_truth === "string" ? parsedArgs.reframed_truth : "";
          const identityStatement = typeof parsedArgs.identity_statement === "string" ? parsedArgs.identity_statement : "";
          if (limitingBelief && reframedTruth && identityStatement) {
            beliefReframe = {
              limiting_belief: limitingBelief,
              reframed_truth: reframedTruth,
              identity_statement: identityStatement,
            };
          }
        }

        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          name: toolCall.function.name,
          content: JSON.stringify(result),
        });
      }
      continue;
    }

    const content = message?.content?.trim();
    if (!content) return fallbackOutput();

    let response = "";
    let actions: string[] = [];
    let reframe = "Choose one aligned action now.";

    try {
      const parsed = JSON.parse(content) as ParsedModelPayload;
      if (typeof parsed.response === "string") {
        response = parsed.response.trim();
      }
      if (Array.isArray(parsed.actions)) {
        actions = parsed.actions
          .filter((entry): entry is string => typeof entry === "string")
          .map((entry) => entry.trim())
          .filter(Boolean)
          .slice(0, 3);
      }
      if (typeof parsed.reframe === "string" && parsed.reframe.trim()) {
        reframe = parsed.reframe.trim();
      }
    } catch {
      response = content;
    }

    const resolvedResponse = response || content;
    if (!actions.length) {
      actions = fallbackOutput().actions;
    }

    return {
      response: resolvedResponse,
      reply: resolvedResponse,
      degradedDepth: false,
      actions,
      reframe,
      uiAction,
      ritualType,
      focusIntention,
      beliefReframe,
      crisis,
    };
  }

  return fallbackOutput();
}
