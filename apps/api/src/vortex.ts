export interface DateVectors {
  day: number;
  month: number;
  year: number;
  dayMonth: number;
  universalDay: number;
}

export interface FieldReading {
  activeNode: number;
  activeTormentor?: 10 | 11 | 12;
  resonanceDelta: number;
  coherenceState: "high_coherence" | "mirror_day" | "normal";
}

export function vortexReduce(n: number): number {
  if (n <= 0) return 0;
  return n % 9 === 0 ? 9 : n % 9;
}

export function toVectors(date: Date): DateVectors {
  const day = vortexReduce(date.getUTCDate());
  const month = vortexReduce(date.getUTCMonth() + 1);
  const year = vortexReduce(date.getUTCFullYear());
  const dayMonth = vortexReduce(day + month);
  const universalDay = vortexReduce(day + month + year);
  return { day, month, year, dayMonth, universalDay };
}

export function natalVectorsFromBirthDate(birthDate: Date): DateVectors & { lifePath: number } {
  const base = toVectors(birthDate);
  const lifePath = vortexReduce(base.day + base.month + base.year);
  return { ...base, lifePath };
}

export function natalVectorsFromSeed(symbolicSeed: number): DateVectors & { lifePath: number } {
  const seed = vortexReduce(symbolicSeed);
  return {
    day: seed,
    month: seed,
    year: seed,
    dayMonth: vortexReduce(seed + seed),
    universalDay: vortexReduce(seed + seed + seed),
    lifePath: seed,
  };
}

export function computeFieldReading(
  current: DateVectors,
  natal: { dayMonth: number; lifePath: number },
  emotionalIntensity?: number
): FieldReading {
  const activeNode = vortexReduce(current.universalDay + natal.lifePath);
  const resonanceDelta = Math.abs(current.universalDay - natal.lifePath);
  const frictionIndex = (((current.dayMonth + natal.dayMonth) % 3) + 10) as 10 | 11 | 12;

  let coherenceState: FieldReading["coherenceState"] = "normal";
  if (resonanceDelta === 0) coherenceState = "mirror_day";
  else if ([3, 6, 9].includes(activeNode)) coherenceState = "high_coherence";

  const activeTormentor = emotionalIntensity && emotionalIntensity >= 7 ? frictionIndex : undefined;
  return { activeNode, activeTormentor, resonanceDelta, coherenceState };
}

export function groundedPatternForTormentor(tormentor?: 10 | 11 | 12): string | undefined {
  if (tormentor === 10) return "Pattern: Unmet Will";
  if (tormentor === 11) return "Pattern: Unstructured Urgency";
  if (tormentor === 12) return "Pattern: Resentment";
  return undefined;
}
