import { describe, expect, it } from "vitest";
import { composeReflection } from "./reflection-composer";

describe("composeReflection", () => {
  it("returns concise reflection sections with action cue", () => {
    const result = composeReflection({
      thresholdAnswers: ["Surging and charged", "Future catastrophe projections"],
      calibrationTormentorName: "Doubt",
      activeTormentor: 11,
      groundedPattern: "Pattern: Unstructured Urgency",
      ritualCategoryFields: {
        releasePrompt: "I need certainty before action",
        releaseMethod: "4 rounds coherent breath",
        transmutationIntent: "calm precision",
        metaphysicalCounterpart: "future sovereign self",
      },
    });

    expect(result.patternSummary).toContain("tormentor 11");
    expect(result.whyItMattersNow.length).toBeGreaterThan(10);
    expect(result.transmutationReframe).toContain("I need certainty before action");
    expect(result.actionCue).toContain("future sovereign self");
  });

  it("builds deep coach invocation with symbolic and grounded layers", () => {
    const result = composeReflection({
      thresholdAnswers: ["Wavering and uncertain"],
      calibrationTormentorName: "Doubt",
      activeTormentor: 8,
      groundedPattern: "Pattern: Adaptive pressure response",
      coachInput: "I feel blocked and overthinking",
      ritualCategoryFields: {
        releasePrompt: "If this is imperfect, I should not begin",
        releaseMethod: "Pattern naming and verbal release",
        transmutationIntent: "grounded momentum",
        metaphysicalCounterpart: "steady architect",
      },
    });

    expect(result.deepCoachInvocation).toContain("Symbolic lens");
    expect(result.deepCoachInvocation).toContain("Grounded lens");
    expect(result.deepCoachInvocation).toContain("I feel blocked and overthinking");
  });
});
