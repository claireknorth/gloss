import { ExplainError, streamExplain } from "../../shared/explain";
import type { Depth, ExplainRequest } from "../../shared/types";
import { browser } from "./browser";

async function stored(): Promise<{
  apiKey: string;
  depth: Depth;
  auto: boolean;
  model: unknown;
  reasoning: unknown;
}> {
  const items = await browser().storage.local.get(["apiKey", "auto", "depth", "model", "reasoning"]);
  return {
    apiKey: typeof items.apiKey === "string" ? items.apiKey.trim() : "",
    depth: items.depth === "brief" ? "brief" : "standard",
    auto: items.auto !== false,
    model: items.model,
    reasoning: items.reasoning,
  };
}

browser().runtime.onMessage.addListener((message, _sender, sendResponse) => {
  const type = message && typeof message === "object" ? (message as { type?: string }).type : "";
  if (type !== "gloss-status") return;
  void stored().then((settings) => {
    sendResponse({ hasKey: Boolean(settings.apiKey), auto: settings.auto, depth: settings.depth });
  });
  return true;
});

browser().runtime.onConnect.addListener((port) => {
  if (port.name !== "gloss") return;
  let controller: AbortController | null = null;
  port.onDisconnect.addListener(() => controller?.abort());
  port.onMessage.addListener((message) => {
    const payload = message as { type?: string; id?: number; request?: ExplainRequest };
    if (payload.type === "cancel") {
      controller?.abort();
      return;
    }
    if (payload.type !== "explain" || !payload.request || typeof payload.id !== "number") return;
    controller?.abort();
    controller = new AbortController();
    const signal = controller.signal;
    const id = payload.id;
    void stored()
      .then(async (settings) => {
        if (!settings.apiKey) {
          port.postMessage({
            type: "error",
            id,
            message: "Add your xAI API key from the Gloss toolbar button.",
          });
          return;
        }
        const text = await streamExplain({
          apiKey: settings.apiKey,
          model: settings.model,
          reasoningEffort: settings.reasoning,
          signal,
          request: { ...payload.request!, depth: settings.depth },
          onText: (full) => port.postMessage({ type: "chunk", id, text: full }),
        });
        port.postMessage({ type: "done", id, text });
      })
      .catch((error: unknown) => {
        if (signal.aborted) return;
        const message = error instanceof ExplainError ? error.message : "Couldn't reach Grok.";
        port.postMessage({ type: "error", id, message });
      });
  });
});
