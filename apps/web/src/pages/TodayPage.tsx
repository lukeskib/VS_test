import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import { getUserId } from "../lib/session";
import { clearCalibrationContext, loadCalibrationContext } from "../lib/calibration-context";
import { generateRitualMeditationPlan, saveRitualMeditationPlan } from "../lib/ritual-meditation";
import { composeReflection } from "../lib/reflection-composer";

type FieldResponse = {
  lensMode: "grounded" | "esoteric";
  activeNode: number;
  activeTormentor?: number;
  resonanceDelta?: number;
  coherenceState: string;
  groundedPattern?: string;
};

type Action = { id: string; actionText: string; status: "pending" | "completed" | "skipped" };
type CoachTurn = { role: "user" | "coach"; content: string };

type CommitmentForm = {
  commitmentText: string;
  completionSignal: string;
  fallbackIfBlocked: string;
  alignmentScore: number;
};

const completionSignals = [
  "Task shipped/posted",
  "Message sent",
  "Calendar block completed",
  "Decision logged in writing",
];

const fallbackOptions = [
  "Do a 5-minute micro-action now",
  "Reduce scope by 50% and continue",
  "Ask for one concrete support step",
  "Switch to body reset + resume in 15 minutes",
];

const releasePromptOptions = [
  "I am behind and cannot recover",
  "If this is imperfect, I should not begin",
  "I need certainty before action",
  "My fear means I am not ready",
];

const releaseMethodOptions = [
  "4 rounds coherent breath",
  "Somatic shake + exhale",
  "Pattern naming and verbal release",
  "Body scan with shoulder/jaw release",
];

const transmutationIntentOptions = [
  "calm precision",
  "sovereign action",
  "heart-led clarity",
  "grounded momentum",
];

const metaphysicalCounterpartOptions = [
  "future sovereign self",
  "guardian strategist",
  "compassionate alchemist",
  "steady architect",
];

const ceremonySteps = [
  { label: "Calibration" },
  { label: "Field reading" },
  { label: "Coach" },
  { label: "Ritual transmutation" },
  { label: "Action commitment" },
];

function suggestCommitment(field: FieldResponse | null, calibrationName: string) {
  if (!field) return `Move one concrete task forward in alignment with ${calibrationName}.`;
  if (field.activeTormentor != null) {
    return `Address tormentor ${field.activeTormentor} with one grounded action before end of day.`;
  }
  if (field.groundedPattern) {
    return `Transmute pattern "${field.groundedPattern.replace("Pattern: ", "")}" into one tangible action now.`;
  }
  return `Take one calm, practical next step that proves agency today.`;
}

function buildCoachMessageWithThreshold(input: string, context: ReturnType<typeof loadCalibrationContext>) {
  if (!context) return input;
  const symbols = context.selectedSymbols.slice(0, 3).join(", ");
  const contextLine =
    `[Threshold context] Tormentor #${context.tormentorNumber}: ${context.tormentorName}${context.tormentorLegacyName ? ` (legacy: ${context.tormentorLegacyName})` : ""}; Symbols: ${symbols}; Mirror seed: ${context.mirrorSeed}; Creator spark: ${context.creatorSpark ?? "not provided"}.`;
  return `${contextLine}\n\n${input}`;
}

export function TodayPage() {
  const userId = getUserId();
  const [searchParams] = useSearchParams();
  const calibrationContext = useMemo(() => loadCalibrationContext(), []);
  const [field, setField] = useState<FieldResponse | null>(null);
  const [coachInput, setCoachInput] = useState("");
  const [coachResponse, setCoachResponse] = useState("");
  const [coachThread, setCoachThread] = useState<CoachTurn[]>([]);
  const [actions, setActions] = useState<Action[]>([]);
  const [ritualReflection, setRitualReflection] = useState("");
  const [ritualStatus, setRitualStatus] = useState("");
  const [isSendingCoach, setIsSendingCoach] = useState(false);
  const [isCompletingRitual, setIsCompletingRitual] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [coachModeNotice, setCoachModeNotice] = useState("");
  const [transitionNotice, setTransitionNotice] = useState("");
  const [activeStep, setActiveStep] = useState(0);
  const [highestStep, setHighestStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<boolean[]>(() => ceremonySteps.map(() => false));
  const [zeroPointSummary, setZeroPointSummary] = useState("");
  const [commitment, setCommitment] = useState<CommitmentForm>({
    commitmentText: "",
    completionSignal: completionSignals[0],
    fallbackIfBlocked: fallbackOptions[0],
    alignmentScore: 7,
  });
  const [releasePrompt, setReleasePrompt] = useState(releasePromptOptions[0]);
  const [releaseMethod, setReleaseMethod] = useState(releaseMethodOptions[0]);
  const [transmutationIntent, setTransmutationIntent] = useState(transmutationIntentOptions[0]);
  const [metaphysicalCounterpart, setMetaphysicalCounterpart] = useState(metaphysicalCounterpartOptions[0]);
  const autoAdvanceTimer = useRef<number | null>(null);
  const showOnboardingHandoffCue = searchParams.get("handoff") === "first-checkin" && activeStep === 0;

  const canCoach = useMemo(() => coachInput.trim().length > 0, [coachInput]);
  const reflection = useMemo(
    () => {
      if (!calibrationContext) {
        return composeReflection({
          thresholdAnswers: [],
          calibrationTormentorName: "calibration context",
          activeTormentor: field?.activeTormentor,
          groundedPattern: field?.groundedPattern,
          coachInput,
          ritualCategoryFields: {
            releasePrompt,
            releaseMethod,
            transmutationIntent,
            metaphysicalCounterpart,
          },
        });
      }
      return composeReflection({
        thresholdAnswers: calibrationContext.selectedSymbols,
        calibrationTormentorName: calibrationContext.tormentorName,
        activeTormentor: field?.activeTormentor,
        groundedPattern: field?.groundedPattern,
        coachInput,
        ritualCategoryFields: {
          releasePrompt,
          releaseMethod,
          transmutationIntent,
          metaphysicalCounterpart,
        },
      });
    },
    [calibrationContext, coachInput, field?.activeTormentor, field?.groundedPattern, metaphysicalCounterpart, releaseMethod, releasePrompt, transmutationIntent],
  );

  if (!userId) return <Navigate to="/onboarding" replace />;
  if (!calibrationContext) return <Navigate to="/calibrate" replace />;

  const loadActions = async () => {
    try {
      const response = (await api.listActions()) as { actions: Action[] };
      setActions(response.actions ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load actions");
    }
  };

  const loadField = async () => {
    try {
      const today = (await api.fieldToday()) as FieldResponse;
      setField(today);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load field reading");
    }
  };

  useEffect(() => {
    void loadActions();
    void loadField();
  }, []);

  useEffect(() => {
    setCommitment((current) => ({
      ...current,
      commitmentText: suggestCommitment(field, calibrationContext.tormentorName),
    }));
  }, [field, calibrationContext.tormentorName]);

  useEffect(() => {
    return () => {
      if (autoAdvanceTimer.current != null) {
        window.clearTimeout(autoAdvanceTimer.current);
      }
    };
  }, []);

  function markCompleted(step: number) {
    setCompletedSteps((current) =>
      current.map((completed, index) => (index === step ? true : completed)),
    );
  }

  function moveToStep(step: number) {
    if (step <= highestStep) {
      setActiveStep(step);
      setError("");
      setSuccess("");
      setTransitionNotice("");
    }
  }

  function queueAutoAdvance(nextStep: number, message: string) {
    setTransitionNotice(message);
    if (autoAdvanceTimer.current != null) window.clearTimeout(autoAdvanceTimer.current);
    autoAdvanceTimer.current = window.setTimeout(() => {
      setActiveStep(nextStep);
      setHighestStep((current) => Math.max(current, nextStep));
      setTransitionNotice("");
    }, 1400);
  }

  async function sendCoachMessage(event: FormEvent) {
    event.preventDefault();
    if (!canCoach) return;
    setError("");
    setSuccess("");
    setCoachModeNotice("");
    setIsSendingCoach(true);
    try {
      const message = `${reflection.deepCoachInvocation}\n\n${buildCoachMessageWithThreshold(coachInput, calibrationContext)}`;
      const history = coachThread.slice(-12).map((turn) => ({
        role: turn.role === "coach" ? "assistant" : "user",
        content: turn.content,
      }));
      const response = (await api.coachMessage({ message, history })) as {
        response: string;
        reply?: string;
        coachMode?: "fallback" | "provider";
        degradedDepth?: boolean;
      };
      const coachReply = response.reply ?? response.response;
      setCoachResponse(coachReply);
      setCoachThread((current) => [...current, { role: "user", content: message }, { role: "coach", content: coachReply }]);
      if (response.coachMode === "fallback" && response.degradedDepth === true) {
        setCoachModeNotice("Coach is in resilient safety mode with reduced depth. You can continue, but responses may be brief.");
      }
      await loadActions();
      markCompleted(2);
      setSuccess("Coach guidance received.");
      queueAutoAdvance(3, "Preparing ritual transmutation step…");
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
      await api.completeRitual({ reflection: ritualReflection.trim() || undefined });
      setRitualStatus("Ritual completion recorded.");
      markCompleted(3);
      setSuccess("Ritual transmutation recorded.");
      queueAutoAdvance(4, "Opening structured action commitment…");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to complete ritual");
    } finally {
      setIsCompletingRitual(false);
    }
  }

  function saveRitualMeditationDraft() {
    saveRitualMeditationPlan(
      generateRitualMeditationPlan({
        nonServingThought: releasePrompt,
        releaseMethod,
        transmutationIntent,
        metaphysicalCounterpart,
        calibrationAnchor: calibrationContext.creatorSpark,
      }),
    );
    setSuccess("Dynamic meditation draft generated. Open Ritual Library or Signature Meditation to use it.");
  }

  function synthesizeZeroPointExit() {
    const lastAction = actions.find((action) => action.status === "completed") ?? actions[0];
    const lines = [
      `Tormentor focus: #${calibrationContext.tormentorNumber} ${calibrationContext.tormentorName}.`,
      `Pattern released: ${releasePrompt}.`,
      `Transmutation vector: ${transmutationIntent} via ${metaphysicalCounterpart}.`,
      `Commitment: ${commitment.commitmentText}.`,
      `Completion signal: ${commitment.completionSignal}.`,
      `Fallback if blocked: ${commitment.fallbackIfBlocked}.`,
      `Alignment score: ${commitment.alignmentScore}/10.`,
      `Grounded next action: ${lastAction?.actionText ?? "No action captured yet."}`,
    ];
    setZeroPointSummary(lines.join(" "));
  }

  return (
    <main>
      <h2>Today — guided ceremony</h2>
      {showOnboardingHandoffCue && (
        <p className="success" role="status">
          Calibration complete. Start your ceremony.
        </p>
      )}
      <p className="status-message" role="status">
        Calibration context: #{calibrationContext.tormentorNumber} {calibrationContext.tormentorName}
        {calibrationContext.tormentorLegacyName ? ` (legacy: ${calibrationContext.tormentorLegacyName})` : ""}.
      </p>
      {transitionNotice && <p className="status-message" role="status">{transitionNotice}</p>}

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
        <section className="panel">
          <h3>1. Calibration</h3>
          <p>Your calibration is locked for this ceremony. Continue to your field reading.</p>
          <div className="link-row">
            <button type="button" onClick={() => {
              markCompleted(0);
              setActiveStep(1);
              setHighestStep((current) => Math.max(current, 1));
            }}>
              Continue to field reading
            </button>
            <button type="button" onClick={() => {
              clearCalibrationContext();
              window.location.assign("/calibrate");
            }}>
              Recalibrate
            </button>
          </div>
        </section>
      )}

      {activeStep === 1 && field && (
        <section className="panel">
          <h3>2. Field reading</h3>
          <p><strong>Pattern summary:</strong> {reflection.patternSummary}</p>
          <p><strong>Why it matters now:</strong> {reflection.whyItMattersNow}</p>
          <p><strong>Transmutation reframe:</strong> {reflection.transmutationReframe}</p>
          <p><strong>Action cue:</strong> {reflection.actionCue}</p>
          {field.lensMode === "esoteric" && (
            <p>
              Symbolic detail — Node {field.activeNode}, Tormentor {field.activeTormentor ?? "None"},
              Resonance {field.resonanceDelta ?? "N/A"}, Coherence {field.coherenceState}.
            </p>
          )}
          <button type="button" onClick={() => {
            markCompleted(1);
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
              }}>Continue to ritual transmutation</button>
            </section>
          )}
        </>
      )}

      {activeStep === 3 && (
        <section className="panel">
          <h3>4. Ritual transmutation</h3>
          <label>
            Non-serving thought
            <select value={releasePrompt} onChange={(event) => setReleasePrompt(event.target.value)}>
              {releasePromptOptions.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </label>
          <label>
            Guided release method
            <select value={releaseMethod} onChange={(event) => setReleaseMethod(event.target.value)}>
              {releaseMethodOptions.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </label>
          <label>
            Transmutation intent
            <select value={transmutationIntent} onChange={(event) => setTransmutationIntent(event.target.value)}>
              {transmutationIntentOptions.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </label>
          <label>
            Metaphysical counterpart
            <select value={metaphysicalCounterpart} onChange={(event) => setMetaphysicalCounterpart(event.target.value)}>
              {metaphysicalCounterpartOptions.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </label>
          <label>
            Reflection
            <textarea rows={3} value={ritualReflection} onChange={(e) => setRitualReflection(e.target.value)} placeholder="What shifted as you released and transmuted?" />
          </label>
          <div className="link-row">
            <button type="button" onClick={saveRitualMeditationDraft}>Generate dynamic meditation</button>
            <button type="button" onClick={completeRitual} disabled={isCompletingRitual}>
              {isCompletingRitual ? "Saving..." : "Mark ritual complete"}
            </button>
          </div>
          {ritualStatus && <p className="success status-message" role="status">{ritualStatus}</p>}
        </section>
      )}

      {activeStep === 4 && (
        <section className="panel">
          <h3>5. Action commitment</h3>
          <label>
            Commitment text
            <textarea
              rows={2}
              value={commitment.commitmentText}
              onChange={(event) => setCommitment((current) => ({ ...current, commitmentText: event.target.value }))}
            />
          </label>
          <label>
            Completion signal
            <select
              value={commitment.completionSignal}
              onChange={(event) => setCommitment((current) => ({ ...current, completionSignal: event.target.value }))}
            >
              {completionSignals.map((signal) => <option key={signal} value={signal}>{signal}</option>)}
            </select>
          </label>
          <label>
            Fallback if blocked
            <select
              value={commitment.fallbackIfBlocked}
              onChange={(event) => setCommitment((current) => ({ ...current, fallbackIfBlocked: event.target.value }))}
            >
              {fallbackOptions.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </label>
          <label>
            Alignment score (1-10)
            <input
              type="number"
              min={1}
              max={10}
              value={commitment.alignmentScore}
              onChange={(event) =>
                setCommitment((current) => ({ ...current, alignmentScore: Number(event.target.value) || 1 }))
              }
            />
          </label>

          {actions.length > 0 && (
            <>
              <h4>Coach actions</h4>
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
            </>
          )}

          <button type="button" onClick={synthesizeZeroPointExit}>Synthesize zero-point exit</button>
          {zeroPointSummary && <p>{zeroPointSummary}</p>}
        </section>
      )}

      <nav className="link-row" aria-label="Page links">
        <Link to="/meditation">Signature meditation</Link>
        <Link to="/rituals">Ritual library</Link>
        <Link to="/manifestation">Manifestation session</Link>
        <Link to="/milestones">Milestone archive</Link>
        <Link to="/weekly-review">Weekly review</Link>
        <Link to="/analytics">Analytics dashboard</Link>
        <Link to="/vault">Constellation vault</Link>
        <Link to="/settings">Settings</Link>
        <Link to="/privacy-memory">Privacy & memory vault</Link>
      </nav>
    </main>
  );
}
