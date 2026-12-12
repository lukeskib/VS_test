import { env } from "../config.js";
import type { ChatCompletionTool } from "../agent/tools.js";

export type ModelTier = "fast" | "frontier";

export type RouterMessage = {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  tool_calls?: Array<{
    id?: string;
    type?: string;
    function?: {
      name?: string;
      arguments?: string;
    };
  }>;
  tool_call_id?: string;
  name?: string;
};

type RouterResponse = {
  choices?: Array<{
    message?: {
      content?: string | null;
      tool_calls?: Array<{
        id?: string;
        type?: string;
        function?: {
          name?: string;
          arguments?: string;
        };
      }>;
    };
  }>;
};

export class LlmProviderError extends Error {
  constructor(
    message: string,
    public readonly statusCode?: number,
    public readonly responseBody?: string,
  ) {
    super(message);
    this.name = "LlmProviderError";
  }
}

function resolveModel(tier: ModelTier): string {
  if (tier === "frontier") {
    return env.LLM_MODEL_FRONTIER || env.LLM_MODEL;
  }
  return env.LLM_MODEL_FAST || env.LLM_MODEL;
}

export async function invokeLlm(params: {
  tier: ModelTier;
  messages: RouterMessage[];
  tools?: ChatCompletionTool[];
  temperature?: number;
  responseFormat?: Record<string, unknown>;
}): Promise<RouterResponse> {
  const requestProvider = async (responseFormat?: Record<string, unknown>): Promise<Response> => {
    try {
      return await fetch(`${env.LLM_BASE_URL.replace(/\/$/, "")}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${env.LLM_API_KEY}`,
        },
        body: JSON.stringify({
          model: resolveModel(params.tier),
          messages: params.messages,
          tools: params.tools,
          tool_choice: params.tools ? "auto" : undefined,
          temperature: params.temperature ?? 0.6,
          response_format: responseFormat,
        }),
      });
    } catch (error) {
      throw new LlmProviderError(
        error instanceof Error ? `LLM provider unreachable: ${error.message}` : "LLM provider unreachable",
      );
    }
  };

  let response = await requestProvider(params.responseFormat);
  if (params.responseFormat && params.tools && (response.status === 400 || response.status === 422)) {
    response = await requestProvider();
  }

  if (!response.ok) {
    let responseBody: string | undefined;
    try {
      responseBody = await response.text();
    } catch {
      responseBody = undefined;
    }
    throw new LlmProviderError(
      `LLM provider request failed with status ${response.status}`,
      response.status,
      responseBody,
    );
  }

  try {
    return (await response.json()) as RouterResponse;
  } catch {
    throw new LlmProviderError("LLM provider returned non-JSON response");
  }
}
