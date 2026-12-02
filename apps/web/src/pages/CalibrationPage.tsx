import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ThresholdCalibration } from "../components/ThresholdCalibration";
import { api } from "../lib/api";
import { getUserId } from "../lib/session";
import { saveCalibrationContext } from "../lib/calibration-context";

type GuidedFallback = {
  key: string;
  title: string;
  description: string;
  moodLabel: string;
  energyLevel: number;
  emotionalIntensity: number;
  tormentorNumber: number;
  tormentorName: string;
  mirrorSeed: string;
};

const GUIDED_FALLBACK_OPTIONS: GuidedFallback[] = [
  {
    key: "ground",
    title: "Grounded reset",
    description: "For scattered mind and body tension.",
    moodLabel: "grounded reset",
    energyLevel: 5,
    emotionalIntensity: 6,
    tormentorNumber: 4,
    tormentorName: "Overthinking",
    mirrorSeed: "Guide toward body anchoring and one practical next action.",
  },
  {
    key: "release",
    title: "Pressure release",
    description: "For high heat and urgency.",
    moodLabel: "pressure release",
    energyLevel: 7,
    emotionalIntensity: 8,
    tormentorNumber: 2,
    tormentorName: "Anger",
    mirrorSeed: "Name the pressure cleanly and pivot to grounded discharge.",
  },
  {
    key: "clarity",
    title: "Clarity rebuild",
    description: "For doubt and narrative fog.",
    moodLabel: "clarity rebuild",
    energyLevel: 4,
    emotionalIntensity: 7,
    tormentorNumber: 8,
    tormentorName: "Doubt",
    mirrorSeed: "Stabilize confidence through one verifiable step.",
  },
  {
    key: "connection",
    title: "Connection return",
    description: "For isolation and collapse.",
    moodLabel: "connection return",
    energyLevel: 4,
    emotionalIntensity: 7,
    tormentorNumber: 9,
    tormentorName: "Isolation",
    mirrorSeed: "Normalize separation feelings and name one reachable contact point.",
  },
];

function deriveCheckinPayloadFromTormentor(tormentorNumber: number, tormentorName: string) {
  const isAlignment = tormentorNumber >= 10;
  return {
    moodLabel: `${tormentorName.toLowerCase()} calibration`,
    energyLevel: isAlignment ? 4 : 7,
    emotionalIntensity: isAlignment ? 8 : 6,
  };
}

export function CalibrationPage() {
  const userId = getUserId();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!userId) return <Navigate to="/onboarding" replace />;

  async function completeCalibration(input: {
    storyId: string;
    selectedSymbols: string[];
    tormentorNumber: number;
    tormentorName: string;
    tormentorLegacyName?: string;
    mirrorSeed: string;
    creatorSpark?: string;
    mirrorReflection?: string;
  }) {
    setError("");
    setIsSubmitting(true);
    try {
      const payload = deriveCheckinPayloadFromTormentor(input.tormentorNumber, input.tormentorName);
      await api.checkin(payload);
      saveCalibrationContext(input);
      navigate("/today?handoff=first-checkin", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save calibration check-in");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function useGuidedFallback(option: GuidedFallback) {
    setError("");
    setIsSubmitting(true);
    try {
      await api.checkin({
        moodLabel: option.moodLabel,
        energyLevel: option.energyLevel,
        emotionalIntensity: option.emotionalIntensity,
      });
      saveCalibrationContext({
        storyId: `guided-${option.key}`,
        selectedSymbols: [option.title, option.description],
        tormentorNumber: option.tormentorNumber,
        tormentorName: option.tormentorName,
        mirrorSeed: option.mirrorSeed,
        mirrorReflection: option.description,
      });
      navigate("/today?handoff=first-checkin", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save guided fallback check-in");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main>
      <h2>Calibration gateway</h2>
      <p>Complete calibration before entering today&apos;s ceremony flow.</p>

      <ThresholdCalibration
        title="Dynamic threshold calibration"
        onComplete={(context) => {
          void completeCalibration(context);
        }}
      />

      <section className="panel">
        <h3>Guided fallback paths</h3>
        <p>Choose one guided path if you want a faster structured entry.</p>
        <div className="manual-pick-grid">
          {GUIDED_FALLBACK_OPTIONS.map((option) => (
            <button key={option.key} type="button" disabled={isSubmitting} onClick={() => void useGuidedFallback(option)}>
              {option.title}
            </button>
          ))}
        </div>
      </section>

      {isSubmitting && <p className="status-message" role="status">Saving calibration...</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </main>
  );
}
