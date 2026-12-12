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
