import type { LensMode } from "./types.js";
import { groundedPatternForTormentor } from "./vortex.js";

export interface CoachContext {
  lensMode: LensMode;
  activeNode: number;
  activeTormentor?: 10 | 11 | 12;
  message: string;
}

export interface CoachOutput {
  response: string;
  actions: string[];
  reframe: string;
}

export function generateCoachOutput(context: CoachContext): CoachOutput {
  const modePrefix =
    context.lensMode === "grounded"
      ? "Let's keep this practical and grounded."
      : `Today's field centers on Node ${context.activeNode}.`;
  const pattern = groundedPatternForTormentor(context.activeTormentor) ?? "Pattern: Overwhelm and uncertainty";
  const reframe =
    "Your feelings are valid, and this moment is data—not your identity. Choose one small aligned move now.";
  const actions = [
    "Take 60 seconds of slow breathing before your next decision.",
    "Write one sentence that challenges today's limiting story.",
    "Complete one concrete task that your future self would respect.",
  ];

  return {
    response: `${modePrefix} ${pattern}. ${reframe} Close the app after choosing one action and complete it in the physical world.`,
    actions,
    reframe,
  };
}
