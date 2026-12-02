import { useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { api } from "../lib/api";
import { getUserId } from "../lib/session";
import {
  generateRitualMeditationPlan,
  saveRitualMeditationPlan,
  type RitualMeditationInput,
} from "../lib/ritual-meditation";
import { loadCalibrationContext } from "../lib/calibration-context";

type Ritual = {
  key: string;
  title: string;
  theme: string;
  durationMinutes: number;
  description: string;
  steps: string[];
};

const NON_SERVING_THOUGHTS = [
  "I am behind and cannot recover",
  "If this is imperfect, I should not begin",
  "I need external certainty before acting",
  "My fear means I am not ready",
];

const RELEASE_METHODS = [
  "4 rounds of coherent breath",
  "Somatic release: shake + exhale",
  "Pattern naming and verbal release",
  "Body scan with shoulder/jaw release",
];

const TRANSMUTATION_INTENTS = [
  "calm precision",
  "sovereign action",
  "heart-led clarity",
  "grounded momentum",
];

const METAPHYSICAL_COUNTERPARTS = [
  "future sovereign self",
  "guardian strategist",
  "compassionate alchemist",
  "steady architect",
];

export function RitualLibraryPage() {
  const userId = getUserId();
  const [rituals, setRituals] = useState<Ritual[]>([]);
  const [activeSessionId, setActiveSessionId] = useState("");
  const [activeRitual, setActiveRitual] = useState<Ritual | null>(null);
  const [intent, setIntent] = useState("");
  const [reflection, setReflection] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const calibrationContext = loadCalibrationContext();
  const [meditationInput, setMeditationInput] = useState<RitualMeditationInput>({
    nonServingThought: NON_SERVING_THOUGHTS[0],
    releaseMethod: RELEASE_METHODS[0],
    transmutationIntent: TRANSMUTATION_INTENTS[0],
    metaphysicalCounterpart: METAPHYSICAL_COUNTERPARTS[0],
    calibrationAnchor: calibrationContext?.creatorSpark,
  });

  const meditationPlan = useMemo(() => generateRitualMeditationPlan(meditationInput), [meditationInput]);

  useEffect(() => {
    if (!userId) return;
    api.listRitualLibrary()
      .then((data) => {
        const parsed = data as { rituals: Ritual[] };
        setRituals(parsed.rituals ?? []);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load rituals"));
  }, [userId]);

  if (!userId) return <Navigate to="/onboarding" replace />;

  async function startRitual(ritual: Ritual) {
    setStatus("");
    setError("");
    try {
      const response = (await api.startRitual(ritual.key, { intent: intent.trim() || undefined })) as {
        ritualSessionId: string;
        ritual: Ritual;
      };
      saveRitualMeditationPlan(meditationPlan);
      setActiveSessionId(response.ritualSessionId);
      setActiveRitual(response.ritual);
      setStatus(`Started "${response.ritual.title}". Dynamic transmutation meditation is ready below.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to start ritual");
    }
  }

  async function completeActiveRitual() {
    if (!activeSessionId) return;
    setStatus("");
    setError("");
    try {
      await api.completeRitual({
        ritualSessionId: activeSessionId,
        reflection: reflection.trim() || undefined,
      });
      setStatus("Ritual marked complete.");
      setReflection("");
      setActiveSessionId("");
      setActiveRitual(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to complete ritual");
    }
  }

  return (
    <main>
      <h2>Ritual library</h2>

      <section className="panel">
        <h3>Guided transmutation inputs</h3>
        <label>
          Non-serving thought
          <select
            value={meditationInput.nonServingThought}
            onChange={(e) => setMeditationInput((current) => ({ ...current, nonServingThought: e.target.value }))}
          >
            {NON_SERVING_THOUGHTS.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label>
          Release method
          <select
            value={meditationInput.releaseMethod}
            onChange={(e) => setMeditationInput((current) => ({ ...current, releaseMethod: e.target.value }))}
          >
            {RELEASE_METHODS.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label>
          Transmutation intent
          <select
            value={meditationInput.transmutationIntent}
            onChange={(e) => setMeditationInput((current) => ({ ...current, transmutationIntent: e.target.value }))}
          >
            {TRANSMUTATION_INTENTS.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label>
          Metaphysical counterpart
          <select
            value={meditationInput.metaphysicalCounterpart}
            onChange={(e) => setMeditationInput((current) => ({ ...current, metaphysicalCounterpart: e.target.value }))}
          >
            {METAPHYSICAL_COUNTERPARTS.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label>
          Optional intention before starting
          <input
            value={intent}
            onChange={(e) => setIntent(e.target.value)}
            placeholder="Example: Regulate before hard conversation"
          />
        </label>
      </section>

      <section className="panel">
        <h3>Dynamic meditation preview</h3>
        <ol>
          {meditationPlan.steps.map((step, index) => (
            <li key={`${step.title}-${index}`}>
              <strong>{step.title}</strong> ({step.seconds}s, {step.breathCadence}) — {step.guidance}
            </li>
          ))}
        </ol>
      </section>

      <section className="panel">
        <h3>Available rituals</h3>
        {rituals.length === 0 ? (
          <p>No rituals available.</p>
        ) : (
          <ul>
            {rituals.map((ritual) => (
              <li key={ritual.key}>
                <strong>{ritual.title}</strong> ({ritual.durationMinutes} min) — {ritual.description}{" "}
                <button type="button" onClick={() => void startRitual(ritual)}>
                  Start
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {activeRitual && (
        <section className="panel">
          <h3>Active ritual: {activeRitual.title}</h3>
          <ol>
            {activeRitual.steps.map((step, idx) => (
              <li key={`${activeRitual.key}-${idx}`}>{step}</li>
            ))}
          </ol>
          <label>
            Optional reflection
            <textarea
              rows={3}
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder="What shifted during this ritual?"
            />
          </label>
          <div className="link-row">
            <button type="button" onClick={completeActiveRitual}>
              Mark ritual complete
            </button>
            <Link to="/meditation" className="button-link">Open guided meditation</Link>
          </div>
        </section>
      )}

      {status && <p className="success status-message" role="status">{status}</p>}
      {error && <p className="error" role="alert">{error}</p>}

      <nav className="link-row" aria-label="Page links">
        <Link to="/today">Back to today</Link>
        <Link to="/manifestation">Manifestation session</Link>
      </nav>
    </main>
  );
}
