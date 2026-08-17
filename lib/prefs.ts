// Anonymous, login-free personal layer.
// Everything here lives in localStorage only — no server, no accounts, no PII.
// This is the piece that replaces "log in with Spotify to customise your own playlist".

import { MoodSlug } from "./types";

// Bump this whenever the ambient layer set or default levels change.
// Saved mixes take priority over defaults, so a stale key means old (possibly
// zeroed) slider values silently override every new default. Versioning the
// key discards them cleanly instead.
const KEY = "chupkotha-prefs-v4";

export interface Prefs {
  deviceId: string;
  hasEntered: boolean;
  lastMood: MoodSlug;
  favourites: string[]; // track ids
  hiddenTracks: string[]; // track ids the user skipped away from
  ambientMix: Partial<Record<MoodSlug, Record<string, number>>>;
  shuffleOrder: Partial<Record<MoodSlug, string[]>>; // persisted per session-ish
}

function uuid(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return "id-" + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

const DEFAULT: Prefs = {
  deviceId: "",
  hasEntered: false,
  lastMood: "tong",
  favourites: [],
  hiddenTracks: [],
  ambientMix: {},
  shuffleOrder: {},
};

export function loadPrefs(): Prefs {
  if (typeof window === "undefined") return { ...DEFAULT, deviceId: "" };
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) {
      const fresh = { ...DEFAULT, deviceId: uuid() };
      window.localStorage.setItem(KEY, JSON.stringify(fresh));
      return fresh;
    }
    const parsed = JSON.parse(raw) as Partial<Prefs>;
    // merge so new fields don't break old saved prefs
    return { ...DEFAULT, deviceId: parsed.deviceId || uuid(), ...parsed };
  } catch {
    return { ...DEFAULT, deviceId: uuid() };
  }
}

export function savePrefs(p: Prefs): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* storage full or blocked — fail silently, app still works on defaults */
  }
}

export function resetPrefs(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KEY);
}

// Fisher–Yates shuffle
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
