import { afterEach, describe, expect, it, vi } from "vitest";
import { documents } from "../src/content/documents";
import { notes } from "../src/content/notes";
import { buildMessages } from "../shared/prompt";
import { placeCard } from "../shared/place";
import { firstSentence, pickNote } from "../shared/sample";
import {
  deltaFromSseLine,
  explainPayload,
  maxCompletionTokens,
  messageForStatus,
  prepareRequest,
  streamExplain,
} from "../shared/explain";
import { glossChoice, timeoutForEffort } from "../shared/models";
import { SELECTION_SETTLE_MS, buildContext, pageLabel, shouldExplain, windowAround } from "../shared/trigger";
import type { ExplainRequest } from "../shared/types";

const highlight: ExplainRequest = {
  text: "oxidative phosphorylation",
  context: "Inside that remnant, food is finished off by oxidative phosphorylation.",
  title: "The Oxygen Bargain",
  url: "https://example.com/read?token=secret",
  depth: "standard",
  mode: "explain",
};

function sseResponse(chunks: string[]): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
      controller.close();
    },
  });
  return new Response(stream, {
    status: 200,
    headers: { "content-type": "text/event-stream" },
  });
}

describe("shouldExplain", () => {
  it("accepts a term and rejects scraps", () => {
    expect(shouldExplain("ATP")).toBe(true);
    expect(shouldExplain("the mitochondrion")).toBe(true);
    expect(shouldExplain("  a ")).toBe(false);
    expect(shouldExplain("??")).toBe(false);
    expect(shouldExplain("ab")).toBe(false);
    expect(shouldExplain("a".repeat(8001))).toBe(false);
  });
});

describe("placeCard", () => {
  it("sits below the selection when there is room", () => {
    const placed = placeCard(
      { top: 100, bottom: 120, left: 200, width: 80 },
      { width: 340, height: 200 },
      { width: 1000, height: 800 },
    );
    expect(placed.sheet).toBe(false);
    expect(placed.top).toBe(130);
    expect(placed.left).toBe(70);
  });

  it("flips above when the note would leave the screen", () => {
    const placed = placeCard(
      { top: 500, bottom: 540, left: 100, width: 40 },
      { width: 340, height: 200 },
      { width: 1000, height: 600 },
    );
    expect(placed.top).toBe(290);
    expect(placed.left).toBe(12);
  });

  it("uses a bottom sheet on a narrow viewport", () => {
    const placed = placeCard(
      { top: 100, bottom: 120, left: 20, width: 40 },
      { width: 340, height: 200 },
      { width: 500, height: 800 },
    );
    expect(placed.sheet).toBe(true);
  });
});

describe("pickNote", () => {
  it("defines a short term instead of summarizing the paragraph", () => {
    const picked = pickNote("oxidative phosphorylation", "oxygen-5", notes.oxygen);
    expect(picked?.kind).toBe("term");
    expect(picked?.note.toLowerCase()).toContain("proton");
  });

  it("uses the paragraph note for a long highlight", () => {
    const paragraph = documents[0].paragraphs.find((item) => item.id === "oxygen-5");
    const picked = pickNote(paragraph?.text ?? "", "oxygen-5", notes.oxygen);
    expect(picked?.kind).toBe("passage");
    expect(picked?.note).toContain("ATP synthase");
  });

  it("keeps the first sentence free of a decimal split", () => {
    expect(firstSentence("Section 7.1 is the license. The rest is detail.")).toBe(
      "Section 7.1 is the license.",
    );
  });
});

describe("prompt", () => {
  it("sends the highlight and drops the query string", () => {
    const request = prepareRequest({
      text: "oxidative phosphorylation",
      context: "Inside that remnant, food is finished off by oxidative phosphorylation.",
      title: "The Oxygen Bargain",
      url: "https://example.com/read?token=secret",
      depth: "standard",
      mode: "explain",
    });
    expect(request.url).toBe("example.com/read");
    const messages = buildMessages(request);
    expect(messages[0].content).toContain("Plain prose");
    expect(messages[0].content).toContain("standard: two or three sentences");
    expect(messages[0].content).toContain("brief: one or two sentences");
    expect(messages[1].content).toContain("oxidative phosphorylation");
    expect(messages[1].content).not.toContain("secret");
  });

  it("asks for a simpler rewrite when a note already exists", () => {
    const messages = buildMessages({
      text: "ATP",
      context: "The result is ATP.",
      title: "The Oxygen Bargain",
      url: "",
      depth: "brief",
      mode: "simpler",
      prior: "ATP is the molecule cells spend.",
    });
    expect(messages.at(-1)?.content).toContain("two spoken sentences");
    expect(messages.some((message) => message.role === "assistant")).toBe(true);
  });

  it("refuses a highlight that is only punctuation", () => {
    expect(() =>
      prepareRequest({
        text: "??",
        context: "",
        title: "",
        url: "",
        depth: "standard",
        mode: "explain",
      }),
    ).toThrow(/more text/);
  });
});

describe("stream parsing", () => {
  it("reads a content delta and ignores reasoning and the done marker", () => {
    expect(deltaFromSseLine('data: {"choices":[{"delta":{"content":"Hi"}}]}')).toBe("Hi");
    expect(deltaFromSseLine('data: {"choices":[{"delta":{"reasoning_content":"thinking"}}]}')).toBe("");
    expect(
      deltaFromSseLine('data: {"choices":[{"delta":{"reasoning_content":"thinking","content":"Hi"}}]}'),
    ).toBe("Hi");
    expect(deltaFromSseLine("data: [DONE]")).toBe("");
    expect(messageForStatus(401)).toMatch(/refused/);
    expect(messageForStatus(400, "bad key xai-secret")).toMatch(/refused the request/);
  });

  it("keeps context near the highlight", () => {
    const long = `${"before ".repeat(80)}TARGET ${"after ".repeat(80)}`;
    const windowed = windowAround(long, "TARGET", 20);
    expect(windowed).toContain("TARGET");
    expect(windowed.length).toBeLessThan(long.length);
    expect(buildContext({ before: "Earlier.", current: "The term is ATP.", after: "Later." }, "ATP")).toContain(
      "ATP",
    );
    expect(pageLabel("https://news.example/story?id=1")).toBe("news.example/story");
  });
});

describe("explain payload", () => {
  it("turns reasoning off and gives brief notes a smaller budget", () => {
    const standard = explainPayload(prepareRequest(highlight));
    const brief = explainPayload(prepareRequest({ ...highlight, depth: "brief" }));
    const deeper = explainPayload(
      prepareRequest({ ...highlight, mode: "deeper", prior: "It finishes the food." }),
    );
    expect(standard.model).toBe("grok-4.3");
    expect(standard.reasoning_effort).toBe("none");
    expect(standard.stream).toBe(true);
    expect(brief.max_completion_tokens).toBeLessThan(standard.max_completion_tokens);
    expect(standard.max_completion_tokens).toBeLessThan(deeper.max_completion_tokens);
    expect(deeper.max_completion_tokens).toBeLessThan(400);
    expect(maxCompletionTokens({ depth: "standard", mode: "simpler" })).toBeLessThanOrEqual(
      maxCompletionTokens({ depth: "brief", mode: "explain" }),
    );
    expect(standard.messages[1].content).toContain("Length: standard");
    expect(brief.messages[1].content).toContain("Length: brief");
  });

  it("uses the chosen model and snaps an illegal reasoning level", () => {
    expect(glossChoice("grok-4.7", "none")).toEqual({ model: "grok-4.7", reasoning_effort: "low" });
    expect(glossChoice("grok-4.3", "high")).toEqual({ model: "grok-4.3", reasoning_effort: "high" });
    expect(glossChoice("nope", "high")).toEqual({ model: "grok-4.3", reasoning_effort: "high" });
    expect(glossChoice("grok-4.5", "xhigh")).toEqual({ model: "grok-4.5", reasoning_effort: "low" });
    const deeper = explainPayload(prepareRequest(highlight), { model: "grok-4.6", reasoning: "xhigh" });
    expect(deeper.model).toBe("grok-4.6");
    expect(deeper.reasoning_effort).toBe("xhigh");
    expect(timeoutForEffort("none")).toBeLessThan(timeoutForEffort("medium"));
    expect(timeoutForEffort("medium")).toBeLessThan(timeoutForEffort("xhigh"));
  });

  it("keeps follow-ups on the same fast request", () => {
    const ask = explainPayload(
      prepareRequest({
        ...highlight,
        mode: "ask",
        followup: "Why does it need oxygen?",
        prior: "It finishes the food.",
      }),
    );
    expect(ask.model).toBe("grok-4.3");
    expect(ask.reasoning_effort).toBe("none");
    expect(ask.max_completion_tokens).toBe(maxCompletionTokens({ depth: "standard", mode: "ask" }));
    expect(ask.messages.at(-1)?.content).toContain("Why does it need oxygen?");
  });

  it("settles a finished selection without the old pause", () => {
    expect(SELECTION_SETTLE_MS).toBeGreaterThanOrEqual(50);
    expect(SELECTION_SETTLE_MS).toBeLessThan(200);
  });
});

describe("streamExplain", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows answer tokens as they arrive and skips reasoning", async () => {
    let sent: { model?: string; reasoning_effort?: string; stream?: boolean; max_completion_tokens?: number } | undefined;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init: RequestInit) => {
        sent = JSON.parse(String(init?.body));
        return sseResponse([
          'data: {"choices":[{"delta":{"reasoning_content":"ponder the term"}}]}\n\n',
          'data: {"choices":[{"delta":{"content":"Cells "}}]}\n\n',
          'data: {"choices":[{"delta":{"content":"spend it."}}]}',
        ]);
      }),
    );
    const seen: string[] = [];
    const text = await streamExplain({
      apiKey: "test-key",
      request: { ...highlight, depth: "brief" },
      onText: (full) => seen.push(full),
    });
    expect(sent?.model).toBe("grok-4.3");
    expect(sent?.reasoning_effort).toBe("none");
    expect(sent?.stream).toBe(true);
    expect(sent?.max_completion_tokens).toBe(maxCompletionTokens({ depth: "brief", mode: "explain" }));
    expect(seen).toEqual(["Cells ", "Cells spend it."]);
    expect(text).toBe("Cells spend it.");
    expect(text).not.toContain("ponder");
  });

  it("sends a legal effort when the saved model rejects reasoning off", async () => {
    let sent: { model?: string; reasoning_effort?: string } | undefined;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init: RequestInit) => {
        sent = JSON.parse(String(init?.body));
        return sseResponse(['data: {"choices":[{"delta":{"content":"Noted."}}]}']);
      }),
    );
    await streamExplain({
      apiKey: "test-key",
      model: "grok-4.7",
      reasoningEffort: "none",
      request: highlight,
      onText: () => {},
    });
    expect(sent).toMatchObject({ model: "grok-4.7", reasoning_effort: "low" });
  });

  it("does not treat a reasoning-only stream as a note", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        sseResponse([
          'data: {"choices":[{"delta":{"reasoning_content":"still thinking"}}]}\n\n',
          "data: [DONE]\n\n",
        ]),
      ),
    );
    await expect(
      streamExplain({
        apiKey: "test-key",
        request: highlight,
        onText: () => {},
      }),
    ).rejects.toThrow(/empty note/);
  });

  it("reads a non-stream answer and ignores reasoning text", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            choices: [{ message: { reasoning_content: "hidden", content: "Shown." } }],
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        ),
      ),
    );
    const seen: string[] = [];
    const text = await streamExplain({
      apiKey: "test-key",
      request: highlight,
      onText: (full) => seen.push(full),
    });
    expect(seen).toEqual(["Shown."]);
    expect(text).toBe("Shown.");
  });

  it("surfaces a refused key", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(JSON.stringify({ error: { message: "bad" } }), {
          status: 401,
          headers: { "content-type": "application/json" },
        }),
      ),
    );
    await expect(
      streamExplain({
        apiKey: "test-key",
        request: highlight,
        onText: () => {},
      }),
    ).rejects.toThrow(/refused/);
  });
});
