export type RitualMeditationInput = {
  nonServingThought: string;
  releaseMethod: string;
  transmutationIntent: string;
  metaphysicalCounterpart: string;
  calibrationAnchor?: string;
};

export type RitualMeditationStep = {
  title: string;
  guidance: string;
  seconds: number;
  breathCadence: "4-in-4-out" | "4-in-6-out" | "Box 4-4-4-4" | "4-7-8";
};

export type RitualMeditationPlan = {
  generatedAt: string;
  input: RitualMeditationInput;
  steps: RitualMeditationStep[];
};

const STORAGE_KEY = "psiruk_latest_ritual_meditation";

export function generateRitualMeditationPlan(input: RitualMeditationInput): RitualMeditationPlan {
  const steps: RitualMeditationStep[] = [
    {
      title: "Witness the pattern",
      guidance: `Name the non-serving loop: "${input.nonServingThought}". Observe it without fusing identity to it.`,
      seconds: 60,
      breathCadence: "4-in-4-out",
    },
    {
      title: "Release and clear",
      guidance: `Use ${input.releaseMethod} to discharge the old signal and loosen body tension.`,
      seconds: 75,
      breathCadence: "4-in-6-out",
    },
    {
      title: "Transmute to intention",
      guidance: `Shift toward "${input.transmutationIntent}" and let your metaphysical counterpart "${input.metaphysicalCounterpart}" lead posture, breath, and focus.`,
      seconds: 90,
      breathCadence: "Box 4-4-4-4",
    },
    {
      title: "Anchor sovereign action",
      guidance: input.calibrationAnchor
        ? `Anchor with your calibration phrase: "${input.calibrationAnchor}". Choose one concrete action now.`
        : "Choose one concrete action now and anchor it in breath and posture.",
      seconds: 60,
      breathCadence: "4-7-8",
    },
  ];

  return {
    generatedAt: new Date().toISOString(),
    input,
    steps,
  };
}

export function saveRitualMeditationPlan(plan: RitualMeditationPlan) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
}

export function loadRitualMeditationPlan(): RitualMeditationPlan | null {
  const raw = sessionStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as RitualMeditationPlan;
  } catch {
    sessionStorage.removeItem(STORAGE_KEY);
    return null;
  }
}
