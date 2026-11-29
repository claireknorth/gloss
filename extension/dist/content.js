"use strict";
(() => {
  // src/styles/gloss.css
  var gloss_default = '.gloss-overlay {\n  position: fixed;\n  z-index: 40;\n  pointer-events: none;\n}\n\n.gloss-overlay[data-sheet="true"] {\n  left: 0;\n  right: 0;\n  bottom: 0;\n  width: auto;\n  top: auto;\n}\n\n.gloss-card,\n.gloss-pill {\n  pointer-events: auto;\n  box-sizing: border-box;\n}\n\n.gloss-card {\n  position: relative;\n  width: 100%;\n  max-height: min(70vh, 520px);\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  padding: 14px 16px 12px 18px;\n  border-radius: 16px;\n  background: #fffdf8;\n  color: #241c16;\n  border: 1px solid #e6d9c8;\n  box-shadow:\n    0 1px 0 rgba(255, 255, 255, 0.7) inset,\n    0 18px 50px rgba(60, 40, 20, 0.16);\n  font-family: var(--gloss-ui, ui-sans-serif, "Segoe UI", sans-serif);\n  font-size: 14.5px;\n  line-height: 1.5;\n  color-scheme: light;\n  animation: gloss-in 160ms ease-out;\n}\n\n.gloss-overlay[data-sheet="true"] .gloss-card,\n.gloss-card[data-sheet="true"] {\n  border-radius: 18px 18px 0 0;\n  max-height: min(62vh, 480px);\n  box-shadow: 0 -12px 40px rgba(60, 40, 20, 0.16);\n}\n\n.gloss-card::before {\n  content: "";\n  position: absolute;\n  left: 8px;\n  top: 14px;\n  bottom: 14px;\n  width: 3px;\n  border-radius: 99px;\n  background: #9a3412;\n}\n\n.gloss-top {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n}\n\n.gloss-kicker,\n.gloss-source {\n  margin: 0;\n  font-size: 11px;\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  color: #8a5a32;\n}\n\n.gloss-quote {\n  margin: 0;\n  font-family: var(--gloss-font, "Iowan Old Style", Palatino, Georgia, serif);\n  font-style: italic;\n  font-size: 16px;\n  line-height: 1.35;\n  color: #3f342b;\n  display: -webkit-box;\n  -webkit-line-clamp: 3;\n  -webkit-box-orient: vertical;\n  overflow: hidden;\n}\n\n.gloss-body {\n  overflow: auto;\n  min-height: 0;\n  color: #241c16;\n}\n\n.gloss-body p {\n  margin: 0 0 0.7em;\n}\n\n.gloss-body p:last-child {\n  margin-bottom: 0;\n}\n\n.gloss-body.is-streaming::after {\n  content: "";\n  display: inline-block;\n  width: 7px;\n  height: 0.95em;\n  margin-left: 3px;\n  vertical-align: text-bottom;\n  background: #9a3412;\n  animation: gloss-caret 1s steps(1) infinite;\n}\n\n.gloss-skel {\n  display: grid;\n  gap: 8px;\n  padding: 4px 0 2px;\n}\n\n.gloss-skel span {\n  display: block;\n  height: 9px;\n  border-radius: 99px;\n  background: linear-gradient(90deg, #f0e4d4, #f8f3ea, #f0e4d4);\n  background-size: 200% 100%;\n  animation: gloss-shimmer 1.1s ease-in-out infinite;\n}\n\n.gloss-skel span:nth-child(1) { width: 96%; }\n.gloss-skel span:nth-child(2) { width: 88%; }\n.gloss-skel span:nth-child(3) { width: 64%; }\n\n.gloss-error {\n  margin: 0;\n  color: #9f1239;\n}\n\n.gloss-actions {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 4px 12px;\n  align-items: center;\n}\n\n.gloss-card button,\n.gloss-pill {\n  font: inherit;\n  color: #7c2d12;\n  background: transparent;\n  border: 0;\n  padding: 0;\n  cursor: pointer;\n}\n\n.gloss-card button:disabled {\n  opacity: 0.4;\n  cursor: default;\n}\n\n.gloss-icon {\n  width: 28px;\n  height: 28px;\n  border-radius: 999px;\n  color: #6f5f52 !important;\n  font-size: 18px;\n  line-height: 1;\n}\n\n.gloss-icon:hover,\n.gloss-actions button:hover,\n.gloss-ask button:hover {\n  color: #431407;\n}\n\n.gloss-ask {\n  display: flex;\n  gap: 8px;\n  align-items: center;\n}\n\n.gloss-ask input {\n  flex: 1;\n  min-width: 0;\n  border: 1px solid #e0d3c2;\n  background: #fff;\n  color: #241c16;\n  border-radius: 999px;\n  padding: 7px 12px;\n  font: inherit;\n  font-size: 13.5px;\n  outline: none;\n}\n\n.gloss-ask input:focus {\n  border-color: #9a3412;\n}\n\n.gloss-ask button {\n  font-size: 13.5px;\n  font-weight: 600;\n}\n\n.gloss-pill {\n  border-radius: 999px;\n  background: #241c16;\n  color: #fbf7f0 !important;\n  padding: 7px 12px;\n  font-family: ui-sans-serif, "Segoe UI", sans-serif;\n  font-size: 13px;\n  line-height: 1;\n  box-shadow: 0 8px 24px rgba(40, 24, 10, 0.22);\n}\n\n.gloss-sr {\n  position: absolute;\n  width: 1px;\n  height: 1px;\n  padding: 0;\n  margin: -1px;\n  overflow: hidden;\n  clip: rect(0, 0, 0, 0);\n  white-space: nowrap;\n  border: 0;\n}\n\n@keyframes gloss-in {\n  from { opacity: 0; transform: translateY(6px); }\n  to { opacity: 1; transform: none; }\n}\n\n@keyframes gloss-caret {\n  50% { opacity: 0; }\n}\n\n@keyframes gloss-shimmer {\n  0% { background-position: 100% 0; }\n  100% { background-position: -100% 0; }\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .gloss-card,\n  .gloss-skel span,\n  .gloss-body.is-streaming::after {\n    animation: none;\n  }\n}\n';

  // shared/place.ts
  function placeCard(rect, card2, viewport) {
    const margin = 12;
    if (viewport.width < 720) {
      return { sheet: true, top: 0, left: 0 };
    }
    const width = Math.min(card2.width, viewport.width - margin * 2);
    const rawLeft = rect.left + rect.width / 2 - width / 2;
    const left = Math.max(margin, Math.min(rawLeft, viewport.width - width - margin));
    const gap = 10;
    const below = rect.bottom + gap;
    const above = rect.top - gap - card2.height;
    const limit = viewport.height - margin;
    let top = below;
    if (below + card2.height > limit && above >= margin) {
      top = above;
    } else if (below + card2.height > limit) {
      top = Math.max(margin, viewport.height - card2.height - margin);
    }
    return { sheet: false, top, left };
  }

  // shared/trigger.ts
  var SELECTION_SETTLE_MS = 120;
  function normalizeSelection(text) {
    return text.replace(/\s+/g, " ").trim();
  }
  function shouldExplain(text) {
    const normalized = normalizeSelection(text);
    if (normalized.length < 3 || normalized.length > 8e3) return false;
    return /[\p{L}\p{N}]/u.test(normalized);
  }
  function clip(text, max) {
    const normalized = text.replace(/\s+/g, " ").trim();
    if (normalized.length <= max) return normalized;
    return `${normalized.slice(0, Math.max(0, max - 1)).trimEnd()}\u2026`;
  }
  function windowAround(haystack, needle, radius = 450) {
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
  function buildContext(parts, highlight) {
    const before = clip(parts.before, 500);
    const after = clip(parts.after, 500);
    const current = parts.current.replace(/\s+/g, " ").trim().length > 1100 ? windowAround(parts.current, highlight, 450) : clip(parts.current, 1100);
    return clip([before, current, after].filter(Boolean).join("\n"), 1800);
  }

  // extension/src/browser.ts
  function browser() {
    return globalThis.chrome;
  }

  // extension/src/content.ts
  if (document.documentElement.dataset.glossApp !== "1") {
    void boot();
  }
  var host = null;
  var port = null;
  var card = null;
  var range = null;
  var requestId = 0;
  var auto = true;
  var depth = "standard";
  var hasKey = false;
  var timer = 0;
  var lastText = "";
  var ui = {
    root: null,
    quote: null,
    source: null,
    body: null,
    skel: null,
    error: null,
    actions: null,
    ask: null,
    input: null,
    pill: null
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
      const response = await browser().runtime.sendMessage({ type: "gloss-status" });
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
    style.textContent = gloss_default;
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
  function buildCard() {
    const root = document.createElement("article");
    root.className = "gloss-card";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", "Margin note");
    root.hidden = true;
    root.innerHTML = `
    <div class="gloss-top">
      <p class="gloss-kicker">Gloss</p>
      <button type="button" class="gloss-icon" data-act="close" aria-label="Dismiss note">\xD7</button>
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
      const target = event.target;
      if (target.closest("input, textarea")) return;
      event.preventDefault();
    });
    root.addEventListener("click", (event) => {
      const button = event.target.closest("button");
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
  function onMouseDown(event) {
    window.clearTimeout(timer);
    if (pathHasHost(event)) return;
  }
  function pathHasHost(event) {
    return event.composedPath().some((node) => node === host);
  }
  function schedule(event) {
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
  function onKeyUp(event) {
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
  function currentSelection() {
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
  function contextFrom(next, highlight) {
    const node = next.startContainer;
    const element = node instanceof Element ? node : node.parentElement;
    const block = element?.closest("p, li, blockquote, h1, h2, h3, h4, td, pre, dd, figcaption");
    return buildContext(
      {
        before: block?.previousElementSibling?.textContent ?? "",
        current: block?.textContent ?? highlight,
        after: block?.nextElementSibling?.textContent ?? ""
      },
      highlight
    );
  }
  function showPill() {
    if (!ui.pill || !ui.root || !range) return;
    ui.root.hidden = true;
    ui.pill.hidden = false;
    reposition();
  }
  function explain(mode, followup) {
    const found = currentSelection();
    const text = found?.text ?? card?.text;
    if (!text || !shouldExplain(text)) return;
    if (mode === "explain" && text === lastText && card && card.status !== "error") return;
    if (mode === "explain") lastText = text;
    if (found) range = found.range;
    const id = ++requestId;
    const quote = text.length > 220 ? `${text.slice(0, 219).trimEnd()}\u2026` : text;
    card = {
      id,
      text,
      context: range ? contextFrom(range, text) : card?.context ?? "",
      quote,
      body: mode === "explain" ? "" : card?.body ?? "",
      status: "loading",
      error: "",
      mode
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
        prior: mode === "explain" ? void 0 : card.body
      }
    });
  }
  function ensurePort() {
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
  function onPort(message) {
    const payload = message;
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
    ui.quote.textContent = `\u201C${card.quote}\u201D`;
    ui.source.textContent = card.status === "loading" ? "Asking Grok" : card.status === "ready" ? "Grok" : "Gloss";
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
  function toggle(act, show) {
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
    let rect;
    try {
      if (range.getClientRects().length === 0) return;
      rect = range.getBoundingClientRect();
    } catch {
      return;
    }
    const showingPill = Boolean(ui.pill && !ui.pill.hidden);
    const height = showingPill ? 36 : ui.root?.offsetHeight ?? 260;
    const width = showingPill ? 92 : 340;
    const placed = placeCard(
      { top: rect.top, bottom: rect.bottom, left: rect.left, width: rect.width },
      { width, height },
      { width: window.innerWidth, height: window.innerHeight }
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
  function mark(next) {
    const highlights = CSS.highlights;
    if (!highlights) return;
    if (!next) {
      highlights.delete("gloss-mark");
      return;
    }
    const Ctor = window.Highlight;
    if (!Ctor) return;
    highlights.set("gloss-mark", new Ctor(next));
  }
})();
