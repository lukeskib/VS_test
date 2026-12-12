import React, { useEffect, useState } from "react";
import { LENS_COPY, type LensMode } from "../config/lensCopy";
import type { AppRoute } from "../components/BottomNav";
import { api } from "../lib/api";

interface SovereignAction {
  id: string;
  action_text: string;
  status: "pending" | "completed" | "skipped";
}

interface DailyFieldData {
  active_node: number;
  esoteric_label: string;
  grounded_label: string;
  chamber_number?: number;
  summary_grounded: string;
  summary_esoteric: string;
}

interface TodayDailyFieldProps {
  starBalance?: number;
  initialLensMode?: LensMode;
  onLensChange?: (mode: LensMode) => void;
  onNavigate?: (route: AppRoute) => void;
  onActiveNodeChange?: (node: number) => void;
}

const MOOD_OPTIONS = ["Grounded", "Guarded", "Restless", "Clear", "Overwhelmed"] as const;

const DEFAULT_FIELD: DailyFieldData = {
  active_node: 4,
  esoteric_label: "Avoidance → Will",
  grounded_label: "Avoidance → Action",
  chamber_number: 4,
  summary_grounded:
    "The emotional weather is quiet yet taut—hesitation around one unmade decision is draining clean focus. Meet the friction directly before noon.",
  summary_esoteric:
    "Solar Gate 04 asks for sovereign will over protective delay. What you postpone in the unseen field echoes louder until you choose.",
};

const DEFAULT_ACTIONS: SovereignAction[] = [
  { id: "1", action_text: "Send the clear boundary note on the Q1 retainer scope.", status: "completed" },
  { id: "2", action_text: "Complete 5-minute Worst-Case Release before opening inbox.", status: "pending" },
  { id: "3", action_text: "Protect 20 minutes of silent walk without audio input.", status: "pending" },
];

export const TodayDailyField: React.FC<TodayDailyFieldProps> = ({
  starBalance = 3,
  initialLensMode = "grounded",
  onLensChange,
  onNavigate,
  onActiveNodeChange,
}) => {
  const [lensMode, setLensMode] = useState<LensMode>(initialLensMode);
  const [energyLevel, setEnergyLevel] = useState<number>(6);
  const [emotionalIntensity, setEmotionalIntensity] = useState<number>(4);
  const [selectedMood, setSelectedMood] = useState<string>("Grounded");
  const [isSubmittingCheckin, setIsSubmittingCheckin] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [field, setField] = useState<DailyFieldData>(DEFAULT_FIELD);
  const [actions, setActions] = useState<SovereignAction[]>(DEFAULT_ACTIONS);

  const copy = LENS_COPY[lensMode];
  const todayLabel = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" })
    .format(new Date())
    .replace(",", " •");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = (await api.fieldToday()) as {
          lens_mode?: LensMode;
          field?: DailyFieldData;
          actions?: SovereignAction[];
        };
        if (!active) return;
        if (data.field) {
          setField(data.field);
          onActiveNodeChange?.(data.field.active_node);
        }
        if (Array.isArray(data.actions)) {
          setActions(data.actions);
        } else {
          try {
            const listed = (await api.listActions()) as Array<{
              id: string;
              actionText: string;
              status: "pending" | "completed" | "skipped";
            }>;
            if (active && Array.isArray(listed) && listed.length > 0) {
              setActions(
                listed.map((item) => ({
                  id: item.id,
                  action_text: item.actionText,
                  status: item.status,
                })),
              );
            }
          } catch {
            // Keep default actions if optional listing fails.
          }
        }
        if (data.lens_mode) setLensMode(data.lens_mode);
      } catch (error) {
        if (!active) return;
        setErrorMessage(error instanceof Error ? error.message : "Unable to load daily field.");
      }
    })();
    return () => {
      active = false;
    };
  }, [onActiveNodeChange]);

  const handleLensToggle = async (nextLens: LensMode) => {
    setErrorMessage("");
    setLensMode(nextLens);
    onLensChange?.(nextLens);
    try {
      await api.updateUserPreferences({ lens_mode: nextLens });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to save lens mode.");
    }
  };

  const handleBeginCheckIn = async () => {
    setErrorMessage("");
    setIsSubmittingCheckin(true);
    try {
      await api.checkin({
        mood_label: selectedMood.toLowerCase(),
        energy_level: energyLevel,
        emotional_intensity: emotionalIntensity,
      });
      onNavigate?.("/coach");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Check-in failed.");
    } finally {
      setIsSubmittingCheckin(false);
    }
  };

  const handleToggleAction = async (action: SovereignAction) => {
    setErrorMessage("");
    const nextStatus: SovereignAction["status"] = action.status === "completed" ? "pending" : "completed";
    setActions((prev) => prev.map((item) => (item.id === action.id ? { ...item, status: nextStatus } : item)));
    try {
      await api.updateAction(action.id, nextStatus);
    } catch (error) {
      setActions((prev) => prev.map((item) => (item.id === action.id ? { ...item, status: action.status } : item)));
      setErrorMessage(error instanceof Error ? error.message : "Unable to update action.");
    }
  };

  const completedCount = actions.filter((a) => a.status === "completed").length;
  const paddedNode = String(field.active_node).padStart(2, "0");
  const paddedChamber = field.chamber_number ? String(field.chamber_number).padStart(2, "0") : null;

  return (
    <div className="min-h-screen w-full max-w-md mx-auto flex flex-col bg-deep-obsidian text-warm-cream font-body antialiased relative">
      <header className="sticky top-0 z-20 bg-deep-obsidian border-b border-brushed-gold/25 px-page-margin py-3 flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-xs min-w-0">
          <svg className="w-4 h-4 text-brushed-gold shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.2" />
            <path
              d="M12 3L14.2 9.8L21 12L14.2 14.2L12 21L9.8 14.2L3 12L9.8 9.8L12 3Z"
              stroke="currentColor"
              strokeWidth="1.2"
            />
          </svg>
          <span className="font-headline text-title-lg text-warm-cream tracking-tight whitespace-nowrap">Sovereign Architect</span>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <div
            role="group"
            aria-label="Lens Mode"
            className="inline-flex items-center rounded-full bg-charcoal-surface border border-brushed-gold/25 p-0.5"
          >
            {(["grounded", "esoteric"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={lensMode === mode}
                onClick={() => void handleLensToggle(mode)}
                className={`px-2.5 py-1 rounded-full font-label text-label-sm capitalize transition-colors duration-state-change ${
                  lensMode === mode ? "bg-primary-container text-on-primary-container" : "text-muted-warm-gray hover:text-warm-cream"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onNavigate?.("/sanctuary")}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-charcoal-surface border border-brushed-gold/25 font-mono text-mono-sm text-warm-cream tabular-nums hover:border-brushed-gold/60 transition-colors duration-state-change"
          >
            <span className="text-brushed-gold" aria-hidden="true">
              ✦
            </span>
            <span>
              {starBalance} {copy.starUnit}
            </span>
          </button>
        </div>
      </header>

      <main className="flex-1 px-page-margin pt-gutter-lg pb-28 flex flex-col gap-gutter-lg">
        {errorMessage && (
          <p role="alert" className="bg-error-container border border-error text-on-error-container px-3 py-2 rounded-md font-label text-label-md">
            {errorMessage}
          </p>
        )}

        <section className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-sm text-muted-warm-gray uppercase">{todayLabel}</span>
          <h1 className="font-display text-display-lg-mobile text-warm-cream text-balance">{lensMode === "esoteric" ? "Daily Field" : "Today"}</h1>
        </section>

        <article className="bg-charcoal-surface border border-brushed-gold/25 rounded-md p-page-margin flex flex-col gap-gutter-md relative overflow-hidden">
          <svg
            className="absolute -top-6 -right-6 w-28 h-28 text-brushed-gold opacity-15 pointer-events-none"
            viewBox="0 0 100 100"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="50" cy="50" r="42" stroke="currentColor" strokeWidth="0.75" />
            <circle cx="50" cy="50" r="28" stroke="currentColor" strokeWidth="0.75" />
            <polygon points="50,8 86,71 14,71" stroke="currentColor" strokeWidth="0.75" />
          </svg>

          <header className="flex flex-col gap-gutter-xs relative z-10">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-md text-muted-warm-gray">{copy.dailyReadingTitle}</span>
              {paddedChamber && (
                <span className="font-mono text-mono-sm text-muted-warm-gray tabular-nums">
                  {copy.chamberLabel} {paddedChamber}
                </span>
              )}
            </div>
            <h2 className="font-headline text-headline-lg text-warm-cream text-balance">
              {copy.nodePrefix} {paddedNode}: {lensMode === "esoteric" ? field.esoteric_label : field.grounded_label}
            </h2>
          </header>

          <p className="font-body text-body-md text-warm-cream text-pretty relative z-10">
            {lensMode === "esoteric" ? field.summary_esoteric : field.summary_grounded}
          </p>

          <footer className="pt-gutter-xs relative z-10">
            <button
              type="button"
              disabled={isSubmittingCheckin}
              onClick={() => void handleBeginCheckIn()}
              className="w-full inline-flex items-center justify-center px-gutter-lg py-3 rounded bg-brushed-gold text-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-gold-80 disabled:opacity-60"
            >
              {isSubmittingCheckin ? "Opening Coach..." : "Begin Daily Check-In"}
            </button>
          </footer>
        </article>

        <section className="bg-charcoal-surface border border-brushed-gold/25 rounded-md p-page-margin flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-warm-cream">Energy Check-In</h2>
            <span className="font-label text-label-md text-muted-warm-gray">Internal State</span>
          </header>
          <div className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-muted-warm-gray">Energy</span>
                <span className="font-mono text-mono-sm text-warm-cream tabular-nums">{energyLevel} / 10</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                step={1}
                value={energyLevel}
                onChange={(e) => setEnergyLevel(Number(e.target.value))}
                className="w-full h-1.5 rounded-full bg-surface-container-highest accent-brushed-gold cursor-pointer"
              />
            </label>

            <label className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-muted-warm-gray">Emotional Intensity</span>
                <span className="font-mono text-mono-sm text-warm-cream tabular-nums">{emotionalIntensity} / 10</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                step={1}
                value={emotionalIntensity}
                onChange={(e) => setEmotionalIntensity(Number(e.target.value))}
                className="w-full h-1.5 rounded-full bg-surface-container-highest accent-brushed-gold cursor-pointer"
              />
            </label>
          </div>

          <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
            <span className="font-label text-label-md text-muted-warm-gray">Current Tone</span>
            <div className="flex flex-wrap gap-gutter-sm" role="group" aria-label="Mood selection">
              {MOOD_OPTIONS.map((mood) => {
                const isSelected = selectedMood === mood;
                return (
                  <button
                    key={mood}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedMood(mood)}
                    className={`inline-flex items-center px-3 py-1.5 rounded-full border font-label text-label-md transition-colors duration-state-change ${
                      isSelected
                        ? "bg-primary-container text-on-primary-container border-brushed-gold"
                        : "bg-surface-container-high text-muted-warm-gray border-brushed-gold/25 hover:text-warm-cream hover:border-brushed-gold/60"
                    }`}
                  >
                    {mood}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section className="bg-charcoal-surface border border-brushed-gold/25 rounded-md p-page-margin flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-warm-cream">Sovereign Actions</h2>
            <span className="font-mono text-mono-sm text-muted-warm-gray tabular-nums">
              {completedCount} / {actions.length}
            </span>
          </header>

          <ul className="flex flex-col gap-gutter-sm">
            {actions.map((action) => {
              const isChecked = action.status === "completed";
              return (
                <li key={action.id}>
                  <button
                    type="button"
                    aria-pressed={isChecked}
                    onClick={() => void handleToggleAction(action)}
                    className="w-full flex items-start gap-3 p-3 rounded bg-surface-container-low border border-brushed-gold/25 text-left transition-colors duration-state-change hover:border-brushed-gold/50"
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors duration-state-change ${
                        isChecked ? "border-brushed-gold bg-brushed-gold text-on-primary" : "border-brushed-gold/60 bg-transparent text-transparent"
                      }`}
                    >
                      <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                        check
                      </span>
                    </span>
                    <span className={`font-body text-body-md text-pretty ${isChecked ? "text-muted-warm-gray line-through" : "text-warm-cream"}`}>
                      {action.action_text}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </main>
    </div>
  );
};
