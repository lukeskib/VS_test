import { describe, expect, it } from "vitest";
import { scoreThresholdSelections, THRESHOLD_STORIES } from "./thresholdStories";
import { getTormentorByNumber } from "./tormentors";

describe("threshold story scoring", () => {
  it("maps deterministic selections to a stable top tormentor", () => {
    const story = THRESHOLD_STORIES[0];
    const result = scoreThresholdSelections(story, ["kinetic", "lack", "release"]);
    expect(result.topTormentor.id).toBe("craving");
  });

  it("preserves existing 10-12 number relations while extending labels", () => {
    expect(getTormentorByNumber(10)?.legacyName).toBe("Unmet Will");
    expect(getTormentorByNumber(11)?.legacyName).toBe("Unstructured Urgency");
    expect(getTormentorByNumber(12)?.legacyName).toBe("Resentment");
  });
});
