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
    anonymized_fear: "“If I stop over-explaining my decisions, people will think I am cold or arrogant.”",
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
              ✦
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
                        ✦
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
                Day {cohort.day_number} of {cohort.total_days} • {cohort.phase_title}
              </span>
              <span className="font-mono text-mono-sm text-muted-warm-gray tabular-nums">
                {cohort.day_number} / {cohort.total_days}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
              <div className="h-full bg-brushed-gold rounded-full transition-all duration-state-change" style={{ width: `${progressPercent}%` }} />
            </div>
            <div className="flex items-center justify-between pt-gutter-xs">
              <span className="font-label text-label-md text-muted-warm-gray">{copy.proofLoopLabel}: Belief → Ritual → Action</span>
              <span className="font-mono text-mono-sm text-warm-cream tabular-nums">= +1 ✦</span>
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
                  {copy.chamberLabel} {String(card.chamber_number).padStart(2, "0")} • {copy.nodePrefix} {String(card.active_node).padStart(2, "0")}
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
                    <span className="font-mono text-mono-sm text-muted-warm-gray">1 ✦ to Unlock</span>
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
              Spend 1 earned ✦ to reveal this anonymized breakthrough for {copy.nodePrefix} {String(pendingUnlockCard.active_node).padStart(2, "0")}.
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
                {isUnlocking ? "Unlocking..." : "Spend 1 ✦"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
