export type ReflectionContext = {
  thresholdAnswers: string[];
  calibrationTormentorName: string;
  activeTormentor?: number;
  groundedPattern?: string;
  coachInput?: string;
  ritualCategoryFields: {
    releasePrompt: string;
    releaseMethod: string;
    transmutationIntent: string;
    metaphysicalCounterpart: string;
  };
};

export type ComposedReflection = {
  patternSummary: string;
  whyItMattersNow: string;
  transmutationReframe: string;
  actionCue: string;
  deepCoachInvocation: string;
};

function firstOrFallback(values: string[], fallback: string) {
  const first = values.find((value) => value.trim().length > 0);
  return first ?? fallback;
}

export function composeReflection(context: ReflectionContext): ComposedReflection {
  const thresholdAnchor = firstOrFallback(context.thresholdAnswers, "the threshold sequence");
  const groundedPattern = context.groundedPattern ?? "Pattern: Adaptive pressure response";
  const tormentorAnchor = context.activeTormentor != null
    ? `tormentor ${context.activeTormentor}`
    : context.calibrationTormentorName;
  const coachAnchor = context.coachInput?.trim()
    ? `Your current question is: "${context.coachInput.trim()}".`
    : "You are entering coach mode with open curiosity.";

  const patternSummary = `You are currently tracking ${tormentorAnchor}, with threshold anchor "${thresholdAnchor}" and ${groundedPattern.toLowerCase()}.`;
  const whyItMattersNow = `This matters now because the pattern is shaping your immediate decisions and energy availability.`;
  const transmutationReframe = `Reframe: transmute "${context.ritualCategoryFields.releasePrompt}" through ${context.ritualCategoryFields.releaseMethod} into ${context.ritualCategoryFields.transmutationIntent}.`;
  const actionCue = `Action cue: take one concrete move as your ${context.ritualCategoryFields.metaphysicalCounterpart} within the next focused block.`;

  const deepCoachInvocation = [
    "Coach invocation:",
    `Symbolic lens -> ${tormentorAnchor}, threshold symbols: ${context.thresholdAnswers.join(" | ") || "none"}.`,
    `Grounded lens -> ${groundedPattern}.`,
    `Transmutation vector -> release "${context.ritualCategoryFields.releasePrompt}" via ${context.ritualCategoryFields.releaseMethod}, embody ${context.ritualCategoryFields.metaphysicalCounterpart}, act with ${context.ritualCategoryFields.transmutationIntent}.`,
    coachAnchor,
    "Respond with both symbolic meaning and one practical grounded move.",
  ].join(" ");

  return {
    patternSummary,
    whyItMattersNow,
    transmutationReframe,
    actionCue,
    deepCoachInvocation,
  };
}
