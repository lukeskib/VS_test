import React, { useEffect, useState } from "react";
import type { LensMode } from "../config/lensCopy";
import { api } from "../lib/api";

interface MemoryTheme {
  id: string;
  theme_category?: string;
  themeCategory?: string;
  summary: string;
}

interface PrivacyVaultProps {
  starBalance?: number;
  initialLensMode?: LensMode;
  onLensChange?: (mode: LensMode) => void;
}

export const PrivacyMemoryVault: React.FC<PrivacyVaultProps> = ({ starBalance = 3, initialLensMode = "grounded", onLensChange }) => {
  const [memoryOptIn, setMemoryOptIn] = useState<boolean>(true);
  const [themes, setThemes] = useState<MemoryTheme[]>([]);
  const [lensMode, setLensMode] = useState<LensMode>(initialLensMode);
  const [showPurgeModal, setShowPurgeModal] = useState<boolean>(false);
  const [isPurging, setIsPurging] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = (await api.getMemory()) as { memoryOptIn?: boolean; lensMode?: LensMode; themes?: MemoryTheme[] };
        if (!active) return;
        if (typeof data.memoryOptIn === "boolean") setMemoryOptIn(data.memoryOptIn);
        if (data.lensMode) setLensMode(data.lensMode);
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
      setErrorMessage(error instanceof Error ? error.message : "Unable to save memory setting.");
    }
  };

  const handleLensChange = async (nextLens: LensMode) => {
    setErrorMessage("");
    setLensMode(nextLens);
    onLensChange?.(nextLens);
    try {
      await api.updateMemorySettings({ lensMode: nextLens });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to save lens mode.");
    }
  };

  const handleConfirmPurge = async () => {
    setErrorMessage("");
    setIsPurging(true);
    try {
      await api.purgeMemory();
      setThemes([]);
      setMemoryOptIn(false);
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
        <span className="font-headline text-title-lg text-warm-cream tracking-tight whitespace-nowrap">Sovereign Architect</span>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-charcoal-surface border border-brushed-gold/25 font-mono text-mono-sm text-warm-cream tabular-nums">
          ✦ {starBalance} {starBalance === 1 ? "Star" : "Stars"}
        </span>
      </header>

      <main className="flex-1 px-page-margin pt-gutter-lg pb-28 flex flex-col gap-gutter-lg">
        {errorMessage && <p role="alert" className="bg-error-container border border-error text-on-error-container px-3 py-2 rounded-md">{errorMessage}</p>}
        <section className="bg-charcoal-surface border border-brushed-gold/25 rounded-md p-page-margin flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-headline text-headline-md text-warm-cream">Transformational Memory</span>
            </div>
            <button type="button" role="switch" aria-checked={memoryOptIn} onClick={() => void handleToggleMemory()} className={`relative mt-1 inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors duration-state-change ${memoryOptIn ? "bg-brushed-gold border-brushed-gold" : "bg-surface-container-highest border-brushed-gold/25"}`}>
              <span className={`pointer-events-none inline-block h-5 w-5 translate-y-px rounded-full transition-transform duration-state-change ${memoryOptIn ? "translate-x-5 bg-on-primary" : "translate-x-0.5 bg-muted-warm-gray"}`} />
            </button>
          </div>
          <div className="flex flex-wrap gap-gutter-sm">
            {themes.map((theme) => (
              <span key={theme.id} className="inline-flex items-center gap-gutter-xs pl-3 pr-2 py-1.5 rounded-full bg-surface-container-high text-warm-cream border border-brushed-gold/25 font-label text-label-md">
                {theme.summary}
              </span>
            ))}
          </div>
        </section>

        <section className="bg-charcoal-surface border border-brushed-gold/25 rounded-md p-page-margin flex flex-col gap-gutter-md">
          <span className="font-title text-title-md text-warm-cream">Lens Mode</span>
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
        </section>

        <button type="button" onClick={() => setShowPurgeModal(true)} className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded bg-error text-on-error font-label text-label-lg transition-opacity duration-state-change hover:opacity-90">
          Purge All Data
        </button>
      </main>

      {showPurgeModal && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-deep-obsidian/85 px-page-margin">
          <div className="w-full max-w-sm rounded-md bg-charcoal-surface border border-error p-page-margin flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-warm-cream">Purge All Stored Data?</h2>
            <div className="flex items-center justify-end gap-gutter-sm">
              <button type="button" onClick={() => setShowPurgeModal(false)} className="px-4 py-2 rounded border border-brushed-gold/25">Cancel</button>
              <button type="button" disabled={isPurging} onClick={() => void handleConfirmPurge()} className="px-4 py-2 rounded bg-error text-on-error disabled:opacity-50">
                {isPurging ? "Purging..." : "Confirm Purge"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
