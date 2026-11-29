import cardCss from "../../src/styles/gloss.css";
import { placeCard } from "../../shared/place";
import type { Depth, ExplainMode } from "../../shared/types";
import { SELECTION_SETTLE_MS, buildContext, normalizeSelection, shouldExplain } from "../../shared/trigger";
import { browser, type Port } from "./browser";

if (document.documentElement.dataset.glossApp !== "1") {
  void boot();
}

type Card = {
  id: number;
  text: string;
  context: string;
  quote: string;
  body: string;
  status: "loading" | "ready" | "error";
  error: string;
  mode: ExplainMode;
};

let host: HTMLElement | null = null;
let port: Port | null = null;
let card: Card | null = null;
let range: Range | null = null;
let requestId = 0;
let auto = true;
let depth: Depth = "standard";
let hasKey = false;
let timer = 0;
let lastText = "";

const ui = {
  root: null as HTMLElement | null,
  quote: null as HTMLElement | null,
  source: null as HTMLElement | null,
  body: null as HTMLElement | null,
  skel: null as HTMLElement | null,
  error: null as HTMLElement | null,
  actions: null as HTMLElement | null,
  ask: null as HTMLFormElement | null,
  input: null as HTMLInputElement | null,
  pill: null as HTMLButtonElement | null,
};

async function boot() {
  ensureHost();
  await refreshStatus();
  browser().storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    if ("auto" in changes || "depth" in changes || "apiKey" in changes) void refreshStatus();
  });
  document.addEventListener("mousedown", onMouseDown, true);
  document.addEventListener("mouseup", schedule, true);
  document.addEventListener("keyup", onKeyUp, true);
  window.addEventListener("scroll", () => reposition(), true);
  window.addEventListener("resize", () => reposition());
}

async function refreshStatus() {
  try {
    const response = (await browser().runtime.sendMessage({ type: "gloss-status" })) as {
      hasKey?: boolean;
      auto?: boolean;
      depth?: Depth;
    };
    hasKey = Boolean(response?.hasKey);
    auto = response?.auto !== false;
    depth = response?.depth === "brief" ? "brief" : "standard";
  } catch {
    hasKey = false;
  }
}

function ensureHost() {
  if (host) return;
  host = document.createElement("div");
  host.id = "gloss-root";
  const shadow = host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = cardCss;
  shadow.appendChild(style);
  shadow.appendChild(buildCard());
  ui.pill = document.createElement("button");
  ui.pill.className = "gloss-pill";
  ui.pill.type = "button";
  ui.pill.textContent = "Explain";
  ui.pill.hidden = true;
  ui.pill.addEventListener("mousedown", (event) => {
    event.preventDefault();
    event.stopPropagation();
  });
  ui.pill.addEventListener("click", () => {
    if (range) explain("explain");
  });
  shadow.appendChild(ui.pill);
  document.documentElement.appendChild(host);
}

function buildCard(): HTMLElement {
  const root = document.createElement("article");
  root.className = "gloss-card";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-label", "Margin note");
  root.hidden = true;
  root.innerHTML = `
    <div class="gloss-top">
      <p class="gloss-kicker">Gloss</p>
      <button type="button" class="gloss-icon" data-act="close" aria-label="Dismiss note">×</button>
    </div>
    <p class="gloss-quote"></p>
    <p class="gloss-source"></p>
    <div class="gloss-skel" hidden><span></span><span></span><span></span></div>
    <div class="gloss-body" aria-live="polite"></div>
    <p class="gloss-error" hidden></p>
    <div class="gloss-actions">
      <button type="button" data-act="stop" hidden>Stop</button>
      <button type="button" data-act="retry" hidden>Try again</button>
      <button type="button" data-act="shorter" hidden>Shorter</button>
      <button type="button" data-act="deeper" hidden>Deeper</button>
      <button type="button" data-act="copy" hidden>Copy</button>
    </div>
    <form class="gloss-ask">
      <input maxlength="400" placeholder="Ask about this highlight" aria-label="Ask about this highlight" />
      <button type="submit">Ask</button>
    </form>
  `;
  ui.root = root;
  ui.quote = root.querySelector(".gloss-quote");
  ui.source = root.querySelector(".gloss-source");
  ui.body = root.querySelector(".gloss-body");
  ui.skel = root.querySelector(".gloss-skel");
  ui.error = root.querySelector(".gloss-error");
  ui.actions = root.querySelector(".gloss-actions");
  ui.ask = root.querySelector(".gloss-ask");
  ui.input = root.querySelector("input");
  root.addEventListener("mousedown", (event) => {
    const target = event.target as HTMLElement;
    if (target.closest("input, textarea")) return;
    event.preventDefault();
  });
  root.addEventListener("click", (event) => {
    const button = (event.target as HTMLElement).closest("button");
    const act = button?.getAttribute("data-act");
    if (act === "close") dismiss();
    if (act === "stop") cancel();
    if (act === "retry") explain("explain");
    if (act === "shorter") explain("simpler");
    if (act === "deeper") explain("deeper");
    if (act === "copy") void copyNote();
  });
  ui.ask?.addEventListener("submit", (event) => {
    event.preventDefault();
    const question = ui.input?.value.trim() ?? "";
    if (!question) return;
    if (ui.input) ui.input.value = "";
    explain("ask", question);
  });
  return root;
}

function onMouseDown(event: MouseEvent) {
  window.clearTimeout(timer);
  if (pathHasHost(event)) return;
}

function pathHasHost(event: Event): boolean {
  return event.composedPath().some((node) => node === host);
}

function schedule(event?: Event) {
  if (event && pathHasHost(event)) return;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    const found = currentSelection();
    if (!found) {
      if (!event || event.type === "mouseup") {
        if (card && event?.type === "mouseup") dismiss();
      }
      if (ui.pill) ui.pill.hidden = true;
      return;
    }
    range = found.range;
    if (auto) explain("explain");
    else showPill();
  }, SELECTION_SETTLE_MS);
}

function onKeyUp(event: KeyboardEvent) {
  if (event.altKey && event.key.toLowerCase() === "g") {
    const found = currentSelection();
    if (!found) return;
    range = found.range;
    explain("explain");
    return;
  }
  if (event.key === "Escape") {
    dismiss();
    return;
  }
  if (event.key === "Shift" || event.key.startsWith("Arrow")) schedule();
}

function currentSelection(): { text: string; range: Range } | null {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) return null;
  const text = normalizeSelection(selection.toString());
  if (!shouldExplain(text)) return null;
  const next = selection.getRangeAt(0);
  const node = next.startContainer;
  const root = node.getRootNode();
  if (root instanceof ShadowRoot && root.host === host) return null;
  const element = node instanceof Element ? node : node.parentElement;
  if (!element || element.closest("input, textarea, select")) return null;
  return { text, range: next };
}

function contextFrom(next: Range, highlight: string): string {
  const node = next.startContainer;
  const element = node instanceof Element ? node : node.parentElement;
  const block = element?.closest("p, li, blockquote, h1, h2, h3, h4, td, pre, dd, figcaption");
  return buildContext(
    {
      before: block?.previousElementSibling?.textContent ?? "",
      current: block?.textContent ?? highlight,
      after: block?.nextElementSibling?.textContent ?? "",
    },
    highlight,
  );
}

function showPill() {
  if (!ui.pill || !ui.root || !range) return;
  ui.root.hidden = true;
  ui.pill.hidden = false;
  reposition();
}

function explain(mode: ExplainMode, followup?: string) {
  const found = currentSelection();
  const text = found?.text ?? card?.text;
  if (!text || !shouldExplain(text)) return;
  if (mode === "explain" && text === lastText && card && card.status !== "error") return;
  if (mode === "explain") lastText = text;
  if (found) range = found.range;
  const id = ++requestId;
  const quote = text.length > 220 ? `${text.slice(0, 219).trimEnd()}…` : text;
  card = {
    id,
    text,
    context: range ? contextFrom(range, text) : (card?.context ?? ""),
    quote,
    body: mode === "explain" ? "" : (card?.body ?? ""),
    status: "loading",
    error: "",
    mode,
  };
  if (ui.pill) ui.pill.hidden = true;
  if (ui.root) ui.root.hidden = false;
  paint();
  mark(range);
  reposition();
  if (!hasKey) {
    card.status = "error";
    card.error = "Add your xAI API key from the Gloss toolbar button.";
    paint();
    return;
  }
  const connection = ensurePort();
  connection.postMessage({
    type: "explain",
    id,
    request: {
      text,
      context: card.context,
      title: document.title,
      url: location.href,
      depth,
      mode,
      followup,
      prior: mode === "explain" ? undefined : card.body,
    },
  });
}

function ensurePort(): Port {
  if (port) return port;
  const next = browser().runtime.connect({ name: "gloss" });
  next.onMessage.addListener((message) => onPort(message));
  next.onDisconnect.addListener(() => {
    port = null;
    if (card?.status === "loading") {
      card.status = "error";
      card.error = "Gloss was interrupted. Highlight the passage again.";
      paint();
    }
  });
  port = next;
  return next;
}

function onPort(message: unknown) {
  const payload = message as { type?: string; id?: number; text?: string; message?: string };
  if (!card || payload.id !== card.id) return;
  if (payload.type === "chunk" && typeof payload.text === "string") {
    card.body = payload.text;
    card.status = "loading";
    paint();
    reposition();
  } else if (payload.type === "done" && typeof payload.text === "string") {
    card.body = payload.text;
    card.status = "ready";
    paint();
    reposition();
  } else if (payload.type === "error") {
    card.status = "error";
    card.error = payload.message || "Couldn't reach Grok.";
    paint();
  }
}

function paint() {
  if (!card || !ui.root || !ui.quote || !ui.source || !ui.body || !ui.skel || !ui.error || !ui.ask) return;
  ui.quote.textContent = `“${card.quote}”`;
  ui.source.textContent =
    card.status === "loading" ? "Asking Grok" : card.status === "ready" ? "Grok" : "Gloss";
  ui.body.replaceChildren();
  ui.body.classList.toggle("is-streaming", card.status === "loading" && card.body.length > 0);
  if (card.status === "loading" && !card.body) {
    ui.skel.hidden = false;
  } else {
    ui.skel.hidden = true;
    for (const part of card.body.split(/\n{2,}/).map((item) => item.trim()).filter(Boolean)) {
      const paragraph = document.createElement("p");
      paragraph.textContent = part;
      ui.body.appendChild(paragraph);
    }
  }
  ui.error.hidden = !card.error;
  ui.error.textContent = card.error;
  const showNote = card.status !== "loading" && card.body.length > 0;
  toggle("stop", card.status === "loading");
  toggle("retry", card.status === "error");
  toggle("shorter", showNote);
  toggle("deeper", showNote);
  toggle("copy", showNote);
  ui.ask.hidden = !(hasKey && card.status === "ready");
}

function toggle(act: string, show: boolean) {
  const button = ui.actions?.querySelector(`[data-act="${act}"]`);
  if (button instanceof HTMLElement) button.hidden = !show;
}

async function copyNote() {
  if (!card?.body) return;
  const button = ui.actions?.querySelector('[data-act="copy"]');
  try {
    await navigator.clipboard.writeText(card.body);
    if (button) button.textContent = "Copied";
    window.setTimeout(() => {
      if (button) button.textContent = "Copy";
    }, 1200);
  } catch {
    if (button) button.textContent = "Copy failed";
  }
}

function cancel() {
  port?.postMessage({ type: "cancel", id: card?.id });
  if (!card) return;
  if (!card.body) dismiss();
  else {
    card.status = "ready";
    paint();
  }
}

function dismiss() {
  lastText = "";
  requestId += 1;
  port?.postMessage({ type: "cancel", id: card?.id });
  card = null;
  range = null;
  if (ui.root) ui.root.hidden = true;
  if (ui.pill) ui.pill.hidden = true;
  mark(null);
}

function reposition() {
  if (!host || !range) return;
  let rect: DOMRect;
  try {
    if (range.getClientRects().length === 0) return;
    rect = range.getBoundingClientRect();
  } catch {
    return;
  }
  const showingPill = Boolean(ui.pill && !ui.pill.hidden);
  const height = showingPill ? 36 : (ui.root?.offsetHeight ?? 260);
  const width = showingPill ? 92 : 340;
  const placed = placeCard(
    { top: rect.top, bottom: rect.bottom, left: rect.left, width: rect.width },
    { width, height },
    { width: window.innerWidth, height: window.innerHeight },
  );
  if (ui.root) ui.root.dataset.sheet = !showingPill && placed.sheet ? "true" : "false";
  if (!showingPill && placed.sheet) {
    host.style.top = "auto";
    host.style.bottom = "0px";
    host.style.left = "0px";
    host.style.width = "100%";
  } else {
    const left = showingPill ? Math.min(rect.right + 8, window.innerWidth - width - 12) : placed.left;
    const top = showingPill ? Math.max(12, rect.top - 8) : placed.top;
    host.style.bottom = "auto";
    host.style.top = `${top}px`;
    host.style.left = `${left}px`;
    host.style.width = `${width}px`;
  }
}

function mark(next: Range | null) {
  const highlights = (CSS as unknown as { highlights?: { set: (name: string, value: unknown) => void; delete: (name: string) => void } }).highlights;
  if (!highlights) return;
  if (!next) {
    highlights.delete("gloss-mark");
    return;
  }
  const Ctor = (window as unknown as { Highlight?: new (...ranges: Range[]) => unknown }).Highlight;
  if (!Ctor) return;
  highlights.set("gloss-mark", new Ctor(next));
}
