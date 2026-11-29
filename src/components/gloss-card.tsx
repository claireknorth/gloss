"use client";

import { useState } from "react";

export type GlossCardProps = {
  quote: string;
  body: string;
  status: "loading" | "ready" | "error";
  source: "prepared" | "grok" | null;
  error?: string;
  shorterOn: boolean;
  canAsk: boolean;
  showPrepared: boolean;
  onClose: () => void;
  onShorter: () => void;
  onDeeper: () => void;
  onAsk: (question: string) => void;
  onRetry: () => void;
  onStop: () => void;
  onShowPrepared: () => void;
  onUseGrok: () => void;
};

function paragraphs(body: string): string[] {
  return body
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function GlossCard({
  quote,
  body,
  status,
  source,
  error,
  shorterOn,
  canAsk,
  showPrepared,
  onClose,
  onShorter,
  onDeeper,
  onAsk,
  onRetry,
  onStop,
  onShowPrepared,
  onUseGrok,
}: GlossCardProps) {
  const [question, setQuestion] = useState("");
  const [copied, setCopied] = useState(false);
  const streaming = status === "loading" && body.length > 0;
  const sourceLabel =
    status === "loading" && source !== "prepared"
      ? "Asking Grok"
      : source === "grok"
        ? "Grok"
        : source === "prepared"
          ? "Prepared note"
          : "Gloss";

  async function copy() {
    try {
      await navigator.clipboard.writeText(body);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <article
      className="gloss-card"
      role="dialog"
      aria-label="Margin note"
      onMouseDown={(event) => {
        const target = event.target as HTMLElement;
        if (target.closest("input, textarea")) return;
        event.preventDefault();
      }}
    >
      <div className="gloss-top">
        <p className="gloss-kicker">Gloss</p>
        <button type="button" className="gloss-icon" aria-label="Dismiss note" onClick={onClose}>
          ×
        </button>
      </div>
      <p className="gloss-quote">“{quote}”</p>
      <p className="gloss-source">{sourceLabel}</p>
      {status === "loading" && !body ? (
        <div className="gloss-skel" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      ) : null}
      <div className={streaming ? "gloss-body is-streaming" : "gloss-body"} aria-live="polite">
        {status === "loading" && !body ? (
          <span className="gloss-sr">Reading the highlight.</span>
        ) : (
          paragraphs(body).map((part) => <p key={part.slice(0, 24)}>{part}</p>)
        )}
      </div>
      {error ? <p className="gloss-error">{error}</p> : null}
      <div className="gloss-actions">
        {status === "loading" ? (
          <button type="button" onClick={onStop}>
            Stop
          </button>
        ) : null}
        {status === "error" ? (
          <button type="button" onClick={onRetry}>
            Try again
          </button>
        ) : null}
        {showPrepared ? (
          <button type="button" onClick={onShowPrepared}>
            Prepared note
          </button>
        ) : null}
        {body && status !== "loading" ? (
          <>
            <button type="button" onClick={onShorter}>
              {shorterOn ? "Full note" : "Shorter"}
            </button>
            <button type="button" onClick={onDeeper}>
              Deeper
            </button>
            <button type="button" onClick={() => void copy()}>
              {copied ? "Copied" : "Copy"}
            </button>
          </>
        ) : null}
        {source === "prepared" ? (
          <button type="button" onClick={onUseGrok}>
            Explain with Grok
          </button>
        ) : null}
      </div>
      {canAsk && status === "ready" ? (
        <form
          className="gloss-ask"
          onSubmit={(event) => {
            event.preventDefault();
            const next = question.trim();
            if (!next) return;
            onAsk(next);
            setQuestion("");
          }}
        >
          <input
            value={question}
            maxLength={400}
            placeholder="Ask about this highlight"
            aria-label="Ask about this highlight"
            onChange={(event) => setQuestion(event.target.value)}
          />
          <button type="submit">Ask</button>
        </form>
      ) : null}
    </article>
  );
}
