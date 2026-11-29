import type { Depth } from "../../shared/types";

const STORAGE_KEY = "gloss.v1";

export type WebSettings = {
  apiKey: string;
  depth: Depth;
  live: boolean;
};

export const defaultSettings: WebSettings = {
  apiKey: "",
  depth: "standard",
  live: true,
};

export function loadSettings(): WebSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultSettings;
    const parsed = JSON.parse(raw) as Partial<WebSettings>;
    return {
      apiKey: typeof parsed.apiKey === "string" ? parsed.apiKey : "",
      depth: parsed.depth === "brief" ? "brief" : "standard",
      live: parsed.live !== false,
    };
  } catch {
    return defaultSettings;
  }
}

let snapshot = defaultSettings;
let loaded = false;
const listeners = new Set<() => void>();

export function getSettings(): WebSettings {
  if (!loaded && typeof window !== "undefined") {
    snapshot = loadSettings();
    loaded = true;
  }
  return snapshot;
}

export function subscribeSettings(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function saveSettings(settings: WebSettings): void {
  snapshot = settings;
  loaded = true;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  listeners.forEach((listener) => listener());
}
