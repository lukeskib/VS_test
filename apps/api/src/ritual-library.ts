export type RitualTemplate = {
  key: string;
  title: string;
  theme: string;
  durationMinutes: number;
  description: string;
  steps: string[];
};

export const ritualLibrary: RitualTemplate[] = [
  {
    key: "worst-case-release",
    title: "Worst-case release / best-case embodiment",
    theme: "release",
    durationMinutes: 8,
    description: "Name fear clearly, release it, then anchor your best-case identity with gratitude.",
    steps: [
      "State the worst-case fear in one sentence without dramatizing it.",
      "Exhale and release the fear narrative from your body.",
      "Visualize your best-case outcome in sensory detail.",
      "Name one action your future self takes today.",
      "Close with gratitude for the aligned path already unfolding.",
    ],
  },
  {
    key: "boundary-breath-reset",
    title: "Boundary + breath reset",
    theme: "grounding",
    durationMinutes: 6,
    description: "Regulate nervous-system activation and return to clear personal boundaries.",
    steps: [
      "Take 10 slow breaths with a longer exhale than inhale.",
      "Name what is yours to carry and what is not yours.",
      "Set one clear boundary sentence you can use today.",
      "Choose one grounded next action inside your control.",
    ],
  },
  {
    key: "gratitude-alignment",
    title: "Gratitude alignment ritual",
    theme: "abundance",
    durationMinutes: 5,
    description: "Shift attention from scarcity loops into evidence-based gratitude and momentum.",
    steps: [
      "List three concrete things already working in your life.",
      "Name one recent win that proves your growth.",
      "Speak one present-tense gratitude affirmation.",
      "Take one small aligned action immediately.",
    ],
  },
];

export function getRitualByKey(key: string) {
  return ritualLibrary.find((ritual) => ritual.key === key);
}
