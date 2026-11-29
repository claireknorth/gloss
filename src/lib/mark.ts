type HighlightCtor = new (...ranges: Range[]) => unknown;

type HighlightRegistry = {
  set: (name: string, highlight: unknown) => void;
  delete: (name: string) => void;
};

function registry(): HighlightRegistry | null {
  const css = CSS as unknown as { highlights?: HighlightRegistry };
  return css.highlights ?? null;
}

export function markRange(range: Range | null): void {
  const highlights = registry();
  if (!highlights) return;
  if (!range) {
    highlights.delete("gloss-mark");
    return;
  }
  const Ctor = (window as unknown as { Highlight?: HighlightCtor }).Highlight;
  if (!Ctor) return;
  highlights.set("gloss-mark", new Ctor(range));
}
