"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { buildContext } from "../../shared/trigger";
import { ExplainError, streamExplain } from "../../shared/explain";
import { placeCard, type CardPlacement } from "../../shared/place";
import { pickNote, type PickedNote } from "../../shared/sample";
import { SELECTION_SETTLE_MS, normalizeSelection, shouldExplain } from "../../shared/trigger";
import type { ExplainMode } from "../../shared/types";
import { documents, getDocument } from "@/content/documents";
import { notes } from "@/content/notes";
import { markRange } from "@/lib/mark";
import { defaultSettings, getSettings, saveSettings, subscribeSettings } from "@/lib/settings";
import { Button } from "@/components/ui/button";
import { GlossCard } from "@/components/gloss-card";
import { SettingsDialog } from "@/components/settings-dialog";
import "@/styles/gloss.css";

type Target = {
  text: string;
  context: string;
  paraId: string | null;
  title: string;
  url: string;
  range: Range | null;
  rect: DOMRect;
};

type CardState = {
  quote: string;
  body: string;
  full: string;
  status: "loading" | "ready" | "error";
  source: "prepared" | "grok" | null;
  error?: string;
  shorterOn: boolean;
  prepared: PickedNote | null;
};

type SavedNote = {
  id: string;
  quote: string;
  note: string;
  source: "prepared" | "grok";
  paraId: string | null;
};

function readSelection(): { text: string; range: Range } | null {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) return null;
  const text = normalizeSelection(selection.toString());
  if (!shouldExplain(text)) return null;
  const range = selection.getRangeAt(0);
  const node = range.startContainer;
  if (node.getRootNode() instanceof ShadowRoot) return null;
  const element = node instanceof Element ? node : node.parentElement;
  if (!element) return null;
  if (element.closest("input, textarea, select, [data-gloss-ui]")) return null;
  const article = document.querySelector("[data-article]");
  if (!article?.contains(element)) return null;
  return { text, range };
}

function contextFor(range: Range, highlight: string, fallback: string): { context: string; paraId: string | null } {
  const node = range.startContainer;
  const element = node instanceof Element ? node : node.parentElement;
  const block = element?.closest("[data-para]");
  const paraId = block?.getAttribute("data-para") ?? null;
  return {
    paraId,
    context: buildContext(
      {
        before: block?.previousElementSibling?.textContent ?? "",
        current: block?.textContent ?? fallback,
        after: block?.nextElementSibling?.textContent ?? "",
      },
      highlight,
    ),
  };
}

function liveRect(target: Target): DOMRect {
  if (!target.range) return target.rect;
  try {
    if (target.range.getClientRects().length === 0) return target.rect;
    return target.range.getBoundingClientRect();
  } catch {
    return target.rect;
  }
}

export function Reader() {
  const [docId, setDocId] = useState(documents[0].id);
  const settings = useSyncExternalStore(subscribeSettings, getSettings, () => defaultSettings);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [card, setCard] = useState<CardState | null>(null);
  const [target, setTarget] = useState<Target | null>(null);
  const [notesByDoc, setNotesByDoc] = useState<Record<string, SavedNote[]>>({});
  const [placement, setPlacement] = useState<CardPlacement>({ sheet: false, top: 120, left: 24 });
  const cardRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef(settings);
  const docRef = useRef(docId);
  const openRef = useRef(false);
  const lastTextRef = useRef("");
  const requestRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const targetRef = useRef<Target | null>(null);
  const cardStateRef = useRef<CardState | null>(null);
  const settingsOpenRef = useRef(false);
  useEffect(() => {
    settingsRef.current = settings;
    docRef.current = docId;
    openRef.current = card !== null;
    targetRef.current = target;
    cardStateRef.current = card;
    settingsOpenRef.current = settingsOpen;
  });

  const doc = getDocument(docId);
  const margin = notesByDoc[docId] ?? [];

  const dismiss = useCallback(() => {
    abortRef.current?.abort();
    lastTextRef.current = "";
    setCard(null);
    setTarget(null);
    markRange(null);
  }, []);

  const remember = useCallback((quote: string, note: string, source: "prepared" | "grok", paraId: string | null) => {
    const id = docRef.current;
    setNotesByDoc((current) => {
      const list = current[id] ?? [];
      const key = normalizeSelection(quote);
      const next = [{ id: `${Date.now()}`, quote, note, source, paraId }, ...list.filter((item) => normalizeSelection(item.quote) !== key)];
      return { ...current, [id]: next.slice(0, 20) };
    });
  }, []);

  const run = useCallback(
    async (mode: ExplainMode, followup?: string, forceLive?: boolean) => {
      const current = targetRef.current;
      const prefs = settingsRef.current;
      if (!current) return;
      const prepared = pickNote(current.text, current.paraId, notes[docRef.current]);
      const id = ++requestRef.current;
      abortRef.current?.abort();
      const hasKey = Boolean(prefs.apiKey.trim());
      const live = hasKey && (forceLive || prefs.live || mode !== "explain");
      const quote = current.text.length > 220 ? `${current.text.slice(0, 219).trimEnd()}…` : current.text;

      if (!live) {
        if ((mode === "deeper" || mode === "ask") && !hasKey) {
          setCard({
            quote,
            body: cardStateRef.current?.body ?? prepared?.note ?? "",
            full: cardStateRef.current?.full ?? prepared?.note ?? "",
            status: "error",
            source: prepared ? "prepared" : null,
            error: "A follow-up needs a Grok key.",
            shorterOn: false,
            prepared,
          });
          return;
        }
        if (!prepared) {
          setCard({
            quote,
            body: "",
            full: "",
            status: "error",
            source: null,
            error: "There's no prepared note for that highlight. Add a Grok key to explain it.",
            shorterOn: false,
            prepared: null,
          });
          return;
        }
        const body = mode === "simpler" ? prepared.shorter : prepared.note;
        setCard({
          quote,
          body,
          full: prepared.note,
          status: "ready",
          source: "prepared",
          shorterOn: mode === "simpler",
          prepared,
        });
        if (mode === "explain") remember(current.text, prepared.note, "prepared", current.paraId);
        return;
      }

      const prior = cardStateRef.current?.full || cardStateRef.current?.body;
      setCard((existing) => ({
        quote,
        body: mode === "explain" ? "" : (existing?.full ?? existing?.body ?? ""),
        full: existing?.full ?? existing?.body ?? "",
        status: "loading",
        source: "grok",
        shorterOn: false,
        prepared,
      }));

      const abort = new AbortController();
      abortRef.current = abort;
      try {
        const note = await streamExplain({
          apiKey: prefs.apiKey,
          signal: abort.signal,
          request: {
            text: current.text,
            context: current.context,
            title: current.title,
            url: current.url,
            depth: prefs.depth,
            mode,
            followup,
            prior: mode === "explain" ? undefined : prior,
          },
          onText: (full) => {
            if (id !== requestRef.current) return;
            setCard((existing) =>
              existing
                ? { ...existing, status: "loading", source: "grok", body: full, full, shorterOn: false }
                : existing,
            );
          },
        });
        if (id !== requestRef.current) return;
        setCard((existing) =>
          existing ? { ...existing, status: "ready", source: "grok", body: note, full: note } : existing,
        );
        remember(current.text, note, "grok", current.paraId);
      } catch (error) {
        if (abort.signal.aborted || id !== requestRef.current) return;
        const message = error instanceof ExplainError ? error.message : "Couldn't reach Grok.";
        setCard((existing) =>
          existing ? { ...existing, status: "error", error: message, body: existing.body } : existing,
        );
      }
    },
    [remember],
  );

  const openTarget = useCallback(
    (next: Target) => {
      if (normalizeSelection(next.text) === lastTextRef.current && openRef.current) return;
      lastTextRef.current = normalizeSelection(next.text);
      setTarget(next);
      targetRef.current = next;
      if (next.range) markRange(next.range);
      void run("explain");
    },
    [run],
  );

  useEffect(() => {
    let timer = 0;
    let downInUi = false;

    const inUi = (event: Event) =>
      event.composedPath().some((node) => node instanceof Element && node.hasAttribute("data-gloss-ui"));

    const onMouseDown = (event: MouseEvent) => {
      window.clearTimeout(timer);
      downInUi = inUi(event);
    };

    const onMouseUp = () => {
      if (downInUi) {
        downInUi = false;
        return;
      }
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const found = readSelection();
        if (!found) {
          if (openRef.current) dismiss();
          return;
        }
        const piece = getDocument(docRef.current);
        const around = contextFor(found.range, found.text, found.text);
        openTarget({
          text: found.text,
          context: around.context,
          paraId: around.paraId,
          title: piece.title,
          url: window.location.href,
          range: found.range,
          rect: found.range.getBoundingClientRect(),
        });
      }, SELECTION_SETTLE_MS);
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (!settingsOpenRef.current) dismiss();
        return;
      }
      if (event.key === "Shift" || event.key.startsWith("Arrow")) onMouseUp();
    };

    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("mouseup", onMouseUp);
    document.addEventListener("keyup", onKeyUp);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("keyup", onKeyUp);
    };
  }, [dismiss, openTarget]);

  function chooseDoc(id: string) {
    if (id === docId) return;
    abortRef.current?.abort();
    lastTextRef.current = "";
    setCard(null);
    setTarget(null);
    markRange(null);
    setDocId(id);
  }

  useLayoutEffect(() => {
    if (!target || !card) return;
    const measure = () => {
      const rect = liveRect(target);
      const height = cardRef.current?.offsetHeight ?? 260;
      const next = placeCard(
        { top: rect.top, bottom: rect.bottom, left: rect.left, width: rect.width },
        { width: 340, height },
        { width: window.innerWidth, height: window.innerHeight },
      );
      setPlacement((current) =>
        current.sheet === next.sheet && current.top === next.top && current.left === next.left
          ? current
          : next,
      );
    };
    measure();
    window.addEventListener("scroll", measure, true);
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener("resize", measure);
    };
  }, [target, card]);

  function showSaved(note: SavedNote) {
    abortRef.current?.abort();
    const element = note.paraId ? document.querySelector(`[data-para="${CSS.escape(note.paraId)}"]`) : null;
    element?.scrollIntoView({ block: "center" });
    const rect = element?.getBoundingClientRect() ?? new DOMRect(80, 160, 40, 24);
    const next: Target = {
      text: note.quote,
      context: element?.textContent ?? note.quote,
      paraId: note.paraId,
      title: doc.title,
      url: window.location.href,
      range: null,
      rect,
    };
    lastTextRef.current = normalizeSelection(note.quote);
    targetRef.current = next;
    setTarget(next);
    markRange(null);
    setCard({
      quote: note.quote,
      body: note.note,
      full: note.note,
      status: "ready",
      source: note.source,
      shorterOn: false,
      prepared: pickNote(note.quote, note.paraId, notes[docId]),
    });
  }

  const example = notes.oxygen.terms.find((term) => term.keys.includes("powerhouse"));

  return (
    <div className="min-h-full">
      <header data-gloss-ui className="sticky top-0 z-30 border-b border-[#e0d3c2]/80 bg-[#e6dfd2]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 md:px-8">
          <div className="font-display text-xl tracking-tight text-[#241c16]">Gloss</div>
          <p className="text-sm text-[#6f5f52]">Select a sentence. A note appears beside it.</p>
          <div className="ml-auto flex items-center gap-2">
            <a href="#install" className="text-sm text-[#7c2d12] underline-offset-4 hover:underline">
              Any site
            </a>
            <Button type="button" size="sm" variant="outline" onClick={() => setSettingsOpen(true)}>
              {settings.apiKey ? "Grok on" : "Grok key"}
            </Button>
          </div>
        </div>
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 pb-3 md:px-8">
          <label className="md:hidden">
            <span className="sr-only">Piece</span>
            <select
              className="h-8 rounded-lg border border-[#e0d3c2] bg-[#fbf7f0] px-2 text-sm"
              value={docId}
              onChange={(event) => chooseDoc(event.target.value)}
            >
              {documents.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <div className="hidden gap-1 md:flex">
            {documents.map((item) => (
              <Button
                key={item.id}
                type="button"
                size="sm"
                variant={item.id === docId ? "secondary" : "ghost"}
                onClick={() => chooseDoc(item.id)}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 py-10 md:grid-cols-[minmax(0,42rem)_18rem] md:px-8">
        <article data-article className="rounded-2xl bg-[#fbf7f0] px-6 py-10 shadow-[0_24px_70px_rgba(70,48,20,0.08)] md:px-14 md:py-14">
          <p className="font-display text-xs tracking-[0.16em] text-[#9a3412] uppercase">{doc.kicker}</p>
          <h1 className="font-display mt-3 text-4xl leading-tight tracking-tight text-[#241c16] md:text-5xl">
            {doc.title}
          </h1>
          <p className="font-reading mt-4 text-xl leading-snug text-[#5c5148] italic">{doc.dek}</p>
          <div className="font-reading mt-8 space-y-6 text-[1.2rem] leading-[1.65] text-[#241c16]">
            {doc.paragraphs.map((paragraph) => (
              <p key={paragraph.id} data-para={paragraph.id}>
                {paragraph.text}
              </p>
            ))}
          </div>
        </article>

        <aside data-gloss-ui className="grid gap-4">
          <h2 className="font-display text-lg text-[#241c16]">In the margin</h2>
          {margin.length === 0 ? (
            <div className="grid gap-3">
              <p className="text-sm leading-6 text-[#6f5f52]">
                Nothing of yours yet. Select a phrase in the piece. An example of the note sits below.
              </p>
              {example ? (
                <div className="gloss-card">
                  <p className="gloss-kicker">Example</p>
                  <p className="gloss-quote">“the powerhouse of the cell”</p>
                  <p className="gloss-source">Prepared note</p>
                  <div className="gloss-body">
                    <p>{example.note}</p>
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <ol className="grid gap-3">
              {margin.map((note) => (
                <li key={note.id}>
                  <button
                    type="button"
                    onClick={() => showSaved(note)}
                    className="w-full rounded-xl border border-[#e0d3c2] bg-[#fbf7f0] px-3 py-3 text-left"
                  >
                    <span className="font-display block text-sm text-[#3f342b] italic">“{note.quote}”</span>
                    <span className="mt-1 block text-sm leading-5 text-[#4a4038]">
                      {note.note.slice(0, 140)}
                      {note.note.length > 140 ? "…" : ""}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </aside>
      </div>

      <section id="install" data-gloss-ui className="mx-auto max-w-6xl px-4 pb-20 md:px-8">
        <div className="rounded-2xl bg-[#fbf7f0] px-6 py-8 md:px-10">
          <h2 className="font-display text-3xl tracking-tight text-[#241c16]">Use this on any site</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#5c5148]">
            The page you are on explains these three pieces immediately. The Chrome extension does the same thing
            wherever you already read. It sends the highlight to Grok only after you save an xAI key in the toolbar
            popup.
          </p>
          <ol className="mt-6 grid max-w-2xl list-decimal gap-3 pl-5 text-sm leading-6 text-[#241c16]">
            <li>
              Clone{" "}
              <a className="text-[#7c2d12] underline underline-offset-4" href="https://github.com/claireknorth/gloss">
                https://github.com/claireknorth/gloss
              </a>
              , run npm install, and run npm run build:ext.
            </li>
            <li>
              Open the extensions page in Chrome, Edge, Brave, or Arc. Turn on Developer mode, choose Load unpacked,
              and select the unpacked folder extension/dist.
              <CopyExtensions />
            </li>
            <li>Pin Gloss, open it from the toolbar, and paste an xAI API key.</li>
            <li>
              Highlight a sentence on an ordinary web page. The note appears beside it. Esc dismisses it. If you
              highlight in order to copy, turn off “Explain as soon as I highlight” and click Explain when you want a
              note. Alt+G explains the current selection.
            </li>
          </ol>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-[#6f5f52]">
            Google Docs and Chrome’s built-in PDF viewer don’t expose a normal text selection, so Gloss can’t see a
            highlight there. A page of HTML, which is most of what you read in a browser, works.
          </p>
        </div>
      </section>

      <SettingsDialog
        key={settingsOpen ? "open" : "closed"}
        open={settingsOpen}
        settings={settings}
        onOpenChange={setSettingsOpen}
        onSave={(next) => {
          saveSettings(next);
        }}
      />

      {mounted && card && target
        ? createPortal(
            <div
              data-gloss-ui
              ref={cardRef}
              className="gloss-overlay"
              data-sheet={placement.sheet ? "true" : "false"}
              style={
                placement.sheet
                  ? undefined
                  : { top: placement.top, left: placement.left, width: 340 }
              }
            >
              <GlossCard
                quote={card.quote}
                body={card.shorterOn ? card.body : card.body}
                status={card.status}
                source={card.source}
                error={card.error}
                shorterOn={card.shorterOn}
                canAsk={Boolean(settings.apiKey.trim())}
                showPrepared={card.status === "error" && Boolean(card.prepared)}
                onClose={dismiss}
                onStop={() => {
                  abortRef.current?.abort();
                  setCard((current) => {
                    if (!current) return current;
                    if (!current.body) return null;
                    return { ...current, status: "ready" };
                  });
                }}
                onRetry={() => void run("explain", undefined, true)}
                onShorter={() => {
                  if (card.source === "prepared" && card.prepared) {
                    setCard({
                      ...card,
                      shorterOn: !card.shorterOn,
                      body: card.shorterOn ? card.full : card.prepared.shorter,
                    });
                    return;
                  }
                  void run("simpler", undefined, true);
                }}
                onDeeper={() => void run("deeper", undefined, true)}
                onAsk={(question) => void run("ask", question, true)}
                onShowPrepared={() => {
                  if (!card.prepared) return;
                  setCard({
                    ...card,
                    status: "ready",
                    source: "prepared",
                    body: card.prepared.note,
                    full: card.prepared.note,
                    error: undefined,
                  });
                }}
                onUseGrok={() => {
                  if (!settings.apiKey.trim()) {
                    setSettingsOpen(true);
                    return;
                  }
                  void run("explain", undefined, true);
                }}
              />
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

function CopyExtensions() {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      className="mt-2"
      onClick={() => {
        void navigator.clipboard.writeText("chrome://extensions").then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1200);
        });
      }}
    >
      {copied ? "Copied" : "Copy chrome://extensions"}
    </Button>
  );
}
