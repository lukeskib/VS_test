export type CalibrationContext = {
  storyId: string;
  selectedSymbols: string[];
  tormentorNumber: number;
  tormentorName: string;
  tormentorLegacyName?: string;
  mirrorSeed: string;
  creatorSpark?: string;
  mirrorReflection?: string;
  completedAt: string;
};

const CALIBRATION_CONTEXT_KEY = "psiruk_calibration_context";

export function saveCalibrationContext(context: Omit<CalibrationContext, "completedAt">) {
  const persisted: CalibrationContext = { ...context, completedAt: new Date().toISOString() };
  sessionStorage.setItem(CALIBRATION_CONTEXT_KEY, JSON.stringify(persisted));
  return persisted;
}

export function loadCalibrationContext(): CalibrationContext | null {
  const raw = sessionStorage.getItem(CALIBRATION_CONTEXT_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as CalibrationContext;
  } catch {
    sessionStorage.removeItem(CALIBRATION_CONTEXT_KEY);
    return null;
  }
}

export function clearCalibrationContext() {
  sessionStorage.removeItem(CALIBRATION_CONTEXT_KEY);
}
