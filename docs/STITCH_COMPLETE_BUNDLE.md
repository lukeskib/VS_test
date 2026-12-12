# Sovereign Architect — Complete Stitch UI/UX Bundle

Save this entire block as a single file in your workspace: `docs/STITCH_COMPLETE_BUNDLE.md`.
Each file is included in full with zero omissions.

## File 1: apps/web/tailwind.config.ts

```ts
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        "deep-obsidian": "#0A0A0C",
        "charcoal-surface": "#141418",
        "brushed-gold": "#D4AF37",
        "warm-cream": "#F5F0E6",
        "muted-warm-gray": "#A8A29E",
        primary: "#D4AF37",
        "on-primary": "#241A00",
        "primary-container": "#3C2F00",
        "on-primary-container": "#FFE088",
        secondary: "#BEAA74",
        "on-secondary": "#241A00",
        surface: "#0A0A0C",
        "surface-container-low": "#101014",
        "surface-container": "#141418",
        "surface-container-high": "#1B1B1F",
        "surface-container-highest": "#26262B",
        "on-surface": "#F5F0E6",
        "on-surface-variant": "#A8A29E",
        outline: "#544519",
        "outline-variant": "#363020",
        error: "#9D3F52",
        "on-error": "#FFFFFF",
        "error-container": "#400013",
        "on-error-container": "#FFD9DD",
        "gold-10": "#241A00",
        "gold-20": "#3C2F00",
        "gold-30": "#574500",
        "gold-60": "#AF8D11",
        "gold-80": "#E9C349",
        "gold-90": "#FFE088",
      },
      borderRadius: {
        sm: "4px",
        DEFAULT: "8px",
        md: "12px",
        lg: "16px",
        xl: "24px",
        full: "9999px",
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        section: "40px",
        "page-margin": "20px",
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', "Georgia", "serif"],
        headline: ['"Cormorant Garamond"', "Georgia", "serif"],
        title: ['"Cormorant Garamond"', "Georgia", "serif"],
        body: ['"Inter"', "system-ui", "sans-serif"],
        label: ['"Inter"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      fontSize: {
        "display-lg": ["36px", { lineHeight: "42px", letterSpacing: "-0.25px", fontWeight: "500" }],
        "display-lg-mobile": ["30px", { lineHeight: "36px", letterSpacing: "-0.2px", fontWeight: "500" }],
        "headline-lg": ["26px", { lineHeight: "32px", letterSpacing: "-0.15px", fontWeight: "600" }],
        "headline-md": ["22px", { lineHeight: "28px", letterSpacing: "0px", fontWeight: "600" }],
        "title-lg": ["19px", { lineHeight: "25px", letterSpacing: "0px", fontWeight: "600" }],
        "title-md": ["15px", { lineHeight: "22px", letterSpacing: "0px", fontWeight: "500" }],
        "body-lg": ["15px", { lineHeight: "24px", letterSpacing: "0px", fontWeight: "400" }],
        "body-md": ["14px", { lineHeight: "21px", letterSpacing: "0px", fontWeight: "400" }],
        "label-lg": ["13px", { lineHeight: "18px", letterSpacing: "0.2px", fontWeight: "500" }],
        "label-md": ["12px", { lineHeight: "16px", letterSpacing: "0.3px", fontWeight: "500" }],
        "label-sm": ["11px", { lineHeight: "14px", letterSpacing: "0.5px", fontWeight: "500" }],
        "mono-sm": ["12px", { lineHeight: "16px", letterSpacing: "0.4px", fontWeight: "400" }],
      },
      transitionDuration: {
        "state-change": "150ms",
        "surface-enter": "280ms",
        "ritual-breath": "4000ms",
      },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "surface-enter": "cubic-bezier(0.2, 0, 0, 1)",
        "ritual-breath": "ease-in-out",
      },
    },
  },
  plugins: [],
};

export default config;
```

## File 2: apps/web/src/styles/globals.css

```css
@import url("https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap");
@import url("https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block");

@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  html,
  body {
    @apply bg-deep-obsidian text-warm-cream font-body antialiased;
  }

  ::selection {
    @apply bg-primary-container text-on-primary-container;
  }
}

.material-symbols-outlined {
  display: inline-block;
  width: 1em;
  height: 1em;
  line-height: 1 !important;
  box-sizing: content-box;
  overflow: hidden;
  white-space: nowrap;
  direction: ltr;
  vertical-align: middle;
}

@keyframes ritualBreath {
  0%,
  100% {
    transform: scale(0.94);
    opacity: 0.45;
  }
  50% {
    transform: scale(1.06);
    opacity: 0.95;
  }
}

.animate-ritual-breath {
  animation: ritualBreath 4000ms ease-in-out infinite;
  transform-box: fill-box;
  transform-origin: center;
}

@media (prefers-reduced-motion: reduce) {
  .animate-ritual-breath {
    animation: none;
  }
  *,
  *::before,
  *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
  }
}
```

## File 3: apps/web/src/config/lensCopy.ts

```ts
export type LensMode = "grounded" | "esoteric";

export const LENS_COPY: Record<
  LensMode,
  {
    dailyReadingTitle: string;
    nodePrefix: string;
    sanctuaryTitle: string;
    chamberLabel: string;
    vaultTitle: string;
    transmissionLabel: string;
    starUnit: string;
    proofLoopLabel: string;
    identityLabel: string;
  }
> = {
  grounded: {
    dailyReadingTitle: "Daily Reflection",
    nodePrefix: "Pattern",
    sanctuaryTitle: "Threshold Cohort",
    chamberLabel: "Focus Seat",
    vaultTitle: "Breakthrough Library",
    transmissionLabel: "Action Blueprint",
    starUnit: "Credits",
    proofLoopLabel: "Daily Completion Loop",
    identityLabel: "Grounded Identity",
  },
  esoteric: {
    dailyReadingTitle: "Daily Field Reading",
    nodePrefix: "Node",
    sanctuaryTitle: "Toroidal Sanctuary",
    chamberLabel: "Chamber",
    vaultTitle: "Constellation Vault",
    transmissionLabel: "Transmission Card",
    starUnit: "Stars",
    proofLoopLabel: "Proof-of-Shift",
    identityLabel: "Sovereign Identity",
  },
};
```

## File 4: apps/web/src/components/BottomNav.tsx

```tsx
import React from "react";

export type AppRoute = "/today" | "/coach" | "/ritual" | "/sanctuary" | "/vault";

interface BottomNavProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

const NAV_ITEMS: { route: AppRoute; label: string; icon: string }[] = [
  { route: "/today", label: "Today", icon: "wb_twilight" },
  { route: "/coach", label: "Coach", icon: "forum" },
  { route: "/ritual", label: "Ritual", icon: "motion_photos_on" },
  { route: "/sanctuary", label: "Sanctuary", icon: "workspaces" },
  { route: "/vault", label: "Vault", icon: "shield_lock" },
];

export const BottomNav: React.FC<BottomNavProps> = ({ currentRoute, onNavigate }) => {
  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-30 bg-deep-obsidian border-t border-brushed-gold/25 px-2 py-2 grid grid-cols-5 items-center"
    >
      {NAV_ITEMS.map((item) => {
        const isActive = currentRoute === item.route;
        return (
          <button
            key={item.route}
            type="button"
            aria-current={isActive ? "page" : undefined}
            onClick={() => onNavigate(item.route)}
            className={`flex flex-col items-center justify-center gap-1 py-1 transition-colors duration-state-change ${
              isActive ? "text-brushed-gold" : "text-muted-warm-gray hover:text-warm-cream"
            }`}
          >
            <span
              className="material-symbols-outlined text-title-lg"
              style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
              aria-hidden="true"
            >
              {item.icon}
            </span>
            <span className="font-label text-label-sm">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
```

## File 5: apps/web/src/pages/TodayDailyField.tsx

```tsx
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
  esoteric_label: "Avoidance â†’ Will",
  grounded_label: "Avoidance â†’ Action",
  chamber_number: 4,
  summary_grounded:
    "The emotional weather is quiet yet tautâ€”hesitation around one unmade decision is draining clean focus. Meet the friction directly before noon.",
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
    .replace(",", " â€¢");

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
              âœ¦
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
```

## File 6: apps/web/src/pages/AlchemyCoach.tsx

```tsx
import React, { useEffect, useRef, useState } from "react";
import { LENS_COPY, type LensMode } from "../config/lensCopy";
import type { AppRoute } from "../components/BottomNav";
import { api } from "../lib/api";

interface BeliefReframePayload {
  limiting_belief: string;
  reframed_truth: string;
  identity_statement: string;
}

export interface RitualTriggerPayload {
  ritual_type: "worst_case_best_case_reset" | "grounding_breath_60s" | "friction_recovery";
  focus_intention: string;
}

interface CrisisPayload {
  severity: "tier_1_distress" | "tier_2_crisis";
  resources: {
    us_primary: string;
    international: string;
  };
}

interface CoachMessage {
  id: string;
  role: "coach" | "user";
  content: string;
  timestamp: string;
  beliefReframe?: BeliefReframePayload;
  ritualTrigger?: RitualTriggerPayload;
  crisis?: CrisisPayload;
}

interface AlchemyCoachProps {
  lensMode?: LensMode;
  activeNode?: number;
  onLaunchRitual?: (payload: RitualTriggerPayload) => void;
  onNavigate?: (route: AppRoute) => void;
}

const INITIAL_MESSAGES: CoachMessage[] = [
  {
    id: "m-1",
    role: "coach",
    content:
      "You checked in with moderate energy and a guarded tone. Notice what is sitting beneath the hesitation right nowâ€”without trying to fix it yet. What is the one decision you are postponing?",
    timestamp: "09:14",
  },
  {
    id: "m-2",
    role: "user",
    content:
      "I keep putting off sending the boundary note on the retainer scope because I'm worried they'll pull back if I'm too direct.",
    timestamp: "09:15",
  },
  {
    id: "m-3",
    role: "coach",
    content:
      "That is protective delayâ€”treating clarity as a threat to connection. Notice the difference between the emotion (fear of friction) and the story ('directness costs me security'). Let's anchor the reframe before you act.",
    timestamp: "09:16",
    beliefReframe: {
      limiting_belief: "If I state my scope clearly, I will lose the relationship.",
      reframed_truth: "Clear boundaries filter for alignment and protect my best work.",
      identity_statement: "I communicate cleanly from grounded certainty, not urgency.",
    },
    ritualTrigger: {
      ritual_type: "worst_case_best_case_reset",
      focus_intention: "I release the need to shrink my voice to keep a fragile peace.",
    },
  },
];

export const AlchemyCoach: React.FC<AlchemyCoachProps> = ({
  lensMode = "grounded",
  activeNode = 4,
  onLaunchRitual,
  onNavigate,
}) => {
  const [messages, setMessages] = useState<CoachMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState<string>("");
  const [isSending, setIsSending] = useState<boolean>(false);
  const [isHaltedForCrisis, setIsHaltedForCrisis] = useState<boolean>(false);
  const [showSupportModal, setShowSupportModal] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const copy = LENS_COPY[lensMode];
  const paddedNode = String(activeNode).padStart(2, "0");

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending || isHaltedForCrisis) return;
    setErrorMessage("");

    const nowTime = new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date());
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: "user", content: trimmed, timestamp: nowTime }]);
    setInput("");
    setIsSending(true);

    try {
      const data = (await api.coachMessage({ message: trimmed })) as {
        ui_action?: string;
        severity?: CrisisPayload["severity"];
        resources?: CrisisPayload["resources"];
        reply?: string;
        belief_reframe?: BeliefReframePayload;
        ritual_type?: RitualTriggerPayload["ritual_type"];
        focus_intention?: string;
      };

      if (data.ui_action === "HALT_COACH_SHOW_CRISIS_CARD") {
        setIsHaltedForCrisis(true);
        setMessages((prev) => [
          ...prev,
          {
            id: `c-${Date.now()}`,
            role: "coach",
            content: "I want to pause our session here so you can get immediate, real-world support. You do not have to carry this alone.",
            timestamp: nowTime,
            crisis: {
              severity: data.severity ?? "tier_2_crisis",
              resources: data.resources ?? {
                us_primary: "Call or text 988 (Suicide & Crisis Lifeline) or text HOME to 741741.",
                international: "https://findahelpline.com",
              },
            },
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `c-${Date.now()}`,
          role: "coach",
          content: data.reply ?? "Take a breath. What feels most true in this moment?",
          timestamp: nowTime,
          beliefReframe: data.belief_reframe ?? undefined,
          ritualTrigger:
            data.ui_action === "OPEN_RITUAL_CARD"
              ? {
                  ritual_type: data.ritual_type ?? "worst_case_best_case_reset",
                  focus_intention: data.focus_intention ?? "",
                }
              : undefined,
        },
      ]);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Coach request failed.");
      setMessages((prev) => [
        ...prev,
        {
          id: `c-${Date.now()}`,
          role: "coach",
          content: "Connection paused. Take one slow breath and try sending your reflection again.",
          timestamp: nowTime,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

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
          <span className="font-headline text-title-lg text-warm-cream tracking-tight whitespace-nowrap">
            {lensMode === "esoteric" ? "Alchemy Coach" : "Reflection Coach"}
          </span>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <span className="font-mono text-mono-sm text-muted-warm-gray tabular-nums">
            {copy.nodePrefix} {paddedNode}
          </span>
          <button
            type="button"
            onClick={() => setShowSupportModal(true)}
            aria-label="Grounding and Crisis Support"
            className="w-8 h-8 rounded-full border border-brushed-gold/25 bg-charcoal-surface text-muted-warm-gray hover:text-warm-cream hover:border-brushed-gold/60 inline-flex items-center justify-center transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              support
            </span>
          </button>
        </div>
      </header>

      <main className="flex-1 px-page-margin pt-gutter-lg pb-40 flex flex-col gap-gutter-lg overflow-y-auto">
        {errorMessage && (
          <p role="alert" className="bg-error-container border border-error text-on-error-container px-3 py-2 rounded-md font-label text-label-md">
            {errorMessage}
          </p>
        )}
        {messages.map((msg) => (
          <div key={msg.id} className="flex flex-col gap-gutter-md">
            {msg.role === "coach" ? (
              <article className="w-full bg-charcoal-surface border border-brushed-gold/25 border-l-2 border-l-brushed-gold rounded-md p-page-margin flex flex-col gap-gutter-sm">
                <header className="flex items-center justify-between">
                  <span className="font-mono text-mono-sm text-muted-warm-gray uppercase">Coach</span>
                  <span className="font-mono text-mono-sm text-muted-warm-gray tabular-nums">{msg.timestamp}</span>
                </header>
                <p className="font-body text-body-lg text-warm-cream text-pretty">{msg.content}</p>
              </article>
            ) : (
              <article className="w-full bg-surface-container-low border border-brushed-gold/15 rounded-md p-gutter-md flex flex-col gap-gutter-xs">
                <header className="flex items-center justify-between">
                  <span className="font-mono text-mono-sm text-muted-warm-gray uppercase">You</span>
                  <span className="font-mono text-mono-sm text-muted-warm-gray tabular-nums">{msg.timestamp}</span>
                </header>
                <p className="font-body text-body-md text-warm-cream text-pretty">{msg.content}</p>
              </article>
            )}

            {msg.beliefReframe && (
              <section className="bg-charcoal-surface border border-brushed-gold/50 rounded-md p-page-margin flex flex-col gap-gutter-md">
                <header className="flex items-center justify-between">
                  <span className="font-mono text-mono-sm text-muted-warm-gray uppercase">Belief Reframe</span>
                  <span className="text-brushed-gold text-label-md">âœ¦</span>
                </header>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-muted-warm-gray">Old Story</span>
                  <p className="font-body text-body-md text-muted-warm-gray text-pretty">{msg.beliefReframe.limiting_belief}</p>
                </div>
                <div className="h-px bg-brushed-gold/25" />
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-muted-warm-gray">Higher Truth</span>
                  <p className="font-body text-body-md text-warm-cream text-pretty">{msg.beliefReframe.reframed_truth}</p>
                </div>
                <div className="h-px bg-brushed-gold/25" />
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-muted-warm-gray">{copy.identityLabel}</span>
                  <p className="font-display text-headline-md text-warm-cream text-balance">â€œ{msg.beliefReframe.identity_statement}â€</p>
                </div>
              </section>
            )}

            {msg.ritualTrigger && (
              <button
                type="button"
                onClick={() => {
                  onLaunchRitual?.(msg.ritualTrigger);
                  onNavigate?.("/ritual");
                }}
                className="w-full bg-surface-container-high border border-brushed-gold/40 rounded-md p-gutter-md flex items-center justify-between gap-gutter-md text-left hover:border-brushed-gold transition-colors duration-state-change"
              >
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-mono text-mono-sm text-muted-warm-gray uppercase">Guided Ritual â€¢ 5 Min</span>
                  <span className="font-headline text-title-lg text-warm-cream">Worst-Case Release / Best-Case Embodiment</span>
                </div>
                <span className="w-10 h-10 rounded-full bg-brushed-gold text-on-primary inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    play_arrow
                  </span>
                </span>
              </button>
            )}

            {msg.crisis && (
              <section className="bg-error-container border border-error rounded-md p-page-margin flex flex-col gap-gutter-md">
                <h2 className="font-headline text-headline-md text-on-error-container">Immediate Support Resources</h2>
                <p className="font-body text-body-md text-on-error-container">{msg.crisis.resources.us_primary}</p>
                <div className="flex flex-col gap-gutter-sm">
                  <a href="tel:988" className="w-full inline-flex items-center justify-center py-3 rounded bg-error text-on-error font-label text-label-lg">
                    Call or Text 988 (US &amp; Canada)
                  </a>
                  <a
                    href={msg.crisis.resources.international}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center py-2.5 rounded border border-on-error-container/40 text-on-error-container font-label text-label-md"
                  >
                    Find International Helplines
                  </a>
                </div>
              </section>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </main>

      <form
        onSubmit={(e) => void handleSend(e)}
        className="fixed bottom-16 left-1/2 -translate-x-1/2 w-full max-w-md z-20 bg-deep-obsidian border-t border-brushed-gold/25 px-page-margin py-3 flex items-center gap-gutter-sm"
      >
        <input
          type="text"
          value={input}
          disabled={isSending || isHaltedForCrisis}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isHaltedForCrisis ? "Session paused for support" : "Name what is present..."}
          className="flex-1 rounded bg-charcoal-surface border border-brushed-gold/25 px-3.5 py-2.5 font-body text-body-md text-warm-cream placeholder:text-muted-warm-gray focus:border-brushed-gold focus:outline-none disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={isSending || isHaltedForCrisis || !input.trim()}
          aria-label="Send reflection"
          className="w-10 h-10 rounded bg-brushed-gold text-on-primary inline-flex items-center justify-center shrink-0 hover:bg-gold-80 transition-colors duration-state-change disabled:opacity-40"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_upward
          </span>
        </button>
      </form>

      {showSupportModal && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-deep-obsidian/85 px-page-margin">
          <div className="w-full max-w-sm rounded-md bg-charcoal-surface border border-brushed-gold/25 p-page-margin flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-warm-cream">Grounding &amp; Support</h2>
            <p className="font-body text-body-md text-muted-warm-gray">
              This app is a reflective tool, not medical or psychological care. If you are in acute distress, reach out to a live human right now.
            </p>
            <div className="flex flex-col gap-gutter-sm">
              <a href="tel:988" className="w-full inline-flex items-center justify-center py-2.5 rounded bg-brushed-gold text-on-primary font-label text-label-md">
                Call or Text 988 (US / Canada)
              </a>
              <a
                href="https://findahelpline.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center py-2.5 rounded border border-brushed-gold/25 text-warm-cream font-label text-label-md"
              >
                International Helplines
              </a>
              <button
                type="button"
                onClick={() => setShowSupportModal(false)}
                className="w-full py-2 font-label text-label-md text-muted-warm-gray hover:text-warm-cream"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
```

## File 7: apps/web/src/pages/SignatureRitualPlayer.tsx

```tsx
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
  { shortLabel: "Grounding", heading: "Phase I â€¢ Grounding", quote: "â€œI arrive in my body and let the floor hold my weight.â€" },
  { shortLabel: "Release", heading: "Phase II â€¢ Release", quote: "â€œI release the need to shrink my voice to keep a fragile peace.â€" },
  { shortLabel: "Embody", heading: "Phase III â€¢ Embody", quote: "â€œI stand inside calm certainty, unhurried and clear.â€" },
  { shortLabel: "Gratitude", heading: "Phase IV â€¢ Gratitude", quote: "â€œI thank the part of me that protected me until today.â€" },
  { shortLabel: "Re-Anchor", heading: "Phase V â€¢ Re-Anchor", quote: "â€œOne deliberate action seals this state into reality.â€" },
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
            {copy.nodePrefix} {paddedNode} â€¢ {totalMinutes} Min Ritual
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
            {activePhaseIndex === 1 && focusIntention ? `â€œ${focusIntention}â€` : currentPhase.quote}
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
```

## File 8: apps/web/src/pages/ToroidalSanctuary.tsx

```tsx
import React, { useEffect, useState } from "react";
import { LENS_COPY, type LensMode } from "../config/lensCopy";
import { api } from "../lib/api";

interface ChamberNode {
  chamber_number: number;
  is_lit: boolean;
}

interface CohortState {
  id: string;
  name: string;
  day_number: number;
  total_days: number;
  phase_title: string;
  user_chamber: number;
  chambers: ChamberNode[];
}

interface VaultCard {
  id: string;
  chamber_number: number;
  active_node: number;
  is_unlocked: boolean;
  anonymized_fear?: string | null;
  reframe_statement?: string | null;
  action_taken?: string | null;
}

interface ToroidalSanctuaryProps {
  initialStarBalance?: number;
  lensMode?: LensMode;
}

const CHAMBER_COORDS: Record<number, { cx: number; cy: number; lx: number; ly: number }> = {
  1: { cx: 130, cy: 38, lx: 130, ly: 18 },
  2: { cx: 202, cy: 73, lx: 224, ly: 64 },
  3: { cx: 220, cy: 151, lx: 242, ly: 155 },
  4: { cx: 170, cy: 213, lx: 182, ly: 242 },
  5: { cx: 90, cy: 213, lx: 78, ly: 242 },
  6: { cx: 40, cy: 151, lx: 18, ly: 155 },
  7: { cx: 58, cy: 73, lx: 36, ly: 64 },
};

const INITIAL_COHORT: CohortState = {
  id: "cohort-01",
  name: "7-Pilgrim Cohort",
  day_number: 4,
  total_days: 7,
  phase_title: "The Exchange",
  user_chamber: 4,
  chambers: [
    { chamber_number: 1, is_lit: true },
    { chamber_number: 2, is_lit: true },
    { chamber_number: 3, is_lit: true },
    { chamber_number: 4, is_lit: true },
    { chamber_number: 5, is_lit: true },
    { chamber_number: 6, is_lit: false },
    { chamber_number: 7, is_lit: false },
  ],
};

const INITIAL_CARDS: VaultCard[] = [
  {
    id: "card-1",
    chamber_number: 2,
    active_node: 4,
    is_unlocked: true,
    anonymized_fear: "â€œIf I stop over-explaining my decisions, people will think I am cold or arrogant.â€",
    reframe_statement: "Brevity is respect for both parties; silence does not require defense.",
    action_taken: "Declined an unaligned committee seat in two calm sentences without apology.",
  },
  { id: "card-2", chamber_number: 1, active_node: 4, is_unlocked: false },
  { id: "card-3", chamber_number: 3, active_node: 4, is_unlocked: false },
];

export const ToroidalSanctuary: React.FC<ToroidalSanctuaryProps> = ({ initialStarBalance = 3, lensMode = "esoteric" }) => {
  const [starBalance, setStarBalance] = useState<number>(initialStarBalance);
  const [cohort, setCohort] = useState<CohortState>(INITIAL_COHORT);
  const [selectedNode, setSelectedNode] = useState<number | "all">(4);
  const [cards, setCards] = useState<VaultCard[]>(INITIAL_CARDS);
  const [pendingUnlockCard, setPendingUnlockCard] = useState<VaultCard | null>(null);
  const [isUnlocking, setIsUnlocking] = useState<boolean>(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const copy = LENS_COPY[lensMode];
  const progressPercent = Math.round((cohort.day_number / cohort.total_days) * 100);
  const paddedUserChamber = String(cohort.user_chamber).padStart(2, "0");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = (await api.getActiveCohort()) as { cohort?: CohortState; star_balance?: number; starBalance?: number };
        if (!active) return;
        if (data.cohort) setCohort(data.cohort);
        const balance = typeof data.star_balance === "number" ? data.star_balance : data.starBalance;
        if (typeof balance === "number") setStarBalance(balance);
      } catch (error) {
        if (active) setErrorMessage(error instanceof Error ? error.message : "Unable to load sanctuary.");
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const query = selectedNode === "all" ? undefined : selectedNode;
        const data = (await api.browseVaultCardsFlexible(query)) as { cards?: VaultCard[] };
        if (active && Array.isArray(data.cards)) setCards(data.cards);
      } catch (error) {
        if (active) setErrorMessage(error instanceof Error ? error.message : "Unable to browse vault.");
      }
    })();
    return () => {
      active = false;
    };
  }, [selectedNode]);

  const handleConfirmUnlock = async () => {
    if (!pendingUnlockCard) return;
    if (starBalance < 1) {
      setUnlockError(`Complete today's ${copy.proofLoopLabel} to earn 1 ${copy.starUnit.slice(0, -1)}.`);
      return;
    }

    setIsUnlocking(true);
    setUnlockError(null);
    try {
      const unlockedData = (await api.unlockVaultCard(pendingUnlockCard.id)) as VaultCard;
      setStarBalance((prev) => Math.max(0, prev - 1));
      setCards((prev) =>
        prev.map((c) =>
          c.id === pendingUnlockCard.id
            ? {
                ...c,
                is_unlocked: true,
                anonymized_fear: unlockedData.anonymized_fear,
                reframe_statement: unlockedData.reframe_statement,
                action_taken: unlockedData.action_taken,
              }
            : c,
        ),
      );
      setPendingUnlockCard(null);
    } catch (error) {
      setUnlockError(error instanceof Error ? error.message : "Unlock failed.");
    } finally {
      setIsUnlocking(false);
    }
  };

  const visibleCards = selectedNode === "all" ? cards : cards.filter((c) => c.active_node === selectedNode);
  const unlockedCards = visibleCards.filter((c) => c.is_unlocked);
  const sealedCards = visibleCards.filter((c) => !c.is_unlocked);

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
          <span className="font-mono text-mono-sm text-muted-warm-gray">{cohort.name}</span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-charcoal-surface border border-brushed-gold/25 font-mono text-mono-sm text-warm-cream tabular-nums">
            <span className="text-brushed-gold" aria-hidden="true">
              âœ¦
            </span>
            <span>
              {starBalance} {copy.starUnit}
            </span>
          </span>
        </div>
      </header>

      <main className="flex-1 px-page-margin pt-gutter-lg pb-28 flex flex-col gap-gutter-lg">
        {errorMessage && (
          <p role="alert" className="bg-error-container border border-error text-on-error-container px-3 py-2 rounded-md font-label text-label-md">
            {errorMessage}
          </p>
        )}
        <section className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-sm text-muted-warm-gray uppercase">{copy.sanctuaryTitle}</span>
          <h1 className="font-display text-display-lg-mobile text-warm-cream text-balance">{lensMode === "esoteric" ? "Constellation Board" : "Cohort Progress"}</h1>
        </section>

        <section className="bg-charcoal-surface border border-brushed-gold/25 rounded-md p-page-margin flex flex-col gap-gutter-md">
          <div className="w-full flex items-center justify-center py-gutter-xs">
            <svg className="w-64 h-64" viewBox="0 0 260 260" fill="none" role="img" aria-label={`7-${copy.chamberLabel} Board. ${copy.chamberLabel} ${paddedUserChamber} active.`}>
              <circle cx="130" cy="130" r="92" stroke="#D4AF37" strokeOpacity="0.25" strokeWidth="1" />
              <circle cx="130" cy="130" r="62" stroke="#D4AF37" strokeOpacity="0.15" strokeWidth="0.75" strokeDasharray="3 4" />
              <polygon points="130,38 202,73 220,151 170,213 90,213 40,151 58,73" stroke="#D4AF37" strokeOpacity="0.25" strokeWidth="0.75" />
              <text x="130" y="124" textAnchor="middle" fill="#A8A29E" fontFamily="JetBrains Mono, monospace" fontSize="10" letterSpacing="0.8">
                {copy.chamberLabel.toUpperCase()} {paddedUserChamber}
              </text>
              <text x="130" y="144" textAnchor="middle" fill="#F5F0E6" fontFamily="Cormorant Garamond, serif" fontSize="18" fontWeight="600">
                Active Seat
              </text>
              {cohort.chambers.map((ch) => {
                const pos = CHAMBER_COORDS[ch.chamber_number];
                if (!pos) return null;
                const isUser = ch.chamber_number === cohort.user_chamber;
                const label = String(ch.chamber_number).padStart(2, "0");
                return (
                  <g key={ch.chamber_number}>
                    {isUser && <circle cx={pos.cx} cy={pos.cy} r="20" fill="#D4AF37" fillOpacity="0.14" />}
                    <circle
                      cx={pos.cx}
                      cy={pos.cy}
                      r="14"
                      fill={isUser ? "#3C2F00" : "#141418"}
                      stroke="#D4AF37"
                      strokeOpacity={isUser ? 1 : ch.is_lit ? 0.75 : 0.25}
                      strokeWidth={isUser ? 1.5 : 1}
                    />
                    {ch.is_lit ? (
                      <text x={pos.cx} y={pos.cy + 4} textAnchor="middle" fill={isUser ? "#FFE088" : "#D4AF37"} fontSize="12">
                        âœ¦
                      </text>
                    ) : (
                      <circle cx={pos.cx} cy={pos.cy} r="3" fill="#A8A29E" fillOpacity="0.4" />
                    )}
                    <text x={pos.lx} y={pos.ly} textAnchor="middle" fill={isUser ? "#F5F0E6" : "#A8A29E"} fontFamily="JetBrains Mono, monospace" fontSize="10">
                      {label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-brushed-gold/25">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-title text-title-md text-warm-cream">
                Day {cohort.day_number} of {cohort.total_days} â€¢ {cohort.phase_title}
              </span>
              <span className="font-mono text-mono-sm text-muted-warm-gray tabular-nums">
                {cohort.day_number} / {cohort.total_days}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
              <div className="h-full bg-brushed-gold rounded-full transition-all duration-state-change" style={{ width: `${progressPercent}%` }} />
            </div>
            <div className="flex items-center justify-between pt-gutter-xs">
              <span className="font-label text-label-md text-muted-warm-gray">{copy.proofLoopLabel}: Belief â†’ Ritual â†’ Action</span>
              <span className="font-mono text-mono-sm text-warm-cream tabular-nums">= +1 âœ¦</span>
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-lg text-warm-cream">{copy.vaultTitle}</h2>
            <span className="font-label text-label-md text-muted-warm-gray">Anonymous</span>
          </header>

          <div className="flex items-center gap-gutter-sm overflow-x-auto pb-1" role="group" aria-label={`Filter by Active ${copy.nodePrefix}`}>
            <button
              type="button"
              aria-pressed={selectedNode === "all"}
              onClick={() => setSelectedNode("all")}
              className={`shrink-0 px-3 py-1.5 rounded-full border font-label text-label-md transition-colors duration-state-change ${
                selectedNode === "all"
                  ? "bg-primary-container text-on-primary-container border-brushed-gold"
                  : "bg-surface-container-high text-muted-warm-gray border-brushed-gold/25 hover:text-warm-cream"
              }`}
            >
              All {copy.nodePrefix}s
            </button>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
              const isSelected = selectedNode === n;
              return (
                <button
                  key={n}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedNode(n)}
                  className={`shrink-0 px-3 py-1.5 rounded-full border font-mono text-mono-sm transition-colors duration-state-change ${
                    isSelected
                      ? "bg-primary-container text-on-primary-container border-brushed-gold"
                      : "bg-surface-container-high text-muted-warm-gray border-brushed-gold/25 hover:text-warm-cream"
                  }`}
                >
                  {String(n).padStart(2, "0")}
                </button>
              );
            })}
          </div>

          {unlockedCards.map((card) => (
            <article key={card.id} className="bg-charcoal-surface border border-brushed-gold/50 rounded-md p-page-margin flex flex-col gap-gutter-md">
              <header className="flex items-center justify-between gap-gutter-sm">
                <span className="font-mono text-mono-sm text-muted-warm-gray uppercase">
                  {copy.chamberLabel} {String(card.chamber_number).padStart(2, "0")} â€¢ {copy.nodePrefix} {String(card.active_node).padStart(2, "0")}
                </span>
                <span className="inline-flex items-center gap-1 font-label text-label-sm text-warm-cream">
                  <span className="material-symbols-outlined text-brushed-gold text-label-lg" aria-hidden="true">
                    lock_open
                  </span>
                  <span>Unlocked</span>
                </span>
              </header>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-muted-warm-gray">Anonymized Fear</span>
                <p className="font-body text-body-md text-muted-warm-gray text-pretty">{card.anonymized_fear}</p>
              </div>
              <div className="h-px bg-brushed-gold/25" />
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-muted-warm-gray">Reframe</span>
                <p className="font-body text-body-md text-warm-cream text-pretty">{card.reframe_statement}</p>
              </div>
              <div className="h-px bg-brushed-gold/25" />
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-muted-warm-gray">Action Taken</span>
                <p className="font-body text-body-md text-warm-cream text-pretty">{card.action_taken}</p>
              </div>
            </article>
          ))}

          {sealedCards.length > 0 && (
            <div className="grid grid-cols-2 gap-gutter-md items-stretch">
              {sealedCards.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    setUnlockError(null);
                    setPendingUnlockCard(card);
                  }}
                  className="h-full bg-charcoal-surface border border-brushed-gold/25 rounded-md p-gutter-md flex flex-col justify-between gap-gutter-md text-left hover:border-brushed-gold/60 hover:bg-surface-container-high transition-colors duration-state-change"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-mono text-mono-sm text-muted-warm-gray">CH {String(card.chamber_number).padStart(2, "0")}</span>
                    <span className="material-symbols-outlined text-brushed-gold text-title-md" aria-hidden="true">
                      lock
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-headline text-title-lg text-warm-cream">
                      {copy.nodePrefix} {String(card.active_node).padStart(2, "0")}
                    </span>
                    <span className="font-mono text-mono-sm text-muted-warm-gray">1 âœ¦ to Unlock</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </main>

      {pendingUnlockCard && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-deep-obsidian/85 px-page-margin">
          <div className="w-full max-w-sm rounded-md bg-charcoal-surface border border-brushed-gold/50 p-page-margin flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-warm-cream">Unlock {copy.transmissionLabel}?</h2>
            <p className="font-body text-body-md text-muted-warm-gray">
              Spend 1 earned âœ¦ to reveal this anonymized breakthrough for {copy.nodePrefix} {String(pendingUnlockCard.active_node).padStart(2, "0")}.
            </p>
            {unlockError && <p className="font-label text-label-md text-on-error-container bg-error-container px-3 py-2 rounded">{unlockError}</p>}
            <div className="flex items-center justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => setPendingUnlockCard(null)}
                className="px-4 py-2 rounded border border-brushed-gold/25 font-label text-label-md text-warm-cream hover:bg-surface-container-high"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isUnlocking}
                onClick={() => void handleConfirmUnlock()}
                className="px-4 py-2 rounded bg-brushed-gold text-on-primary font-label text-label-md hover:bg-gold-80 disabled:opacity-50"
              >
                {isUnlocking ? "Unlocking..." : "Spend 1 âœ¦"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
```

## File 9: apps/web/src/pages/PrivacyMemoryVault.tsx

```tsx
import React, { useEffect, useState } from "react";
import type { LensMode } from "../config/lensCopy";
import { api } from "../lib/api";

interface MemoryTheme {
  id: string;
  theme_category?: "trigger" | "belief" | "goal" | "breakthrough";
  themeCategory?: "trigger" | "belief" | "goal" | "breakthrough";
  summary: string;
}

interface PrivacyVaultProps {
  starBalance?: number;
  initialLensMode?: LensMode;
  onLensChange?: (mode: LensMode) => void;
}

export const PrivacyMemoryVault: React.FC<PrivacyVaultProps> = ({ starBalance = 3, initialLensMode = "grounded", onLensChange }) => {
  const [memoryOptIn, setMemoryOptIn] = useState<boolean>(true);
  const [themes, setThemes] = useState<MemoryTheme[]>([
    { id: "1", theme_category: "goal", summary: "Boundary Clarity" },
    { id: "2", theme_category: "trigger", summary: "Protective Delay" },
    { id: "3", theme_category: "belief", summary: "Pricing Sovereignty" },
    { id: "4", theme_category: "breakthrough", summary: "Morning Stillness" },
  ]);
  const [lensMode, setLensMode] = useState<LensMode>(initialLensMode);
  const [symbolicSeed, setSymbolicSeed] = useState<number>(4);
  const [birthDate, setBirthDate] = useState<string>("");
  const [showPurgeModal, setShowPurgeModal] = useState<boolean>(false);
  const [isPurging, setIsPurging] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = (await api.getMemory()) as {
          memoryOptIn?: boolean;
          memory_opt_in?: boolean;
          lensMode?: LensMode;
          lens_mode?: LensMode;
          symbolic_seed?: number;
          themes?: MemoryTheme[];
        };
        if (!active) return;
        if (typeof data.memory_opt_in === "boolean") {
          setMemoryOptIn(data.memory_opt_in);
        } else if (typeof data.memoryOptIn === "boolean") {
          setMemoryOptIn(data.memoryOptIn);
        }
        if (data.lens_mode) setLensMode(data.lens_mode);
        if (data.lensMode) setLensMode(data.lensMode);
        if (typeof data.symbolic_seed === "number") setSymbolicSeed(data.symbolic_seed);
        if (Array.isArray(data.themes)) setThemes(data.themes);
      } catch (error) {
        if (active) setErrorMessage(error instanceof Error ? error.message : "Unable to load memory settings.");
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleToggleMemory = async () => {
    setErrorMessage("");
    const next = !memoryOptIn;
    setMemoryOptIn(next);
    try {
      await api.updateMemorySettings({ memoryOptIn: next });
    } catch (error) {
      setMemoryOptIn(!next);
      setErrorMessage(error instanceof Error ? error.message : "Unable to update memory setting.");
    }
  };

  const handleDeleteTheme = async (themeId: string) => {
    setErrorMessage("");
    const previous = themes;
    setThemes((prev) => prev.filter((t) => t.id !== themeId));
    try {
      await api.deleteMemoryTheme(themeId);
    } catch (error) {
      setThemes(previous);
      setErrorMessage(error instanceof Error ? error.message : "Unable to delete memory theme.");
    }
  };

  const handleLensChange = async (nextLens: LensMode) => {
    setErrorMessage("");
    setLensMode(nextLens);
    onLensChange?.(nextLens);
    try {
      await api.updateUserPreferences({ lens_mode: nextLens });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to save lens mode.");
    }
  };

  const handleSeedChange = async (seed: number) => {
    setErrorMessage("");
    setSymbolicSeed(seed);
    try {
      await api.updateUserPreferences({ symbolic_seed: seed });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to save symbolic seed.");
    }
  };

  const handleBirthDateSave = async (dateValue: string) => {
    setErrorMessage("");
    setBirthDate(dateValue);
    if (!dateValue) return;
    try {
      await api.updateUserPreferences({ birth_date: dateValue });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to save birth date.");
    }
  };

  const handleConfirmPurge = async () => {
    setErrorMessage("");
    setIsPurging(true);
    try {
      await api.purgeMemory();
      setThemes([]);
      setMemoryOptIn(false);
      setBirthDate("");
      setShowPurgeModal(false);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to purge data.");
    } finally {
      setIsPurging(false);
    }
  };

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
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-charcoal-surface border border-brushed-gold/25 font-mono text-mono-sm text-warm-cream tabular-nums">
            <span className="text-brushed-gold" aria-hidden="true">
              âœ¦
            </span>
            <span>
              {starBalance} {starBalance === 1 ? "Star" : "Stars"}
            </span>
          </span>
        </div>
      </header>

      <main className="flex-1 px-page-margin pt-gutter-lg pb-28 flex flex-col gap-gutter-lg">
        {errorMessage && (
          <p role="alert" className="bg-error-container border border-error text-on-error-container px-3 py-2 rounded-md font-label text-label-md">
            {errorMessage}
          </p>
        )}
        <section className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-sm text-muted-warm-gray uppercase">User Sovereignty</span>
          <h1 className="font-display text-display-lg-mobile text-warm-cream text-balance">Privacy &amp; Memory Vault</h1>
        </section>

        <section className="bg-charcoal-surface border border-brushed-gold/25 rounded-md p-page-margin flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-headline text-headline-md text-warm-cream">Transformational Memory</span>
              <span id="memory-desc" className="font-body text-body-md text-muted-warm-gray text-pretty">
                Stores distilled pattern themes so Alchemy Coach remembers your arcs without keeping raw transcripts.
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={memoryOptIn}
              aria-describedby="memory-desc"
              onClick={() => void handleToggleMemory()}
              className={`relative mt-1 inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors duration-state-change ${
                memoryOptIn ? "bg-brushed-gold border-brushed-gold" : "bg-surface-container-highest border-brushed-gold/25"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 translate-y-px rounded-full transition-transform duration-state-change ${
                  memoryOptIn ? "translate-x-5 bg-on-primary" : "translate-x-0.5 bg-muted-warm-gray"
                }`}
              />
            </button>
          </div>

          <div className="h-px bg-brushed-gold/25" />

          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-muted-warm-gray">Stored Themes (Tap Ã— to forget)</span>
            {themes.length === 0 ? (
              <p className="font-body text-body-md text-muted-warm-gray italic">No themes stored. Memory vault is clear.</p>
            ) : (
              <div className="flex flex-wrap gap-gutter-sm">
                {themes.map((theme) => (
                  <span
                    key={theme.id}
                    className="inline-flex items-center gap-gutter-xs pl-3 pr-2 py-1.5 rounded-full bg-surface-container-high text-warm-cream border border-brushed-gold/25 font-label text-label-md"
                  >
                    <span>{theme.summary}</span>
                    <button
                      type="button"
                      onClick={() => void handleDeleteTheme(theme.id)}
                      aria-label={`Delete ${theme.summary}`}
                      className="inline-flex items-center justify-center w-5 h-5 rounded-full text-muted-warm-gray hover:text-warm-cream transition-colors duration-state-change"
                    >
                      <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                        close
                      </span>
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="bg-charcoal-surface border border-brushed-gold/25 rounded-md p-page-margin flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-title text-title-md text-warm-cream">Lens Mode</span>
              <span className="font-body text-body-md text-muted-warm-gray">Grounded vs. Esoteric framing</span>
            </div>
            <div role="group" aria-label="Default Lens Mode" className="inline-flex items-center rounded-full bg-deep-obsidian border border-brushed-gold/25 p-0.5 shrink-0">
              {(["grounded", "esoteric"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={lensMode === mode}
                  onClick={() => void handleLensChange(mode)}
                  className={`px-3 py-1 rounded-full font-label text-label-sm capitalize transition-colors duration-state-change ${
                    lensMode === mode ? "bg-primary-container text-on-primary-container" : "text-muted-warm-gray hover:text-warm-cream"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="h-px bg-brushed-gold/25" />

          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-title text-title-md text-warm-cream">Birth Date / Symbolic Seed</span>
              <span className="font-mono text-mono-sm text-muted-warm-gray tabular-nums">Seed 0{symbolicSeed}</span>
            </div>
            <p className="font-body text-body-md text-muted-warm-gray">
              Anchors your 9-node cycle. Enter your birth date (encrypted at rest) or pick a symbolic seed (1â€“9).
            </p>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => void handleBirthDateSave(e.target.value)}
              aria-label="Optional Birth Date"
              className="w-full rounded bg-deep-obsidian border border-brushed-gold/25 px-3 py-2 font-mono text-mono-sm text-warm-cream focus:border-brushed-gold focus:outline-none"
            />
            <div className="grid grid-cols-9 gap-1.5 pt-gutter-xs" role="group" aria-label="Symbolic Seed 1 to 9">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={symbolicSeed === n}
                  onClick={() => void handleSeedChange(n)}
                  className={`h-9 rounded border font-mono text-mono-sm transition-colors duration-state-change ${
                    symbolicSeed === n
                      ? "bg-primary-container border-brushed-gold text-on-primary-container"
                      : "bg-surface-container-high border-brushed-gold/25 text-muted-warm-gray hover:text-warm-cream"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section id="support" className="flex flex-col gap-gutter-md pt-gutter-xs">
          <button
            type="button"
            onClick={() => setShowPurgeModal(true)}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded bg-error text-on-error font-label text-label-lg transition-opacity duration-state-change hover:opacity-90"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              delete_forever
            </span>
            <span>Purge All Data</span>
          </button>

          <div className="flex flex-col items-center gap-1">
            <a href="tel:988" className="inline-flex items-center justify-center gap-gutter-xs py-1.5 text-muted-warm-gray hover:text-warm-cream transition-colors duration-state-change">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                support
              </span>
              <span className="font-body text-body-md underline underline-offset-4">Crisis Support Resources (Call/Text 988)</span>
            </a>
            <a
              href="https://findahelpline.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-label text-label-sm text-muted-warm-gray hover:text-warm-cream underline underline-offset-4"
            >
              Outside the US? Find international helplines
            </a>
          </div>
        </section>
      </main>

      {showPurgeModal && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-deep-obsidian/85 px-page-margin">
          <div className="w-full max-w-sm rounded-md bg-charcoal-surface border border-error p-page-margin flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-warm-cream">Purge All Stored Data?</h2>
            <p className="font-body text-body-md text-muted-warm-gray">
              This permanently deletes your check-ins, belief maps, sovereign actions, and memory themes from our database. This cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => setShowPurgeModal(false)}
                className="px-4 py-2 rounded border border-brushed-gold/25 font-label text-label-md text-warm-cream hover:bg-surface-container-high"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isPurging}
                onClick={() => void handleConfirmPurge()}
                className="px-4 py-2 rounded bg-error text-on-error font-label text-label-md disabled:opacity-50"
              >
                {isPurging ? "Purging..." : "Confirm Purge"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
```

## File 10: apps/web/src/main.tsx

```tsx
import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { BottomNav, type AppRoute } from "./components/BottomNav";
import { type LensMode } from "./config/lensCopy";
import "./index.css";
import "./styles/globals.css";
import { OnboardingPage } from "./pages/OnboardingPage";
import { TodayPage } from "./pages/TodayPage";
import { PrivacyPage } from "./pages/PrivacyPage";
import { TodayDailyField } from "./pages/TodayDailyField";
import { AlchemyCoach, type RitualTriggerPayload } from "./pages/AlchemyCoach";
import { SignatureRitualPlayer } from "./pages/SignatureRitualPlayer";
import { ToroidalSanctuary } from "./pages/ToroidalSanctuary";
import { PrivacyMemoryVault } from "./pages/PrivacyMemoryVault";
import { WeeklyReviewPage } from "./pages/WeeklyReviewPage";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { ManifestationPage } from "./pages/ManifestationPage";
import { RitualLibraryPage } from "./pages/RitualLibraryPage";
import { MilestonesPage } from "./pages/MilestonesPage";
import { MeditationPage } from "./pages/MeditationPage";
import { SettingsPage } from "./pages/SettingsPage";
import { SupportPage } from "./pages/SupportPage";
import { OpsReadinessPage } from "./pages/OpsReadinessPage";
import { BetaOpsPage } from "./pages/BetaOpsPage";
import { LaunchReadinessPage } from "./pages/LaunchReadinessPage";
import { TermsPage } from "./pages/TermsPage";
import { PrivacyPolicyPage } from "./pages/PrivacyPolicyPage";
import { SymbolicDisclaimerPage } from "./pages/SymbolicDisclaimerPage";
import { DataDeletionPolicyPage } from "./pages/DataDeletionPolicyPage";
import { CalibrationPage } from "./pages/CalibrationPage";
import { ConstellationVaultPage } from "./pages/ConstellationVaultPage";
import { clearSession, getUserId, setSession } from "./lib/session";
import { api, API_CONFIGURATION_ERROR } from "./lib/api";

const queryClient = new QueryClient();
const SESSION_REFRESH_THRESHOLD_MS = 24 * 60 * 60 * 1000;
const SHOW_SESSION_DEBUG_CONTROLS = import.meta.env.DEV || import.meta.env.VITE_SHOW_SESSION_DEBUG === "1";
const STITCH_ROUTE_PREFIX = "/stitch";
const STITCH_FLOW_ROUTES: AppRoute[] = ["/today", "/coach", "/ritual", "/sanctuary", "/vault"];

function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const [route, setRoute] = useState<AppRoute>("/today");
  const [lensMode, setLensMode] = useState<LensMode>("grounded");
  const [starBalance, setStarBalance] = useState<number>(3);
  const [activeNode, setActiveNode] = useState<number>(4);
  const [activeRitual, setActiveRitual] = useState<RitualTriggerPayload>({
    ritual_type: "worst_case_best_case_reset",
    focus_intention: "",
  });
  const isSignedIn = Boolean(getUserId());
  const canShowLogout = isSignedIn && location.pathname !== "/onboarding";
  const [sessionExpiry, setSessionExpiry] = useState<string | null>(null);
  const [sessionStatus, setSessionStatus] = useState("");
  const isStitchRoute = location.pathname.startsWith(`${STITCH_ROUTE_PREFIX}/`);

  useEffect(() => {
    if (!isStitchRoute) return;
    const stitchPath = location.pathname.replace(STITCH_ROUTE_PREFIX, "");
    if (STITCH_FLOW_ROUTES.includes(stitchPath as AppRoute)) {
      setRoute(stitchPath as AppRoute);
    }
  }, [isStitchRoute, location.pathname]);

  useEffect(() => {
    if (!isSignedIn || API_CONFIGURATION_ERROR) return;
    api
      .fieldToday()
      .then((data: unknown) => {
        const parsed = data as { lens_mode?: LensMode; star_balance?: number; field?: { active_node?: number } };
        if (parsed.lens_mode) setLensMode(parsed.lens_mode);
        if (typeof parsed.star_balance === "number") setStarBalance(parsed.star_balance);
        if (typeof parsed.field?.active_node === "number") setActiveNode(parsed.field.active_node);
      })
      .catch(() => undefined);
  }, [isSignedIn]);

  const handleLaunchRitual = (payload: RitualTriggerPayload) => {
    setActiveRitual(payload);
    setRoute("/ritual");
    navigate(`${STITCH_ROUTE_PREFIX}/ritual`);
  };

  const handleFlowNavigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    navigate(`${STITCH_ROUTE_PREFIX}${nextRoute}`);
  };

  useEffect(() => {
    if (API_CONFIGURATION_ERROR) return;

    if (!canShowLogout) {
      setSessionExpiry(null);
      setSessionStatus("");
      return;
    }

    api.getSession()
      .then(async (session) => {
        const expiryMs = Date.parse(session.expiresAt);
        if (!Number.isNaN(expiryMs) && expiryMs - Date.now() <= SESSION_REFRESH_THRESHOLD_MS) {
          const refreshed = await api.refreshSession();
          setSession(refreshed.userId, refreshed.sessionToken);
          setSessionExpiry(new Date(refreshed.expiresAt).toLocaleString());
          setSessionStatus("Session auto-extended.");
          return;
        }
        setSessionExpiry(new Date(session.expiresAt).toLocaleString());
      })
      .catch(() => {
        setSessionExpiry(null);
      });
  }, [canShowLogout, location.pathname]);

  async function handleLogout() {
    try {
      await api.logout();
    } catch {
      // Session may already be invalid; local cleanup still applies.
    } finally {
      clearSession();
      navigate("/onboarding", { replace: true });
    }
  }

  async function handleRefreshSession() {
    setSessionStatus("");
    try {
      const refreshed = await api.refreshSession();
      setSession(refreshed.userId, refreshed.sessionToken);
      setSessionExpiry(new Date(refreshed.expiresAt).toLocaleString());
      setSessionStatus("Session extended.");
    } catch (error) {
      setSessionStatus(error instanceof Error ? error.message : "Failed to extend session.");
    }
  }

  return (
    <div className={isStitchRoute ? "" : "app-shell"}>
      {!isStitchRoute && (
        <header className="app-header">
          <div>
            <h1>PSIRUK</h1>
            <p>From reactive survival to sovereign creation.</p>
            {sessionExpiry && <p className="session-expiry">Session expires: {sessionExpiry}</p>}
            {sessionStatus && (
              <p className="session-expiry status-message" role="status" aria-live="polite">
                {sessionStatus}
              </p>
            )}
          </div>
          {canShowLogout && (
            <nav className="link-row" aria-label="Session actions">
              {SHOW_SESSION_DEBUG_CONTROLS && (
                <button type="button" onClick={() => void handleRefreshSession()}>
                  Extend session
                </button>
              )}
              <button type="button" onClick={() => void handleLogout()}>
                Logout
              </button>
            </nav>
          )}
        </header>
      )}
      {API_CONFIGURATION_ERROR && (
        <p className="error" role="alert">
          {API_CONFIGURATION_ERROR}
        </p>
      )}
      <Routes>
        <Route path="/" element={<Navigate to="/onboarding" replace />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/calibrate" element={<CalibrationPage />} />
        <Route path="/today" element={<TodayPage />} />
        <Route path="/privacy-memory" element={<PrivacyPage />} />
        <Route path="/stitch" element={<Navigate to="/stitch/today" replace />} />
        <Route
          path="/stitch/today"
          element={
            <TodayDailyField
              starBalance={starBalance}
              initialLensMode={lensMode}
              onLensChange={setLensMode}
              onNavigate={handleFlowNavigate}
              onActiveNodeChange={setActiveNode}
            />
          }
        />
        <Route
          path="/stitch/coach"
          element={
            <AlchemyCoach
              lensMode={lensMode}
              activeNode={activeNode}
              onLaunchRitual={handleLaunchRitual}
              onNavigate={handleFlowNavigate}
            />
          }
        />
        <Route
          path="/stitch/ritual"
          element={
            <SignatureRitualPlayer
              ritualType={activeRitual.ritual_type}
              focusIntention={activeRitual.focus_intention || undefined}
              activeNode={activeNode}
              lensMode={lensMode}
              onExit={() => handleFlowNavigate("/today")}
              onComplete={() => handleFlowNavigate("/today")}
            />
          }
        />
        <Route path="/stitch/sanctuary" element={<ToroidalSanctuary initialStarBalance={starBalance} lensMode={lensMode} />} />
        <Route path="/stitch/privacy-memory" element={<Navigate to="/stitch/vault" replace />} />
        <Route path="/stitch/vault" element={<PrivacyMemoryVault starBalance={starBalance} initialLensMode={lensMode} onLensChange={setLensMode} />} />
        <Route path="/rituals" element={<RitualLibraryPage />} />
        <Route path="/meditation" element={<MeditationPage />} />
        <Route path="/manifestation" element={<ManifestationPage />} />
        <Route path="/milestones" element={<MilestonesPage />} />
        <Route path="/weekly-review" element={<WeeklyReviewPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/vault" element={<ConstellationVaultPage />} />
        <Route path="/support" element={<SupportPage />} />
        <Route path="/ops-readiness" element={<OpsReadinessPage />} />
        <Route path="/beta-ops" element={<BetaOpsPage />} />
        <Route path="/launch-readiness" element={<LaunchReadinessPage />} />
        <Route path="/legal/terms" element={<TermsPage />} />
        <Route path="/legal/privacy" element={<PrivacyPolicyPage />} />
        <Route path="/legal/symbolic-disclaimer" element={<SymbolicDisclaimerPage />} />
        <Route path="/legal/data-deletion" element={<DataDeletionPolicyPage />} />
      </Routes>
      {isStitchRoute && route !== "/ritual" && <BottomNav currentRoute={route} onNavigate={handleFlowNavigate} />}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>
);
```


