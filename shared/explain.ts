import { buildMessages } from "./prompt";
import type { ExplainRequest } from "./types";
import { clip, pageLabel, shouldExplain } from "./trigger";

export const GLOSS_MODEL = "grok-4.7";

export class ExplainError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ExplainError";
    this.status = status;
  }
}

export function messageForStatus(status: number, detail?: string): string {
  if (status === 401 || status === 403) {
    return "That key was refused. Check it on the xAI console.";
  }
  if (status === 429) return "Grok is rate-limiting this key. Wait a moment and try the highlight again.";
  if (status >= 500) return "Grok is unavailable right now.";
  if (detail && detail.length < 180 && !/xai-|sk-|bearer|api[_ ]?key/i.test(detail)) {
    return detail;
  }
  return `Grok refused the request (${status}).`;
}

export function prepareRequest(request: ExplainRequest): ExplainRequest {
  const text = clip(request.text, 4000);
  if (!shouldExplain(text)) {
    throw new ExplainError("Select a little more text.");
  }
  if (request.mode === "ask" && !request.followup?.trim()) {
    throw new ExplainError("Ask something about the highlight.");
  }
  const followup = request.followup ? clip(request.followup, 400) : undefined;
  return {
    ...request,
    text,
    context: clip(request.context, 1800),
    title: clip(request.title, 200),
    url: pageLabel(request.url),
    depth: request.depth === "brief" ? "brief" : "standard",
    followup,
    prior: request.prior ? clip(request.prior, 2500) : undefined,
  };
}

export function deltaFromSseLine(line: string): string {
  const trimmed = line.trim();
  if (!trimmed.startsWith("data:")) return "";
  const data = trimmed.slice(5).trim();
  if (!data || data === "[DONE]") return "";
  try {
    const json = JSON.parse(data) as {
      choices?: Array<{ delta?: { content?: unknown } }>;
    };
    const content = json.choices?.[0]?.delta?.content;
    return typeof content === "string" ? content : "";
  } catch {
    return "";
  }
}

function combineSignals(signal: AbortSignal | undefined, ms: number): AbortSignal {
  const timeout = AbortSignal.timeout(ms);
  if (!signal) return timeout;
  if (typeof AbortSignal.any === "function") return AbortSignal.any([signal, timeout]);
  return signal;
}

async function readErrorDetail(response: Response): Promise<string | undefined> {
  try {
    const raw = await response.text();
    const parsed = JSON.parse(raw) as { error?: { message?: unknown } };
    return typeof parsed.error?.message === "string" ? parsed.error.message : undefined;
  } catch {
    return undefined;
  }
}

export async function streamExplain(options: {
  apiKey: string;
  request: ExplainRequest;
  signal?: AbortSignal;
  onText: (full: string) => void;
}): Promise<string> {
  const apiKey = options.apiKey.trim();
  if (!apiKey) throw new ExplainError("Add an xAI API key to explain with Grok.");

  const request = prepareRequest(options.request);
  const signal = combineSignals(options.signal, 45000);
  let response: Response;
  try {
    response = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: GLOSS_MODEL,
        reasoning_effort: "low",
        stream: true,
        max_completion_tokens: 1000,
        messages: buildMessages(request),
      }),
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw error;
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new ExplainError("Grok took too long. Try the highlight again.");
    }
    throw new ExplainError("Couldn't reach Grok.");
  }

  if (!response.ok) {
    const detail = await readErrorDetail(response);
    throw new ExplainError(messageForStatus(response.status, detail), response.status);
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("text/event-stream")) {
    const json = (await response.json()) as {
      choices?: Array<{ message?: { content?: unknown } }>;
    };
    const text = json.choices?.[0]?.message?.content;
    if (typeof text !== "string" || !text.trim()) {
      throw new ExplainError("Grok returned an empty note.");
    }
    options.onText(text);
    return text.trim();
  }

  if (!response.body) throw new ExplainError("Grok returned an empty note.");

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let full = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      const delta = deltaFromSseLine(line);
      if (!delta) continue;
      full += delta;
      options.onText(full);
    }
  }

  const text = full.trim();
  if (!text) throw new ExplainError("Grok returned an empty note.");
  return text;
}
