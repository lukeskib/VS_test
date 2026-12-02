import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { setSession } from "../lib/session";
import { getTormentorByNumber, TORMENTORS, type TormentorDefinition } from "../data/tormentors";
import { pickThresholdStory, scoreThresholdSelections } from "../data/thresholdStories";

type Props = {
  sessionExpired: boolean;
};

type OnboardingPayload =
  | { email: string; lensMode: "grounded" | "esoteric"; memoryOptIn: boolean; disclaimerAccepted: boolean; birthDate: string }
  | {
    email: string;
    lensMode: "grounded" | "esoteric";
    memoryOptIn: boolean;
    disclaimerAccepted: boolean;
    symbolicSeed: number;
  };

const CHAMBER_TICK_MS = 1000;

function buildMirrorReflection(symbols: string[], tormentor: TormentorDefinition) {
  const symbolFragment = symbols.length > 0
    ? `You chose ${symbols.slice(0, 3).join(", ")} across the threshold.`
    : "You crossed the threshold honestly.";
  const legacy = tormentor.legacyName ? ` Legacy anchor: ${tormentor.legacyName}.` : "";
  return `${symbolFragment} The mirror sees ${tormentor.name} as your leading friction pattern.${legacy} Enter the chamber gently and keep your agency.`;
}

function composeMirrorReply(seed: string, userMessage: string) {
  const trimmed = userMessage.trim();
  if (!trimmed) return "Name one sensation in your body and one action inside your control.";
  const compact = `${seed} Mirror response: ${trimmed.slice(0, 72)}. Return to breath, release jaw/shoulders, and choose one grounded next action now.`;
  const words = compact.split(/\s+/).slice(0, 45);
  return words.join(" ");
}

export function ThresholdChamber({ sessionExpired }: Props) {
  const navigate = useNavigate();
  const [story, setStory] = useState(() => pickThresholdStory());
  const [selectedOptionIds, setSelectedOptionIds] = useState<string[]>([]);
  const [phase, setPhase] = useState<"threshold" | "mirror" | "chamber" | "doors">("threshold");
  const [manualTormentor, setManualTormentor] = useState<number | null>(null);
  const [chamberSecond, setChamberSecond] = useState(0);
  const [breathResetEnabled, setBreathResetEnabled] = useState(false);
  const [justSitMode, setJustSitMode] = useState(false);
  const [mirrorInput, setMirrorInput] = useState("");
  const [mirrorReply, setMirrorReply] = useState("");
  const [creatorSpark, setCreatorSpark] = useState("");
  const [cleanExitLogged, setCleanExitLogged] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  const [email, setEmail] = useState("");
  const [lensMode, setLensMode] = useState<"grounded" | "esoteric">("grounded");
  const [memoryOptIn, setMemoryOptIn] = useState(false);
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);
  const [birthDate, setBirthDate] = useState("");
  const [symbolicSeed, setSymbolicSeed] = useState("3");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const beat = phase === "threshold" ? story.beats[selectedOptionIds.length] : undefined;
  const thresholdResult = useMemo(() => scoreThresholdSelections(story, selectedOptionIds), [story, selectedOptionIds]);
  const selectedTormentor = useMemo(() => {
    if (manualTormentor != null) {
      return getTormentorByNumber(manualTormentor) ?? thresholdResult.topTormentor;
    }
    return thresholdResult.topTormentor;
  }, [manualTormentor, thresholdResult.topTormentor]);

  const chamberTotalSeconds = selectedTormentor.crossfadeStartSec + selectedTormentor.crossfadeDurationSec;
  const chamberMode = chamberSecond < selectedTormentor.crossfadeStartSec ? "entry" : "transmutation";
  const chamberProgress = Math.min(100, Math.round((chamberSecond / chamberTotalSeconds) * 100));

  useEffect(() => {
    if (phase !== "chamber") return;
    const timer = window.setInterval(() => {
      setChamberSecond((current) => {
        if (current >= chamberTotalSeconds) {
          window.clearInterval(timer);
          setPhase("doors");
          setStatus("Transmutation cycle complete. Choose your next door.");
          return chamberTotalSeconds;
        }
        return current + 1;
      });
    }, CHAMBER_TICK_MS);
    return () => window.clearInterval(timer);
  }, [phase, chamberTotalSeconds]);

  function chooseThresholdOption(optionId: string) {
    setSelectedOptionIds((current) => [...current, optionId]);
    setError("");
    setStatus("");
  }

  useEffect(() => {
    if (phase === "threshold" && selectedOptionIds.length === story.beats.length) {
      setPhase("mirror");
    }
  }, [phase, selectedOptionIds.length, story.beats.length]);

  function restartThreshold() {
    setStory(pickThresholdStory());
    setSelectedOptionIds([]);
    setManualTormentor(null);
    setChamberSecond(0);
    setMirrorInput("");
    setMirrorReply("");
    setCreatorSpark("");
    setCleanExitLogged(false);
    setJustSitMode(false);
    setPhase("threshold");
    setStatus("");
    setError("");
  }

  function startChamber() {
    setPhase("chamber");
    setChamberSecond(0);
    setStatus("Chamber started. You can manually override at any time.");
    setError("");
  }

  function sendMirrorMessage(event: FormEvent) {
    event.preventDefault();
    const reply = composeMirrorReply(selectedTormentor.mirrorSeed, mirrorInput);
    setMirrorReply(reply);
    setStatus("Mirror responded with a grounded reflection.");
  }

  function logCleanExit() {
    if (!creatorSpark.trim()) {
      setError("Enter one creator spark before logging clean exit.");
      return;
    }
    setCleanExitLogged(true);
    setStatus("Clean exit captured. Activate your session when ready.");
    setError("");
  }

  async function completeOnboarding(event: FormEvent) {
    event.preventDefault();
    setError("");
    setStatus("");
    setIsSubmitting(true);
    try {
      const payload: OnboardingPayload = birthDate.trim().length > 0
        ? { email, lensMode, memoryOptIn, disclaimerAccepted, birthDate }
        : { email, lensMode, memoryOptIn, disclaimerAccepted, symbolicSeed: Number(symbolicSeed) };
      const result = await api.onboarding(payload);
      setSession(result.userId, result.sessionToken);
      navigate("/today?handoff=first-checkin", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Onboarding failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function quickStartDevUser() {
    setError("");
    setStatus("");
    try {
      const result = await api.devTestUser();
      setSession(result.userId, result.sessionToken);
      setStatus(result.reused ? "Loaded existing dev test user." : "Created new dev test user.");
      navigate("/today", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Dev quick-start failed");
    }
  }

  const selectedLabels = story.beats.map((storyBeat, index) => {
    const optionId = selectedOptionIds[index];
    return storyBeat.options.find((item) => item.id === optionId)?.label;
  }).filter((value): value is string => Boolean(value));

  return (
    <main>
      <h2>Onboarding — Threshold Chamber</h2>
      {sessionExpired && <p className="error" role="alert">Your session expired. Please sign in again.</p>}

      <section className="panel threshold-shell" aria-label="Threshold flow">
        <h3>{story.title}</h3>
        {phase === "threshold" && beat && (
          <>
            <p className="status-message">Beat {selectedOptionIds.length + 1} of 3</p>
            <p>{beat.prompt}</p>
            <div className="threshold-options" role="group" aria-label={`Beat ${selectedOptionIds.length + 1} options`}>
              {beat.options.map((option) => (
                <button key={option.id} type="button" onClick={() => chooseThresholdOption(option.id)}>
                  {option.label}
                </button>
              ))}
            </div>
          </>
        )}

        {phase === "mirror" && (
          <>
            <h4>Mirror card</h4>
            <p>{buildMirrorReflection(selectedLabels, selectedTormentor)}</p>
            <p className="status-message">
              Primary match: #{selectedTormentor.number} {selectedTormentor.name}
              {selectedTormentor.legacyName ? ` (legacy: ${selectedTormentor.legacyName})` : ""}
            </p>
            <div className="link-row">
              <button type="button" onClick={startChamber}>Enter the Chamber</button>
              <button type="button" onClick={() => setManualTormentor(null)}>Use mirror pick</button>
            </div>
            <details>
              <summary>Pick manually</summary>
              <div className="manual-pick-grid">
                {[...TORMENTORS].sort((left, right) => left.number - right.number).map((tormentor) => (
                  <button
                    key={tormentor.id}
                    type="button"
                    className={manualTormentor === tormentor.number ? "is-selected" : undefined}
                    onClick={() => setManualTormentor(tormentor.number)}
                  >
                    #{tormentor.number} {tormentor.name}
                  </button>
                ))}
              </div>
            </details>
          </>
        )}

        {phase === "chamber" && (
          <section
            className={`chamber-stage ${justSitMode ? "is-just-sit" : ""}`}
            style={{
              background: chamberMode === "entry"
                ? selectedTormentor.fallbackGradientEntry
                : selectedTormentor.fallbackGradientTransmute,
            }}
          >
            {!justSitMode && (
              <>
                <p>Mode: {chamberMode === "entry" ? "Entry" : "Transmutation"}</p>
                <p>Tormentor #{selectedTormentor.number}: {selectedTormentor.name}</p>
                <p>Progress: {chamberProgress}%</p>
                <div className="progress-track" role="presentation">
                  <div className="progress-fill" style={{ width: `${chamberProgress}%` }} />
                </div>
                <div className="link-row">
                  <button type="button" onClick={() => setChamberSecond(selectedTormentor.crossfadeStartSec)}>
                    Skip to transmutation
                  </button>
                  <button type="button" onClick={() => setPhase("doors")}>Continue now</button>
                  <button type="button" onClick={() => setJustSitMode(true)}>Just Sit</button>
                </div>
              </>
            )}

            {justSitMode && (
              <div className="just-sit-overlay">
                <button type="button" onClick={() => setJustSitMode(false)}>Restore controls</button>
              </div>
            )}

            <label className="check">
              <input
                type="checkbox"
                checked={breathResetEnabled}
                onChange={(event) => setBreathResetEnabled(event.target.checked)}
              />
              Enable 4-count reset ring
            </label>
            {breathResetEnabled && <div className="breath-ring" aria-label="4-count reset ring" />}
          </section>
        )}

        {phase === "doors" && (
          <section className="branch-grid" aria-label="Open branching doors">
            <article className="panel door-panel">
              <h4>Just Sit</h4>
              <p>Collapse UI and stay with the evolving chamber field.</p>
              <button type="button" onClick={() => {
                setPhase("chamber");
                setJustSitMode(true);
              }}>
                Return to chamber canvas
              </button>
            </article>
            <article className="panel door-panel">
              <h4>Speak to the Mirror</h4>
              <form onSubmit={sendMirrorMessage}>
                <label>
                  Message
                  <textarea rows={3} value={mirrorInput} onChange={(event) => setMirrorInput(event.target.value)} />
                </label>
                <button type="submit">Reflect</button>
              </form>
              {mirrorReply && <p>{mirrorReply}</p>}
            </article>
            <article className="panel door-panel">
              <h4>Channel &amp; Exit</h4>
              <label>
                Creator spark
                <input value={creatorSpark} onChange={(event) => setCreatorSpark(event.target.value)} />
              </label>
              <button type="button" onClick={logCleanExit}>Log clean exit</button>
              {cleanExitLogged && <p className="success">Clean exit logged.</p>}
            </article>
          </section>
        )}

        <div className="link-row">
          <button type="button" onClick={restartThreshold}>Restart threshold</button>
        </div>
      </section>

      <form className="panel" aria-label="Interactive form" onSubmit={completeOnboarding}>
        <h3>Activate your session</h3>
        <p>After threshold work, activate app access with your account details.</p>
        <label>
          Email
          <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required />
        </label>
        <label>
          Lens mode
          <select value={lensMode} onChange={(event) => setLensMode(event.target.value as "grounded" | "esoteric")}>
            <option value="grounded">Grounded</option>
            <option value="esoteric">Esoteric</option>
          </select>
        </label>
        <label>
          Birth date (optional)
          <input value={birthDate} onChange={(event) => setBirthDate(event.target.value)} type="date" />
        </label>
        <label>
          Symbolic seed (1-9)
          <input
            value={symbolicSeed}
            onChange={(event) => setSymbolicSeed(event.target.value)}
            type="number"
            min={1}
            max={9}
            required={!birthDate}
          />
        </label>
        <label className="check">
          <input checked={memoryOptIn} onChange={(event) => setMemoryOptIn(event.target.checked)} type="checkbox" />
          I opt in to Transformational Memory.
        </label>
        <label className="check">
          <input
            checked={disclaimerAccepted}
            onChange={(event) => setDisclaimerAccepted(event.target.checked)}
            type="checkbox"
            required
          />
          <span>
            I accept the <Link to="/legal/terms">Terms</Link>, <Link to="/legal/privacy">Privacy Policy</Link>, and{" "}
            <Link to="/legal/symbolic-disclaimer">Symbolic Use Disclaimer</Link>.
          </span>
        </label>
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Activating..." : "Activate session"}
        </button>
      </form>

      <section className="panel">
        <h3>Development quick start</h3>
        <p>Use this only in local development to skip manual onboarding each time.</p>
        <button type="button" onClick={quickStartDevUser}>Use dev test user</button>
      </section>

      <nav className="link-row" aria-label="Page links">
        <Link to="/legal/terms">Terms</Link>
        <Link to="/legal/privacy">Privacy</Link>
        <Link to="/legal/symbolic-disclaimer">Symbolic disclaimer</Link>
        <Link to="/legal/data-deletion">Data deletion policy</Link>
      </nav>

      {status && <p className="success status-message" role="status">{status}</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </main>
  );
}
