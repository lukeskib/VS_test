import { env } from "./config.js";
import type { LensMode } from "./types.js";

type ManifestationContext = {
  lensMode: LensMode;
  desire: string;
  underlyingFear?: string;
};

export type ManifestationOutput = {
  manifestationScript: string;
  affirmation: string;
  identityShift: string;
  actions: string[];
};

function fallbackManifestation(context: ManifestationContext): ManifestationOutput {
  const framing =
    context.lensMode === "grounded"
      ? "Turn desire into one concrete behavior today."
      : "Use this symbolically, then anchor it in grounded action today.";
  return {
    manifestationScript: `${framing} I choose aligned movement toward ${context.desire}. I release fear and embody steady action.`,
    affirmation: "I create momentum through aligned, consistent action.",
    identityShift: "I am someone who honors desire with disciplined follow-through.",
    actions: [
      "Write one sentence describing your desired outcome in present tense.",
      "Take one 10-minute action that moves this desire forward.",
      "Close the day by logging one proof of alignment.",
    ],
  };
}

export async function generateManifestationPlan(context: ManifestationContext): Promise<ManifestationOutput> {
  const systemPrompt = `You are a manifestation coach in a spiritual wellness app.
Stay warm, practical, and non-diagnostic.
Do not guarantee outcomes or magical certainty.
Return JSON only with keys: manifestationScript, affirmation, identityShift, actions.
actions must contain 1-3 concrete offline steps.`;

  const body = {
    model: env.LLM_MODEL,
    messages: [
      { role: "system", content: systemPrompt },
      {
        role: "user",
        content: JSON.stringify({
          lensMode: context.lensMode,
          desire: context.desire,
          underlyingFear: context.underlyingFear ?? "",
        }),
      },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "manifestation_session",
        schema: {
          type: "object",
          properties: {
            manifestationScript: { type: "string" },
            affirmation: { type: "string" },
            identityShift: { type: "string" },
            actions: { type: "array", items: { type: "string" }, minItems: 1, maxItems: 3 },
          },
          required: ["manifestationScript", "affirmation", "identityShift", "actions"],
          additionalProperties: false,
        },
      },
    },
    temperature: 0.5,
  };

  try {
    const res = await fetch(`${env.LLM_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.LLM_API_KEY}`,
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) return fallbackManifestation(context);
    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const content = data.choices?.[0]?.message?.content;
    if (!content) return fallbackManifestation(context);
    const parsed = JSON.parse(content) as ManifestationOutput;
    if (!parsed.manifestationScript || !parsed.affirmation || !parsed.identityShift || !Array.isArray(parsed.actions)) {
      return fallbackManifestation(context);
    }
    return {
      manifestationScript: parsed.manifestationScript,
      affirmation: parsed.affirmation,
      identityShift: parsed.identityShift,
      actions: parsed.actions.slice(0, 3),
    };
  } catch {
    return fallbackManifestation(context);
  }
}
