export type TormentorId =
  | "craving"
  | "anger"
  | "scarcity"
  | "overthinking"
  | "control"
  | "escape"
  | "numbness"
  | "doubt"
  | "isolation"
  | "shame"
  | "grief"
  | "purpose_drift";

export type TormentorLayer = "primary" | "alignment";

export type TormentorDefinition = {
  id: TormentorId;
  number: number;
  layer: TormentorLayer;
  name: string;
  legacyName?: string;
  energy: string;
  mirrorSeed: string;
  videoEntry: string;
  videoTransmute: string;
  audioEntry: string;
  audioTransmute: string;
  crossfadeStartSec: number;
  crossfadeDurationSec: number;
  fallbackGradientEntry: string;
  fallbackGradientTransmute: string;
};

const TORMENTOR_LIST: TormentorDefinition[] = [
  {
    id: "craving",
    number: 1,
    layer: "primary",
    name: "Craving / Restlessness",
    energy: "Fast stimulation-seeking charge",
    mirrorSeed: "User carries restless kinetic energy and needs grounded containment without suppression.",
    videoEntry: "/media/video/01_craving_entry.mp4",
    videoTransmute: "/media/video/01_craving_transmute.mp4",
    audioEntry: "/media/audio/01_craving_entry.ogg",
    audioTransmute: "/media/audio/01_craving_transmute.ogg",
    crossfadeStartSec: 18,
    crossfadeDurationSec: 50,
    fallbackGradientEntry: "radial-gradient(circle at 50% 40%, #3b1808 0%, #000000 72%)",
    fallbackGradientTransmute: "radial-gradient(circle at 50% 50%, #3d300d 0%, #000000 75%)",
  },
  {
    id: "anger",
    number: 2,
    layer: "primary",
    name: "Anger",
    energy: "Hot boundary-protection energy",
    mirrorSeed: "User carries heat and pressure; meet it directly, then guide toward clean boundary action.",
    videoEntry: "/media/video/02_anger_entry.mp4",
    videoTransmute: "/media/video/02_anger_transmute.mp4",
    audioEntry: "/media/audio/02_anger_entry.ogg",
    audioTransmute: "/media/audio/02_anger_transmute.ogg",
    crossfadeStartSec: 16,
    crossfadeDurationSec: 50,
    fallbackGradientEntry: "radial-gradient(circle at 50% 42%, #3b0f0f 0%, #000000 72%)",
    fallbackGradientTransmute: "radial-gradient(circle at 50% 50%, #3d280d 0%, #000000 76%)",
  },
  {
    id: "scarcity",
    number: 3,
    layer: "primary",
    name: "Scarcity",
    energy: "Contraction around not-enoughness",
    mirrorSeed: "User carries contraction around not-enoughness and needs present-tense evidence of available ground.",
    videoEntry: "/media/video/03_scarcity_entry.mp4",
    videoTransmute: "/media/video/03_scarcity_transmute.mp4",
    audioEntry: "/media/audio/03_scarcity_entry.ogg",
    audioTransmute: "/media/audio/03_scarcity_transmute.ogg",
    crossfadeStartSec: 18,
    crossfadeDurationSec: 48,
    fallbackGradientEntry: "radial-gradient(circle at 50% 42%, #221a0b 0%, #000000 74%)",
    fallbackGradientTransmute: "radial-gradient(circle at 50% 50%, #3a2f13 0%, #000000 76%)",
  },
  {
    id: "overthinking",
    number: 4,
    layer: "primary",
    name: "Overthinking",
    energy: "Looping cognitive overdrive",
    mirrorSeed: "User is over-indexed in analysis and needs a gentle bridge back to body signals.",
    videoEntry: "/media/video/04_overthinking_entry.mp4",
    videoTransmute: "/media/video/04_overthinking_transmute.mp4",
    audioEntry: "/media/audio/04_overthinking_entry.ogg",
    audioTransmute: "/media/audio/04_overthinking_transmute.ogg",
    crossfadeStartSec: 15,
    crossfadeDurationSec: 45,
    fallbackGradientEntry: "radial-gradient(circle at 50% 42%, #13182b 0%, #000000 73%)",
    fallbackGradientTransmute: "radial-gradient(circle at 50% 50%, #23335f 0%, #000000 78%)",
  },
  {
    id: "control",
    number: 5,
    layer: "primary",
    name: "Control",
    energy: "Tight grip against uncertainty",
    mirrorSeed: "User is bracing for certainty and needs permission to soften while keeping agency.",
    videoEntry: "/media/video/05_control_entry.mp4",
    videoTransmute: "/media/video/05_control_transmute.mp4",
    audioEntry: "/media/audio/05_control_entry.ogg",
    audioTransmute: "/media/audio/05_control_transmute.ogg",
    crossfadeStartSec: 17,
    crossfadeDurationSec: 50,
    fallbackGradientEntry: "radial-gradient(circle at 50% 42%, #201820 0%, #000000 73%)",
    fallbackGradientTransmute: "radial-gradient(circle at 50% 50%, #30233c 0%, #000000 78%)",
  },
  {
    id: "escape",
    number: 6,
    layer: "primary",
    name: "Escape",
    energy: "Urge to leave the present moment",
    mirrorSeed: "User is trying to leave discomfort quickly; invite one breathable point of return.",
    videoEntry: "/media/video/06_escape_entry.mp4",
    videoTransmute: "/media/video/06_escape_transmute.mp4",
    audioEntry: "/media/audio/06_escape_entry.ogg",
    audioTransmute: "/media/audio/06_escape_transmute.ogg",
    crossfadeStartSec: 18,
    crossfadeDurationSec: 48,
    fallbackGradientEntry: "radial-gradient(circle at 50% 42%, #1a1a1a 0%, #000000 72%)",
    fallbackGradientTransmute: "radial-gradient(circle at 50% 50%, #27302f 0%, #000000 78%)",
  },
  {
    id: "numbness",
    number: 7,
    layer: "primary",
    name: "Numbness",
    energy: "Flattened affect and low signal",
    mirrorSeed: "User has low-signal emotional bandwidth; respond with warmth and small sensory anchors.",
    videoEntry: "/media/video/07_numbness_entry.mp4",
    videoTransmute: "/media/video/07_numbness_transmute.mp4",
    audioEntry: "/media/audio/07_numbness_entry.ogg",
    audioTransmute: "/media/audio/07_numbness_transmute.ogg",
    crossfadeStartSec: 20,
    crossfadeDurationSec: 50,
    fallbackGradientEntry: "radial-gradient(circle at 50% 42%, #141414 0%, #000000 75%)",
    fallbackGradientTransmute: "radial-gradient(circle at 50% 50%, #303030 0%, #000000 78%)",
  },
  {
    id: "doubt",
    number: 8,
    layer: "primary",
    name: "Doubt",
    energy: "Self-trust erosion and hesitation",
    mirrorSeed: "User is wavering in self-trust; mirror reality gently and suggest one small proving move.",
    videoEntry: "/media/video/08_doubt_entry.mp4",
    videoTransmute: "/media/video/08_doubt_transmute.mp4",
    audioEntry: "/media/audio/08_doubt_entry.ogg",
    audioTransmute: "/media/audio/08_doubt_transmute.ogg",
    crossfadeStartSec: 16,
    crossfadeDurationSec: 48,
    fallbackGradientEntry: "radial-gradient(circle at 50% 42%, #1b1624 0%, #000000 75%)",
    fallbackGradientTransmute: "radial-gradient(circle at 50% 50%, #322845 0%, #000000 78%)",
  },
  {
    id: "isolation",
    number: 9,
    layer: "primary",
    name: "Isolation",
    energy: "Separation and disconnect",
    mirrorSeed: "User feels socially disconnected; normalize and guide toward one reachable point of contact.",
    videoEntry: "/media/video/09_isolation_entry.mp4",
    videoTransmute: "/media/video/09_isolation_transmute.mp4",
    audioEntry: "/media/audio/09_isolation_entry.ogg",
    audioTransmute: "/media/audio/09_isolation_transmute.ogg",
    crossfadeStartSec: 18,
    crossfadeDurationSec: 50,
    fallbackGradientEntry: "radial-gradient(circle at 50% 42%, #111622 0%, #000000 75%)",
    fallbackGradientTransmute: "radial-gradient(circle at 50% 50%, #24354d 0%, #000000 78%)",
  },
  {
    id: "shame",
    number: 10,
    layer: "alignment",
    name: "Shame",
    legacyName: "Unmet Will",
    energy: "Collapse and self-judgment pressure",
    mirrorSeed: "User is carrying shame-collapse; stay non-judgmental and reorient toward dignity through body presence.",
    videoEntry: "/media/video/10_shame_entry.mp4",
    videoTransmute: "/media/video/10_shame_transmute.mp4",
    audioEntry: "/media/audio/10_shame_entry.ogg",
    audioTransmute: "/media/audio/10_shame_transmute.ogg",
    crossfadeStartSec: 18,
    crossfadeDurationSec: 50,
    fallbackGradientEntry: "radial-gradient(circle at 50% 42%, #23171a 0%, #000000 74%)",
    fallbackGradientTransmute: "radial-gradient(circle at 50% 50%, #3a262b 0%, #000000 78%)",
  },
  {
    id: "grief",
    number: 11,
    layer: "alignment",
    name: "Grief",
    legacyName: "Unstructured Urgency",
    energy: "Loss-wave and disorientation",
    mirrorSeed: "User is carrying grief-pressure; respond with compassionate steadiness and grounded next breath.",
    videoEntry: "/media/video/11_grief_entry.mp4",
    videoTransmute: "/media/video/11_grief_transmute.mp4",
    audioEntry: "/media/audio/11_grief_entry.ogg",
    audioTransmute: "/media/audio/11_grief_transmute.ogg",
    crossfadeStartSec: 18,
    crossfadeDurationSec: 50,
    fallbackGradientEntry: "radial-gradient(circle at 50% 42%, #191925 0%, #000000 74%)",
    fallbackGradientTransmute: "radial-gradient(circle at 50% 50%, #2b2d45 0%, #000000 78%)",
  },
  {
    id: "purpose_drift",
    number: 12,
    layer: "alignment",
    name: "Purpose Drift",
    legacyName: "Resentment",
    energy: "Meaning-friction and directional blur",
    mirrorSeed: "User has directional blur; reflect back agency and one concrete creator-oriented action.",
    videoEntry: "/media/video/12_purpose_entry.mp4",
    videoTransmute: "/media/video/12_purpose_transmute.mp4",
    audioEntry: "/media/audio/12_purpose_entry.ogg",
    audioTransmute: "/media/audio/12_purpose_transmute.ogg",
    crossfadeStartSec: 18,
    crossfadeDurationSec: 50,
    fallbackGradientEntry: "radial-gradient(circle at 50% 42%, #161a12 0%, #000000 74%)",
    fallbackGradientTransmute: "radial-gradient(circle at 50% 50%, #2a341d 0%, #000000 78%)",
  },
];

export const TORMENTORS = Object.freeze(TORMENTOR_LIST);
export const TORMENTOR_IDS = Object.freeze(TORMENTORS.map((item) => item.id));

export const TORMENTOR_BY_ID = Object.freeze(
  TORMENTORS.reduce(
    (acc, tormentor) => ({ ...acc, [tormentor.id]: tormentor }),
    {} as Record<TormentorId, TormentorDefinition>,
  ),
);

export const TORMENTOR_BY_NUMBER = Object.freeze(
  TORMENTORS.reduce(
    (acc, tormentor) => ({ ...acc, [tormentor.number]: tormentor }),
    {} as Record<number, TormentorDefinition>,
  ),
);

export function getTormentorByNumber(number: number) {
  return TORMENTOR_BY_NUMBER[number];
}
