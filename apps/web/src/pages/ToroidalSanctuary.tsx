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

export const ToroidalSanctuary: React.FC<ToroidalSanctuaryProps> = ({ initialStarBalance = 3, lensMode = "esoteric" }) => {
  const [starBalance, setStarBalance] = useState<number>(initialStarBalance);
  const [cohort, setCohort] = useState<CohortState>(INITIAL_COHORT);
  const [selectedNode, setSelectedNode] = useState<number>(4);
  const [cards, setCards] = useState<VaultCard[]>([]);
  const [errorMessage, setErrorMessage] = useState("");

  const copy = LENS_COPY[lensMode];
  const progressPercent = Math.round((cohort.day_number / cohort.total_days) * 100);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = (await api.getActiveCohort()) as { cohort?: CohortState; starBalance?: number; star_balance?: number };
        if (!active) return;
        if (data.cohort) setCohort(data.cohort);
        const balance = typeof data.star_balance === "number" ? data.star_balance : data.starBalance;
        if (typeof balance === "number") setStarBalance(balance);
      } catch (error) {
        if (!active) return;
        setErrorMessage(error instanceof Error ? error.message : "Unable to load sanctuary.");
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
        const data = (await api.browseVaultCards(selectedNode)) as { cards?: VaultCard[] };
        if (active && Array.isArray(data.cards)) setCards(data.cards);
      } catch (error) {
        if (active) setErrorMessage(error instanceof Error ? error.message : "Unable to load vault cards.");
      }
    })();
    return () => {
      active = false;
    };
  }, [selectedNode]);

  const handleUnlock = async (cardId: string) => {
    setErrorMessage("");
    try {
      const unlocked = (await api.unlockVaultCard(cardId)) as VaultCard;
      setCards((prev) => prev.map((c) => (c.id === cardId ? { ...c, ...unlocked, is_unlocked: true } : c)));
      setStarBalance((prev) => Math.max(0, prev - 1));
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unlock failed.");
    }
  };

  const unlockedCards = cards.filter((c) => c.is_unlocked);
  const sealedCards = cards.filter((c) => !c.is_unlocked);

  return (
    <div className="min-h-screen w-full max-w-md mx-auto flex flex-col bg-deep-obsidian text-warm-cream font-body antialiased relative">
      <header className="sticky top-0 z-20 bg-deep-obsidian border-b border-brushed-gold/25 px-page-margin py-3 flex items-center justify-between gap-gutter-sm">
        <span className="font-headline text-title-lg text-warm-cream tracking-tight whitespace-nowrap">Sovereign Architect</span>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-charcoal-surface border border-brushed-gold/25 font-mono text-mono-sm text-warm-cream tabular-nums">
          ✦ {starBalance} {copy.starUnit}
        </span>
      </header>
      <main className="flex-1 px-page-margin pt-gutter-lg pb-28 flex flex-col gap-gutter-lg">
        {errorMessage && <p role="alert" className="bg-error-container border border-error text-on-error-container px-3 py-2 rounded-md">{errorMessage}</p>}
        <section className="bg-charcoal-surface border border-brushed-gold/25 rounded-md p-page-margin">
          <h1 className="font-display text-display-lg-mobile text-warm-cream">{copy.sanctuaryTitle}</h1>
          <p className="font-body text-body-md text-muted-warm-gray">
            Day {cohort.day_number} of {cohort.total_days} • {cohort.phase_title}
          </p>
          <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden mt-3">
            <div className="h-full bg-brushed-gold rounded-full transition-all duration-state-change" style={{ width: `${progressPercent}%` }} />
          </div>
        </section>

        <section className="flex items-center gap-gutter-sm overflow-x-auto pb-1" role="group" aria-label={`Filter by Active ${copy.nodePrefix}`}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={selectedNode === n}
              onClick={() => setSelectedNode(n)}
              className={`shrink-0 px-3 py-1.5 rounded-full border font-mono text-mono-sm transition-colors duration-state-change ${
                selectedNode === n
                  ? "bg-primary-container text-on-primary-container border-brushed-gold"
                  : "bg-surface-container-high text-muted-warm-gray border-brushed-gold/25 hover:text-warm-cream"
              }`}
            >
              {String(n).padStart(2, "0")}
            </button>
          ))}
        </section>

        {unlockedCards.map((card) => (
          <article key={card.id} className="bg-charcoal-surface border border-brushed-gold/50 rounded-md p-page-margin flex flex-col gap-gutter-md">
            <span className="font-mono text-mono-sm text-muted-warm-gray uppercase">
              {copy.chamberLabel} {String(card.chamber_number).padStart(2, "0")} • {copy.nodePrefix} {String(card.active_node).padStart(2, "0")}
            </span>
            <p className="font-body text-body-md text-muted-warm-gray text-pretty">{card.anonymized_fear}</p>
            <p className="font-body text-body-md text-warm-cream text-pretty">{card.reframe_statement}</p>
            <p className="font-body text-body-md text-warm-cream text-pretty">{card.action_taken}</p>
          </article>
        ))}

        {sealedCards.length > 0 && (
          <div className="grid grid-cols-2 gap-gutter-md items-stretch">
            {sealedCards.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => void handleUnlock(card.id)}
                className="h-full bg-charcoal-surface border border-brushed-gold/25 rounded-md p-gutter-md flex flex-col gap-gutter-md text-left hover:border-brushed-gold/60"
              >
                <span className="font-headline text-title-lg text-warm-cream">
                  {copy.nodePrefix} {String(card.active_node).padStart(2, "0")}
                </span>
                <span className="font-mono text-mono-sm text-muted-warm-gray">1 ✦ to Unlock</span>
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
