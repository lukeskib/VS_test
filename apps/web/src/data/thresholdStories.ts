import { TORMENTOR_BY_ID, TORMENTOR_IDS, type TormentorDefinition, type TormentorId } from "./tormentors";

type TormentorScoreMap = Partial<Record<TormentorId, number>>;

export type ThresholdBeatOption = {
  id: string;
  label: string;
  scores: TormentorScoreMap;
};

export type ThresholdBeat = {
  id: "polarity" | "friction" | "impulse";
  prompt: string;
  options: ThresholdBeatOption[];
};

export type ThresholdStory = {
  id: string;
  title: string;
  beats: [ThresholdBeat, ThresholdBeat, ThresholdBeat];
};

export type ThresholdScoreResult = {
  totals: Record<TormentorId, number>;
  ranking: TormentorDefinition[];
  topTormentor: TormentorDefinition;
};

export const THRESHOLD_STORIES: ThresholdStory[] = [
  {
    id: "neon-bridge",
    title: "Neon Bridge Crossing",
    beats: [
      {
        id: "polarity",
        prompt: "At the bridge threshold, what feels loudest in your body right now?",
        options: [
          { id: "kinetic", label: "Kinetic pull to do something now", scores: { craving: 2, anger: 1, escape: 1 } },
          { id: "heavy", label: "Heavy drop and low signal", scores: { numbness: 2, grief: 1, isolation: 1 } },
          { id: "scattered", label: "Scattered focus and mental spinning", scores: { overthinking: 2, doubt: 1, control: 1 } },
          { id: "friction", label: "Friction and inner resistance", scores: { anger: 1, shame: 1, purpose_drift: 2 } },
        ],
      },
      {
        id: "friction",
        prompt: "Where does the pressure bite most sharply?",
        options: [
          { id: "lack", label: "Not enough time/resources", scores: { scarcity: 2, control: 1 } },
          { id: "self", label: "I keep questioning myself", scores: { doubt: 2, shame: 1 } },
          { id: "disconnect", label: "I feel distant from people", scores: { isolation: 2, grief: 1 } },
          { id: "numb", label: "I feel detached and blank", scores: { numbness: 2, purpose_drift: 1 } },
        ],
      },
      {
        id: "impulse",
        prompt: "What impulse feels most honest this moment?",
        options: [
          { id: "release", label: "Release pressure fast", scores: { anger: 1, craving: 1, shame: 1 } },
          { id: "ground", label: "Ground through breath/body", scores: { overthinking: 1, doubt: 1, grief: 1 } },
          { id: "dialogue", label: "Name it and hear it reflected", scores: { isolation: 1, purpose_drift: 1, shame: 1 } },
          { id: "act", label: "Take one clean action now", scores: { control: 1, scarcity: 1, purpose_drift: 1 } },
        ],
      },
    ],
  },
  {
    id: "obsidian-courtyard",
    title: "Obsidian Courtyard",
    beats: [
      {
        id: "polarity",
        prompt: "In the courtyard, how does your nervous system announce itself?",
        options: [
          { id: "surge", label: "Surging and charged", scores: { anger: 2, craving: 1 } },
          { id: "hollow", label: "Hollow and distant", scores: { numbness: 2, isolation: 1 } },
          { id: "tight", label: "Tight and controlling", scores: { control: 2, scarcity: 1 } },
          { id: "wavering", label: "Wavering and uncertain", scores: { doubt: 2, overthinking: 1 } },
        ],
      },
      {
        id: "friction",
        prompt: "What thought-loop keeps returning?",
        options: [
          { id: "future", label: "Future catastrophe projections", scores: { overthinking: 2, scarcity: 1 } },
          { id: "worthiness", label: "I am behind / not enough", scores: { shame: 2, doubt: 1 } },
          { id: "meaning", label: "I am drifting from purpose", scores: { purpose_drift: 2, grief: 1 } },
          { id: "pull", label: "I need a quick escape/stimulus", scores: { escape: 2, craving: 1 } },
        ],
      },
      {
        id: "impulse",
        prompt: "Which doorway would your body choose first?",
        options: [
          { id: "stillness", label: "Stillness and breath", scores: { grief: 1, shame: 1, numbness: 1 } },
          { id: "voice", label: "Speak it into words", scores: { isolation: 1, doubt: 1, purpose_drift: 1 } },
          { id: "movement", label: "Move and discharge", scores: { anger: 1, escape: 1, control: 1 } },
          { id: "creation", label: "Create one concrete spark", scores: { purpose_drift: 1, scarcity: 1, craving: 1 } },
        ],
      },
    ],
  },
  {
    id: "spiral-atrium",
    title: "Golden Spiral Atrium",
    beats: [
      {
        id: "polarity",
        prompt: "At the atrium center, where do you notice strongest pull?",
        options: [
          { id: "outward", label: "Outward chase for relief", scores: { craving: 2, escape: 1 } },
          { id: "inward", label: "Inward collapse", scores: { shame: 1, grief: 2 } },
          { id: "locked", label: "Locked in mental loops", scores: { overthinking: 2, control: 1 } },
          { id: "alone", label: "Alone even around others", scores: { isolation: 2, doubt: 1 } },
        ],
      },
      {
        id: "friction",
        prompt: "What edge feels least negotiable right now?",
        options: [
          { id: "money-time", label: "Resources/time are running out", scores: { scarcity: 2, control: 1 } },
          { id: "resentment", label: "Resentment and irritation keep rising", scores: { anger: 2, purpose_drift: 1 } },
          { id: "numb-loop", label: "I keep going numb", scores: { numbness: 2, escape: 1 } },
          { id: "direction", label: "I cannot feel clear direction", scores: { purpose_drift: 2, grief: 1 } },
        ],
      },
      {
        id: "impulse",
        prompt: "Choose your first transmutation vector.",
        options: [
          { id: "release-now", label: "Release now", scores: { anger: 1, shame: 1, craving: 1 } },
          { id: "anchor", label: "Anchor in body", scores: { overthinking: 1, doubt: 1, grief: 1 } },
          { id: "mirror", label: "Speak to the mirror", scores: { isolation: 1, purpose_drift: 1 } },
          { id: "creator", label: "Convert it into creator action", scores: { scarcity: 1, control: 1, purpose_drift: 1 } },
        ],
      },
    ],
  },
];

export function pickThresholdStory(seed = Math.random()) {
  const index = Math.floor(seed * THRESHOLD_STORIES.length);
  return THRESHOLD_STORIES[Math.min(index, THRESHOLD_STORIES.length - 1)];
}

export function scoreThresholdSelections(story: ThresholdStory, selectedOptionIds: string[]): ThresholdScoreResult {
  const totals = Object.fromEntries(TORMENTOR_IDS.map((id) => [id, 0])) as Record<TormentorId, number>;

  story.beats.forEach((beat, beatIndex) => {
    const optionId = selectedOptionIds[beatIndex];
    const selected = beat.options.find((option) => option.id === optionId);
    if (!selected) return;
    Object.entries(selected.scores).forEach(([tormentorId, value]) => {
      if (!value) return;
      totals[tormentorId as TormentorId] += value;
    });
  });

  const ranking = [...TORMENTOR_IDS]
    .map((id) => TORMENTOR_BY_ID[id])
    .sort((left, right) => {
      const scoreDiff = totals[right.id] - totals[left.id];
      if (scoreDiff !== 0) return scoreDiff;
      return left.number - right.number;
    });

  return {
    totals,
    ranking,
    topTormentor: ranking[0],
  };
}
