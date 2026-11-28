import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import { getUserId } from "../lib/session";

type FieldResponse = {
  lensMode: "grounded" | "esoteric";
  activeNode: number;
  activeTormentor?: number;
  resonanceDelta?: number;
  coherenceState: string;
  groundedPattern?: string;
};

type Action = { id: string; actionText: string; status: "pending" | "completed" | "skipped" };

type CeremonyStep = {
  label: string;
};

const ceremonySteps: CeremonyStep[] = [
  { label: "Check-in" },
  { label: "Field reading" },
  { label: "Coach" },
  { label: "Ritual closure" },
  { label: "Action commitment" },
];

export function TodayPage() {
  const userId = getUserId();
  const [searchParams] = useSearchParams();
  const [moodLabel, setMoodLabel] = useState("calm");
  const [energyLevel, setEnergyLevel] = useState(5);
  const [emotionalIntensity, setEmotionalIntensity] = useState(5);
  const [field, setField] = useState<FieldResponse | null>(null);
  const [coachInput, setCoachInput] = useState("");
  const [coachResponse, setCoachResponse] = useState("");
  const [actions, setActions] = useState<Action[]>([]);
  const [ritualReflection, setRitualReflection] = useState("");
  const [ritualStatus, setRitualStatus] = useState("");
  const [isSubmittingCheckin, setIsSubmittingCheckin] = useState(false);
  const [isSendingCoach, setIsSendingCoach] = useState(false);
  const [isCompletingRitual, setIsCompletingRitual] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [coachModeNotice, setCoachModeNotice] = useState("");
  const [activeStep, setActiveStep] = useState(0);
  const [highestStep, setHighestStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<boolean[]>(() => ceremonySteps.map(() => false));
  const showOnboardingHandoffCue = searchParams.get("handoff") === "first-checkin" && activeStep === 0;

  const canCoach = useMemo(() => coachInput.trim().length > 0, [coachInput]);

  if (!userId) return <Navigate to="/onboarding" replace />;

  const loadActions = async () => {
    try {
      const response = (await api.listActions()) as { actions: Action[] };
      setActions(response.actions ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load actions");
    }
  };

  useEffect(() => {
    void loadActions();
  }, []);

  function markCompleted(step: number) {
    setCompletedSteps((current) =>
      current.map((completed, index) => (index === step ? true : completed))
    );
  }

  function moveToStep(step: number) {
    if (step <= highestStep) {
      setActiveStep(step);
      setError("");
      setSuccess("");
    }
  }

  async function submitCheckin(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsSubmittingCheckin(true);
    try {
      await api.checkin({ moodLabel, energyLevel, emotionalIntensity });
      const today = (await api.fieldToday()) as FieldResponse;
      setField(today);
      markCompleted(0);
      markCompleted(1);
      setActiveStep(1);
      setHighestStep((current) => Math.max(current, 1));
      setSuccess("Check-in complete. Your field reading is ready.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run check-in");
    } finally {
      setIsSubmittingCheckin(false);
    }
  }

  async function sendCoachMessage(event: FormEvent) {
    event.preventDefault();
    await sendCoachMessageRequest();
  }

  async function sendCoachMessageRequest() {
    if (!canCoach) return;
    setError("");
    setSuccess("");
    setCoachModeNotice("");
    setIsSendingCoach(true);
    try {
      const response = (await api.coachMessage({ message: coachInput })) as {
        response: string;
        coachMode?: "fallback" | "provider";
      };
      setCoachResponse(response.response);
      if (response.coachMode === "fallback") {
        setCoachModeNotice("Coach is active in resilient safety mode while moderation provider checks recover.");
      }
      await loadActions();
      markCompleted(2);
      setHighestStep((current) => Math.max(current, 3));
      setSuccess("Coach guidance received.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Coach call failed");
    } finally {
      setIsSendingCoach(false);
    }
  }

  async function markAction(actionId: string, status: "completed" | "skipped") {
    try {
      setError("");
      setSuccess("");
      await api.updateAction(actionId, status);
      await loadActions();
      markCompleted(4);
      setSuccess(status === "completed"
        ? "Daily commitment recorded: action complete."
        : "Daily commitment recorded: action intentionally skipped.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update action");
    }
  }

  async function completeRitual() {
    setRitualStatus("");
    setError("");
    setSuccess("");
    setIsCompletingRitual(true);
    try {
      await api.completeRitual({ reflection: ritualReflection });
      setRitualStatus("Ritual completion recorded.");
      setRitualReflection("");
      markCompleted(3);
      setHighestStep((current) => Math.max(current, 4));
      setSuccess("Ritual closure recorded.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to complete ritual");
    } finally {
      setIsCompletingRitual(false);
    }
  }

  return (
    <main>
      <h2>Today — guided ceremony</h2>
      {showOnboardingHandoffCue && (
        <p className="success" role="status">
          Start your first guided ceremony by completing check-in.
        </p>
      )}

      <nav className="ceremony-stepper" aria-label="Daily ceremony progress">
        {ceremonySteps.map((step, index) => (
          <button
            type="button"
            key={step.label}
            className={`stepper-step ${index === activeStep ? "is-current" : ""} ${completedSteps[index] ? "is-complete" : ""}`}
            onClick={() => moveToStep(index)}
            disabled={index > highestStep}
            aria-current={index === activeStep ? "step" : undefined}
          >
            <span className="stepper-number">{completedSteps[index] ? "✓" : index + 1}</span>
            <span>{step.label}</span>
          </button>
        ))}
      </nav>

      {error && <p className="error" role="alert">{error}</p>}
      {success && <p className="success" role="status">{success}</p>}

      {activeStep === 0 && (
        <form className="panel" aria-label="Interactive form" onSubmit={submitCheckin}>
          <h3>1. Check-in</h3>
          <label>
            Mood
            <input value={moodLabel} onChange={(e) => setMoodLabel(e.target.value)} required />
          </label>
          <label>
            Energy (1-10)
            <input type="number" min={1} max={10} value={energyLevel} onChange={(e) => setEnergyLevel(Number(e.target.value))} />
          </label>
          <label>
            Emotional intensity (1-10)
            <input type="number" min={1} max={10} value={emotionalIntensity} onChange={(e) => setEmotionalIntensity(Number(e.target.value))} />
          </label>
          <button type="submit" disabled={isSubmittingCheckin}>
            {isSubmittingCheckin ? "Running check-in..." : "Complete check-in"}
          </button>
        </form>
      )}

      {activeStep === 1 && field && (
        <section className="panel">
          <h3>2. Field reading</h3>
          {field.lensMode === "grounded" ? (
            <>
              <p>Use this as practical pattern feedback for today.</p>
              <p>Coherence state: {field.coherenceState}</p>
              <p>{field.groundedPattern ?? "No high-friction emotional pattern detected."}</p>
            </>
          ) : (
            <>
              <p>Use this symbolically, then choose one grounded real-world action.</p>
              <p>Active Node: {field.activeNode}</p>
              <p>Active Tormentor: {field.activeTormentor ?? "None"}</p>
              <p>Resonance delta: {field.resonanceDelta ?? "N/A"}</p>
              <p>Coherence: {field.coherenceState}</p>
              <p>{field.groundedPattern ?? "No high-friction tormentor pattern detected."}</p>
            </>
          )}
          <button type="button" onClick={() => {
            setActiveStep(2);
            setHighestStep((current) => Math.max(current, 2));
          }}>Continue to coach</button>
        </section>
      )}

      {activeStep === 2 && (
        <>
          <form className="panel" aria-label="Interactive form" onSubmit={sendCoachMessage}>
            <h3>3. Coach</h3>
            <label>
              Coaching message
              <textarea value={coachInput} onChange={(e) => setCoachInput(e.target.value)} rows={4} placeholder="What feels heavy right now?" />
            </label>
            <button type="submit" disabled={!canCoach || isSendingCoach}>
              {isSendingCoach ? "Sending..." : "Send to coach"}
            </button>
          </form>
          {coachResponse && (
            <section className="panel">
              <h3>Coach response</h3>
              {coachModeNotice && <p role="status">{coachModeNotice}</p>}
              <p>{coachResponse}</p>
              <button type="button" onClick={() => {
                setActiveStep(3);
                setHighestStep((current) => Math.max(current, 3));
              }}>Continue to ritual closure</button>
            </section>
          )}
        </>
      )}

      {activeStep === 3 && (
        <section className="panel">
          <h3>4. Ritual closure</h3>
          <label>
            Optional reflection
            <textarea rows={3} value={ritualReflection} onChange={(e) => setRitualReflection(e.target.value)} placeholder="What shifted after your release + best-case embodiment ritual?" />
          </label>
          <button type="button" onClick={completeRitual} disabled={isCompletingRitual}>
            {isCompletingRitual ? "Saving..." : "Mark ritual complete"}
          </button>
          {ritualStatus && <p className="success status-message" role="status">{ritualStatus}</p>}
          {completedSteps[3] && (
            <button type="button" onClick={() => setActiveStep(4)}>Continue to action commitment</button>
          )}
        </section>
      )}

      {activeStep === 4 && (
        <section className="panel">
          <h3>5. Action commitment</h3>
          {actions.length === 0 ? (
            <p>No actions are available yet. Return to coach and request one grounded next action.</p>
          ) : (
            <ul className="action-list">
              {actions.map((action) => (
                <li key={action.id}>
                  <span>{action.actionText} <small>({action.status})</small></span>
                  {action.status === "pending" && (
                    <span className="link-row">
                      <button type="button" onClick={() => void markAction(action.id, "completed")}>Complete</button>
                      <button type="button" onClick={() => void markAction(action.id, "skipped")}>Skip</button>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <nav className="link-row" aria-label="Page links">
        <Link to="/meditation">Signature meditation</Link>
        <Link to="/rituals">Ritual library</Link>
        <Link to="/manifestation">Manifestation session</Link>
        <Link to="/milestones">Milestone archive</Link>
        <Link to="/weekly-review">Weekly review</Link>
        <Link to="/analytics">Analytics dashboard</Link>
        <Link to="/settings">Settings</Link>
        <Link to="/privacy-memory">Privacy & memory vault</Link>
      </nav>

      {error && <p className="error" role="alert">{error}</p>}
    </main>
  );
}
