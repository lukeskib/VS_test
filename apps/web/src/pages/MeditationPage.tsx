import { useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { getUserId } from "../lib/session";
import { loadRitualMeditationPlan, type RitualMeditationStep } from "../lib/ritual-meditation";

type MeditationStep = {
  title: string;
  guidance: string;
  seconds: number;
  breathCadence?: string;
};

const signatureMeditation: MeditationStep[] = [
  {
    title: "Worst-case exposure",
    guidance: "Name the fear clearly without dramatizing it. Let it be seen, not obeyed.",
    seconds: 60,
  },
  {
    title: "Release",
    guidance: "Exhale and consciously release the old narrative from your body.",
    seconds: 60,
  },
  {
    title: "Best-case embodiment",
    guidance: "Visualize your desired outcome in sensory detail as already unfolding.",
    seconds: 75,
  },
  {
    title: "Gratitude anchoring",
    guidance: "Express gratitude as though your aligned path is already active.",
    seconds: 45,
  },
  {
    title: "Friction recovery",
    guidance: "Acknowledge old energy and re-anchor into your chosen identity.",
    seconds: 45,
  },
  {
    title: "Identity embodiment",
    guidance: "Choose one aligned action your future self completes today.",
    seconds: 45,
  },
];

function formatSeconds(total: number) {
  const minutes = Math.floor(total / 60)
    .toString()
    .padStart(2, "0");
  const seconds = Math.max(0, total % 60)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function mapDynamicStep(step: RitualMeditationStep): MeditationStep {
  return {
    title: step.title,
    guidance: step.guidance,
    seconds: step.seconds,
    breathCadence: step.breathCadence,
  };
}

export function MeditationPage() {
  const userId = getUserId();
  const dynamicPlan = loadRitualMeditationPlan();
  const steps = useMemo(
    () => (dynamicPlan ? dynamicPlan.steps.map(mapDynamicStep) : signatureMeditation),
    [dynamicPlan],
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(steps[0].seconds);
  const [running, setRunning] = useState(false);
  const [narrationEnabled, setNarrationEnabled] = useState(false);
  const [status, setStatus] = useState("");

  const active = steps[activeIndex];
  const progressLabel = useMemo(
    () => `Step ${activeIndex + 1} of ${steps.length}`,
    [activeIndex, steps.length],
  );

  useEffect(() => {
    setRemainingSeconds(active.seconds);
    setStatus("");
    if (narrationEnabled && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(
        `${active.title}. ${active.guidance}${active.breathCadence ? `. Breath cadence: ${active.breathCadence}.` : ""}`,
      );
      window.speechSynthesis.speak(utterance);
    }
  }, [activeIndex, active.seconds, active.guidance, active.title, active.breathCadence, narrationEnabled]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          if (activeIndex < steps.length - 1) {
            setActiveIndex((idx) => idx + 1);
            return steps[activeIndex + 1].seconds;
          }
          setRunning(false);
          setStatus("Meditation complete. Take one aligned action now.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, activeIndex, steps]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!userId) return <Navigate to="/onboarding" replace />;

  function moveStep(delta: number) {
    setActiveIndex((idx) => {
      const next = Math.max(0, Math.min(steps.length - 1, idx + delta));
      return next;
    });
  }

  function resetMeditation() {
    setRunning(false);
    setActiveIndex(0);
    setRemainingSeconds(steps[0].seconds);
    setStatus("");
  }

  return (
    <main>
      <h2>Signature meditation</h2>
      {dynamicPlan && (
        <p className="status-message" role="status">
          Dynamic ritual meditation loaded from your latest ritual inputs.
        </p>
      )}

      <section className="panel">
        <p>{progressLabel}</p>
        <h3>{active.title}</h3>
        <p>{active.guidance}</p>
        {active.breathCadence && <p>Breath cadence: {active.breathCadence}</p>}
        <p>Time remaining: {formatSeconds(remainingSeconds)}</p>

        <label className="check">
          <input
            type="checkbox"
            checked={narrationEnabled}
            onChange={(e) => setNarrationEnabled(e.target.checked)}
          />
          Play spoken guidance (browser audio)
        </label>

        <div className="link-row">
          <button type="button" onClick={() => moveStep(-1)} disabled={activeIndex === 0}>
            Previous
          </button>
          <button type="button" onClick={() => setRunning((v) => !v)}>
            {running ? "Pause" : "Start"}
          </button>
          <button
            type="button"
            onClick={() => moveStep(1)}
            disabled={activeIndex === steps.length - 1}
          >
            Next
          </button>
          <button type="button" onClick={resetMeditation}>
            Reset
          </button>
        </div>
      </section>

      {status && <p className="success status-message" role="status">{status}</p>}

      <nav className="link-row" aria-label="Page links">
        <Link to="/today">Back to today</Link>
        <Link to="/rituals">Ritual library</Link>
      </nav>
    </main>
  );
}
