import { describe, expect, it } from "vitest";
import { documents } from "../src/content/documents";
import { notes } from "../src/content/notes";
import { buildMessages } from "../shared/prompt";
import { placeCard } from "../shared/place";
import { firstSentence, pickNote } from "../shared/sample";
import { deltaFromSseLine, messageForStatus, prepareRequest } from "../shared/explain";
import { buildContext, pageLabel, shouldExplain, windowAround } from "../shared/trigger";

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
  it("reads a content delta and ignores the done marker", () => {
    expect(deltaFromSseLine('data: {"choices":[{"delta":{"content":"Hi"}}]}')).toBe("Hi");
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
