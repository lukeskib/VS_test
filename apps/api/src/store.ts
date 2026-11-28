import { randomUUID } from "node:crypto";
import type { EnergyLogRecord, MemoryThemeRecord, SovereignActionRecord, UserRecord } from "./types.js";

export const store = {
  users: new Map<string, UserRecord>(),
  energyLogs: new Map<string, EnergyLogRecord>(),
  actions: new Map<string, SovereignActionRecord>(),
  memoryThemes: new Map<string, MemoryThemeRecord>(),
  ritualSessions: new Map<string, { id: string; userId: string; completed: boolean; reflection?: string; createdAt: string }>(),
};

export function createId() {
  return randomUUID();
}

export function userMemoryThemes(userId: string): MemoryThemeRecord[] {
  return Array.from(store.memoryThemes.values()).filter((m) => m.userId === userId);
}

export function userEnergyLogs(userId: string): EnergyLogRecord[] {
  return Array.from(store.energyLogs.values())
    .filter((e) => e.userId === userId)
    .sort((a, b) => a.logDate.localeCompare(b.logDate));
}

export function userActions(userId: string): SovereignActionRecord[] {
  return Array.from(store.actions.values())
    .filter((a) => a.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
