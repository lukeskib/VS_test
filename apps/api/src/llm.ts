import { env } from "./config.js";
import type { LensMode } from "./types.js";
import { AGENT_TOOLS } from "./agent/tools.js";

interface LlmContext {
  lensMode: LensMode;
  activeNode: number;
  activeTormentor?: 10 | 11 | 12;
  message: string;
}

interface LlmActionOutput {
  response: string;
  actions: string[];
  reframe: string;
}

type ToolExecutor = (toolName: string, args: Record<string, unknown>) => Promise<Record<string, unknown>>;

const systemPrompt = `You are the Transformation Coach for a metaphysical wellness app.
You are warm, grounded, and non-diagnostic.
Never validate delusions, grandiosity, or control over others.
Never blame people for trauma or harm.
End sessions with 1-3 concrete offline actions.
Return JSON only with keys: response, actions, reframe.`;

function fallbackOutput(context: LlmContext): LlmActionOutput {
  const response =
    context.lensMode === "grounded"
      ? "Let's ground this into one practical shift. Your feelings are valid, and this pattern is not your identity."
      : `Node ${context.activeNode} is active. Use this as a mirror for disciplined action, not fate.`;

  return {
    response: `${response} Close the app and complete one sovereign action now.`,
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
  const messages: Array<Record<string, unknown>> = [
    { role: "system", content: systemPrompt },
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

  try {
    for (let turn = 0; turn < 4; turn += 1) {
      const body = {
        model: env.LLM_MODEL,
        messages,
        tools: AGENT_TOOLS,
        response_format: {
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
      };

      const res = await fetch(`${env.LLM_BASE_URL}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${env.LLM_API_KEY}`,
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) return fallbackOutput(context);

      const data = (await res.json()) as {
        choices?: Array<{
          message?: {
            content?: string;
            tool_calls?: Array<{
              id?: string;
              type?: string;
              function?: { name?: string; arguments?: string };
            }>;
          };
        }>;
      };

      const message = data.choices?.[0]?.message;
      const toolCalls = message?.tool_calls ?? [];
      if (toolCalls.length > 0) {
        if (!executeTool) return fallbackOutput(context);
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
          messages.push({
            role: "tool",
            tool_call_id: toolCall.id,
            name: toolCall.function.name,
            content: JSON.stringify(result),
          });
        }
        continue;
      }

      const content = message?.content;
      if (!content) return fallbackOutput(context);

      const parsed = JSON.parse(content) as LlmActionOutput;
      if (!parsed.response || !Array.isArray(parsed.actions) || parsed.actions.length === 0) {
        return fallbackOutput(context);
      }
      return {
        response: parsed.response,
        actions: parsed.actions.slice(0, 3),
        reframe: parsed.reframe ?? "Choose one aligned action now.",
      };
    }

    return fallbackOutput(context);
  } catch {
    return fallbackOutput(context);
  }
}
