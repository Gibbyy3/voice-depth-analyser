import type { HistorySession } from "@/types";

const STORAGE_KEY = "voice-depth-analyzer-history";

const isBrowser = () => typeof window !== "undefined";

export const loadSessionHistory = (): HistorySession[] => {
  if (!isBrowser()) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw) as HistorySession[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeSessionHistory = (history: HistorySession[]) => {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
};

export const saveSessionHistory = (entry: HistorySession) => {
  const current = loadSessionHistory();
  const next = [entry, ...current].slice(0, 12);
  writeSessionHistory(next);
  return next;
};

export const deleteSessionHistory = (id: string) => {
  const next = loadSessionHistory().filter((entry) => entry.id !== id);
  writeSessionHistory(next);
  return next;
};
