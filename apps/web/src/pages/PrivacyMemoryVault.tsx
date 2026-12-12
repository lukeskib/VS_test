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
              ✦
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
            <span className="font-label text-label-md text-muted-warm-gray">Stored Themes (Tap × to forget)</span>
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
              Anchors your 9-node cycle. Enter your birth date (encrypted at rest) or pick a symbolic seed (1–9).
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
