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

type CoachHistoryEntry = {
  role: "user" | "assistant";
  content: string;
};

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
      "You checked in with moderate energy and a guarded tone. Notice what is sitting beneath the hesitation right now—without trying to fix it yet. What is the one decision you are postponing?",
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
      "That is protective delay—treating clarity as a threat to connection. Notice the difference between the emotion (fear of friction) and the story ('directness costs me security'). Let's anchor the reframe before you act.",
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
    const history: CoachHistoryEntry[] = messages
      .slice(-12)
      .map((item) => ({
        role: item.role === "coach" ? "assistant" : "user",
        content: item.content,
      }));
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: "user", content: trimmed, timestamp: nowTime }]);
    setInput("");
    setIsSending(true);

    try {
      const data = (await api.coachMessage({ message: trimmed, history })) as {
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
                  <span className="text-brushed-gold text-label-md">✦</span>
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
                  <p className="font-display text-headline-md text-warm-cream text-balance">“{msg.beliefReframe.identity_statement}”</p>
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
                  <span className="font-mono text-mono-sm text-muted-warm-gray uppercase">Guided Ritual • 5 Min</span>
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
