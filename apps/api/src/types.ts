export type LensMode = "grounded" | "esoteric";
export type ProgressionState = "stray_cat" | "observer" | "sovereign_architect";

export interface UserRecord {
  id: string;
  email: string;
  lensMode: LensMode;
  progressionState: ProgressionState;
  memoryOptIn: boolean;
  disclaimerAcceptedAt: string;
  birthDate?: string;
  symbolicSeed?: number;
}

export interface EnergyLogRecord {
  id: string;
  userId: string;
  logDate: string;
  moodLabel: string;
  energyLevel: number;
  emotionalIntensity: number;
  activeNode: number;
  activeTormentor?: 10 | 11 | 12;
  dailyReadingSummary: string;
  createdAt: string;
}

export interface SovereignActionRecord {
  id: string;
  userId: string;
  energyLogId?: string;
  actionText: string;
  dueDate: string;
  status: "pending" | "completed" | "skipped";
  completedAt?: string;
  createdAt: string;
}

export interface MemoryThemeRecord {
  id: string;
  userId: string;
  themeCategory: "trigger" | "belief" | "goal" | "breakthrough";
  summary: string;
  active: boolean;
  updatedAt: string;
}
