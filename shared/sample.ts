export type TermNote = {
  keys: string[];
  note: string;
};

export type DocNotes = {
  passages: Record<string, string>;
  terms: TermNote[];
};

export type PickedNote = {
  note: string;
  kind: "term" | "passage";
  shorter: string;
};

export function firstSentence(text: string): string {
  const trimmed = text.trim();
  const match = trimmed.match(/^.+?(?<!\d)[.?!](?=\s|$)/);
  return (match?.[0] ?? trimmed).trim();
}

export function pickNote(
  highlight: string,
  paragraphId: string | null,
  notes: DocNotes | undefined,
): PickedNote | null {
  if (!notes) return null;
  const lower = highlight.toLowerCase().replace(/\s+/g, " ").trim();
  if (!lower) return null;

  let best: TermNote | null = null;
  let bestLength = 0;
  for (const term of notes.terms) {
    for (const key of term.keys) {
      const normalized = key.toLowerCase().replace(/\s+/g, " ").trim();
      if (!normalized) continue;
      const hit =
        lower.includes(normalized) || (normalized.includes(lower) && lower.length >= 4);
      if (hit && normalized.length > bestLength) {
        best = term;
        bestLength = normalized.length;
      }
    }
  }

  const words = lower.split(" ").filter(Boolean).length;
  const passage = paragraphId ? notes.passages[paragraphId] : undefined;
  const preferTerm = words <= 6 || lower.length < 90;
  const chosen = preferTerm && best ? best.note : passage || best?.note;
  if (!chosen) return null;
  const kind = preferTerm && best ? "term" : passage ? "passage" : "term";
  return { note: chosen, kind, shorter: firstSentence(chosen) };
}
