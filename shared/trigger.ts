import type { ExplainRequest } from "./types";

/** Pause after mouseup or a shift-selection keyup. The highlight is already stable; this only collapses a trailing keyup. */
export const SELECTION_SETTLE_MS = 120;

export function normalizeSelection(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

export function shouldExplain(text: string): boolean {
  const normalized = normalizeSelection(text);
  if (normalized.length < 3 || normalized.length > 8000) return false;
  return /[\p{L}\p{N}]/u.test(normalized);
}

export function clip(text: string, max: number): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= max) return normalized;
  return `${normalized.slice(0, Math.max(0, max - 1)).trimEnd()}…`;
}

export function pageLabel(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
    const path = parsed.pathname === "/" ? "" : parsed.pathname;
    return `${parsed.host}${path}`;
  } catch {
    return "";
  }
}

export function windowAround(haystack: string, needle: string, radius = 450): string {
  const source = haystack.replace(/\s+/g, " ").trim();
  const target = needle.replace(/\s+/g, " ").trim();
  if (!source) return "";
  const probe = target.slice(0, 80).toLowerCase();
  const index = probe ? source.toLowerCase().indexOf(probe) : -1;
  if (index < 0) return clip(source, radius * 2);
  const start = Math.max(0, index - radius);
  const end = Math.min(source.length, index + target.length + radius);
  return source.slice(start, end).trim();
}

export function buildContext(
  parts: { before: string; current: string; after: string },
  highlight: string,
): string {
  const before = clip(parts.before, 500);
  const after = clip(parts.after, 500);
  const current =
    parts.current.replace(/\s+/g, " ").trim().length > 1100
      ? windowAround(parts.current, highlight, 450)
      : clip(parts.current, 1100);
  return clip([before, current, after].filter(Boolean).join("\n"), 1800);
}

export function cacheKey(request: ExplainRequest): string {
  return [
    request.mode,
    request.depth,
    normalizeSelection(request.followup ?? ""),
    normalizeSelection(request.text),
  ].join("|");
}
