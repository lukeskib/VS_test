export type ThemeCategory = "trigger" | "belief" | "goal" | "breakthrough" | string | undefined;

export type WeeklyRecommendationInput = {
  topThemeCategory?: ThemeCategory;
  topTormentor?: number;
  actionCompletionRate: number;
  topReframe?: string;
};

export function buildWeeklyRecommendations(input: WeeklyRecommendationInput) {
  const focus =
    input.topThemeCategory === "trigger"
      ? "Regulate first, then decide."
      : input.topThemeCategory === "belief"
      ? "Reinforce your strongest reframe daily."
      : input.topThemeCategory === "goal"
      ? "Choose one measurable move toward your goal each day."
      : "Stabilize momentum with one completed sovereign action daily.";

  const ritual =
    input.topTormentor === 10
      ? "Boundary + breath reset ritual"
      : input.topTormentor === 11
      ? "Slow-planning ritual before action"
      : input.topTormentor === 12
      ? "Release resentment + gratitude reset ritual"
      : "Worst-case release / best-case embodiment ritual";

  const action =
    input.actionCompletionRate < 0.5
      ? "Complete one pending sovereign action before opening a new coaching thread."
      : "Maintain action cadence with one aligned completion per day.";

  return {
    focus,
    ritual,
    action,
    reframe: input.topReframe ?? "This emotion is information, not identity. I can choose aligned action now.",
  };
}

export function toIsoDay(value: string | Date) {
  return typeof value === "string" ? value.slice(0, 10) : value.toISOString().slice(0, 10);
}
