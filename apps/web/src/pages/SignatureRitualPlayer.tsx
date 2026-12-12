import React, { useEffect, useRef, useState } from "react";
import { LENS_COPY, type LensMode } from "../config/lensCopy";
import { api } from "../lib/api";

interface RitualPhase {
  shortLabel: string;
  heading: string;
  quote: string;
}

interface SignatureRitualPlayerProps {
  ritualType?: "worst_case_best_case_reset" | "grounding_breath_60s" | "friction_recovery";
  activeNode?: number;
  lensMode?: LensMode;
  focusIntention?: string;
  audioUrl?: string;
  durationSeconds?: number;
  onExit?: () => void;
  onComplete?: () => void;
}

const RITUAL_PHASES: RitualPhase[] = [
  { shortLabel: "Grounding", heading: "Phase I • Grounding", quote: "“I arrive in my body and let the floor hold my weight.”" },
  { shortLabel: "Release", heading: "Phase II • Release", quote: "“I release the need to shrink my voice to keep a fragile peace.”" },
  { shortLabel: "Embody", heading: "Phase III • Embody", quote: "“I stand inside calm certainty, unhurried and clear.”" },
  { shortLabel: "Gratitude", heading: "Phase IV • Gratitude", quote: "“I thank the part of me that protected me until today.”" },
  { shortLabel: "Re-Anchor", heading: "Phase V • Re-Anchor", quote: "“One deliberate action seals this state into reality.”" },
];

function formatTime(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export const SignatureRitualPlayer: React.FC<SignatureRitualPlayerProps> = ({
  ritualType = "worst_case_best_case_reset",
  activeNode = 4,
  lensMode = "grounded",
  focusIntention,
  audioUrl,
  durationSeconds = 300,
  onExit,
  onComplete,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [activePhaseIndex, setActivePhaseIndex] = useState<number>(0);
  const [showReflectModal, setShowReflectModal] = useState<boolean>(false);
  const [reflection, setReflection] = useState<string>("");
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const copy = LENS_COPY[lensMode];
  const paddedNode = String(activeNode).padStart(2, "0");
  const totalMinutes = Math.max(1, Math.round(durationSeconds / 60));

  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        if (prev + 1 >= durationSeconds) {
          setIsPlaying(false);
          return durationSeconds;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isPlaying, durationSeconds]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) return;
    if (isPlaying) {
      audio.play().catch(() => undefined);
    } else {
      audio.pause();
    }
  }, [isPlaying, audioUrl]);

  useEffect(() => {
    const phaseLength = durationSeconds / RITUAL_PHASES.length;
    const computedIndex = Math.min(RITUAL_PHASES.length - 1, Math.floor(elapsedSeconds / phaseLength));
    setActivePhaseIndex(computedIndex);
  }, [elapsedSeconds, durationSeconds]);

  const handleScrub = (deltaSeconds: number) => {
    const nextTime = Math.max(0, Math.min(durationSeconds, elapsedSeconds + deltaSeconds));
    setElapsedSeconds(nextTime);
    if (audioRef.current && audioUrl) audioRef.current.currentTime = nextTime;
  };

  const handleSelectPhase = (idx: number) => {
    setActivePhaseIndex(idx);
    const phaseStart = Math.floor((durationSeconds / RITUAL_PHASES.length) * idx);
    setElapsedSeconds(phaseStart);
    if (audioRef.current && audioUrl) audioRef.current.currentTime = phaseStart;
  };

  const handleSaveCompletion = async () => {
    setErrorMessage("");
    setIsSaving(true);
    try {
      await api.completeRitual({
        ritual_type: ritualType,
        duration_seconds: elapsedSeconds,
        completed: true,
        post_ritual_reflection: reflection.trim() || null,
      });
      setShowReflectModal(false);
      onComplete?.();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to save ritual completion.");
    } finally {
      setIsSaving(false);
    }
  };

  const progressPercent = Math.min(100, (elapsedSeconds / durationSeconds) * 100);
  const currentPhase = RITUAL_PHASES[activePhaseIndex];
  const breathCue = !isPlaying ? "Paused" : Math.floor(elapsedSeconds / 3) % 2 === 0 ? "Inhale Slowly" : "Exhale Softly";

  return (
    <div className="min-h-screen w-full max-w-md mx-auto flex flex-col justify-between bg-deep-obsidian text-warm-cream font-body antialiased px-page-margin py-gutter-lg relative">
      {audioUrl && <audio ref={audioRef} src={audioUrl} preload="metadata" />}

      <header className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <button
            type="button"
            onClick={onExit}
            aria-label="Return to Daily Field"
            className="inline-flex items-center gap-1 text-muted-warm-gray hover:text-warm-cream transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span className="font-label text-label-md">Exit</span>
          </button>
          <span className="font-mono text-mono-sm text-muted-warm-gray uppercase tabular-nums">
            {copy.nodePrefix} {paddedNode} • {totalMinutes} Min Ritual
          </span>
          <span className="w-10" aria-hidden="true" />
        </div>

        <nav aria-label="Ritual phases" className="grid grid-cols-5 gap-1.5 items-center">
          {RITUAL_PHASES.map((phase, idx) => {
            const isReached = idx <= activePhaseIndex;
            const isCurrent = idx === activePhaseIndex;
            return (
              <button key={phase.shortLabel} type="button" onClick={() => handleSelectPhase(idx)} className="flex flex-col items-center gap-1.5 text-center">
                <span className={`w-full h-0.5 rounded-full transition-colors duration-state-change ${isReached ? "bg-brushed-gold" : "bg-surface-container-highest"}`} />
                <span className={`font-label text-label-sm transition-colors duration-state-change ${isCurrent ? "text-warm-cream" : "text-muted-warm-gray"}`}>
                  {phase.shortLabel}
                </span>
              </button>
            );
          })}
        </nav>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center gap-gutter-xl py-gutter-lg">
        {errorMessage && (
          <p role="alert" className="bg-error-container border border-error text-on-error-container px-3 py-2 rounded-md font-label text-label-md">
            {errorMessage}
          </p>
        )}
        <div className="relative w-60 h-60 flex items-center justify-center">
          <svg className="w-full h-full text-brushed-gold" viewBox="0 0 240 240" fill="none" aria-hidden="true">
            <circle cx="120" cy="120" r="108" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
            <circle cx="120" cy="120" r="88" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1" className={isPlaying ? "animate-ritual-breath" : ""} />
            <circle cx="120" cy="120" r="64" stroke="currentColor" strokeOpacity="0.35" strokeWidth="0.75" className={isPlaying ? "animate-ritual-breath" : ""} />
            <polygon points="120,34 194,163 46,163" stroke="currentColor" strokeOpacity="0.25" strokeWidth="0.75" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="font-label text-label-md text-warm-cream uppercase tracking-widest">{breathCue}</span>
          </div>
        </div>

        <section className="flex flex-col items-center text-center gap-gutter-sm px-gutter-sm max-w-sm">
          <span className="font-mono text-mono-sm text-muted-warm-gray uppercase">{currentPhase.heading}</span>
          <blockquote className="font-display text-display-lg-mobile text-warm-cream text-balance">
            {activePhaseIndex === 1 && focusIntention ? `“${focusIntention}”` : currentPhase.quote}
          </blockquote>
        </section>
      </main>

      <footer className="flex flex-col gap-gutter-lg pb-gutter-sm">
        <div className="flex flex-col gap-gutter-md items-center">
          <div className="w-full flex items-center justify-between gap-gutter-sm">
            <span className="font-mono text-mono-sm text-muted-warm-gray tabular-nums">{formatTime(elapsedSeconds)}</span>
            <div className="flex-1 h-1 rounded-full bg-surface-container-highest overflow-hidden">
              <div className="h-full bg-brushed-gold rounded-full transition-all duration-state-change" style={{ width: `${progressPercent}%` }} />
            </div>
            <span className="font-mono text-mono-sm text-muted-warm-gray tabular-nums">{formatTime(durationSeconds)}</span>
          </div>

          <div className="flex items-center justify-center gap-gutter-xl">
            <button
              type="button"
              onClick={() => handleScrub(-15)}
              aria-label="Rewind 15 seconds"
              className="w-11 h-11 rounded-full border border-brushed-gold/25 bg-charcoal-surface text-warm-cream flex items-center justify-center hover:border-brushed-gold/60 transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                replay_10
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? "Pause meditation" : "Play meditation"}
              className="w-14 h-14 rounded-full bg-brushed-gold text-on-primary flex items-center justify-center hover:bg-gold-80 transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                {isPlaying ? "pause" : "play_arrow"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleScrub(15)}
              aria-label="Forward 15 seconds"
              className="w-11 h-11 rounded-full border border-brushed-gold/25 bg-charcoal-surface text-warm-cream flex items-center justify-center hover:border-brushed-gold/60 transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                forward_10
              </span>
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsPlaying(false);
            setShowReflectModal(true);
          }}
          className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded bg-charcoal-surface border border-brushed-gold/25 text-warm-cream font-label text-label-lg hover:border-brushed-gold/60 transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-title-md text-brushed-gold" aria-hidden="true">
            auto_awesome
          </span>
          <span>Complete &amp; Reflect</span>
        </button>
      </footer>

      {showReflectModal && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-deep-obsidian/85 px-page-margin">
          <div className="w-full max-w-sm rounded-md bg-charcoal-surface border border-brushed-gold/25 p-page-margin flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-warm-cream">Seal the Shift</h2>
            <p className="font-body text-body-md text-muted-warm-gray">What softened or became clear during this practice? (Optional)</p>
            <textarea
              rows={3}
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder="One sentence to anchor this state..."
              className="w-full rounded bg-deep-obsidian border border-brushed-gold/25 p-3 font-body text-body-md text-warm-cream placeholder:text-muted-warm-gray focus:border-brushed-gold focus:outline-none"
            />
            <div className="flex items-center justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => setShowReflectModal(false)}
                className="px-4 py-2 rounded border border-brushed-gold/25 font-label text-label-md text-warm-cream hover:bg-surface-container-high"
              >
                Back
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void handleSaveCompletion()}
                className="px-4 py-2 rounded bg-brushed-gold text-on-primary font-label text-label-md hover:bg-gold-80 disabled:opacity-50"
              >
                {isSaving ? "Saving..." : "Save & Return"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
