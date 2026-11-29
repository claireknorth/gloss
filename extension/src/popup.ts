import { GLOSS_MODELS, REASONING_LABELS, glossChoice } from "../../shared/models";
import type { Depth } from "../../shared/types";
import { browser } from "./browser";

const autoBox = document.querySelector<HTMLInputElement>("#auto")!;
const keyInput = document.querySelector<HTMLInputElement>("#key")!;
const keyState = document.querySelector<HTMLElement>("#key-state")!;
const status = document.querySelector<HTMLElement>("#status")!;
const brief = document.querySelector<HTMLButtonElement>("#brief")!;
const standard = document.querySelector<HTMLButtonElement>("#standard")!;
const modelSelect = document.querySelector<HTMLSelectElement>("#model")!;
const reasoningSelect = document.querySelector<HTMLSelectElement>("#reasoning")!;
const save = document.querySelector<HTMLButtonElement>("#save")!;
const clear = document.querySelector<HTMLButtonElement>("#clear")!;

let depth: Depth = "standard";
let savedKey = "";

function paintDepth() {
  brief.classList.toggle("on", depth === "brief");
  standard.classList.toggle("on", depth === "standard");
}

function fillModels(modelId: string) {
  modelSelect.replaceChildren();
  for (const item of GLOSS_MODELS) {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.label;
    modelSelect.append(option);
  }
  modelSelect.value = glossChoice(modelId, "none").model;
}

function fillReasoning(modelId: string, reasoning: unknown) {
  const choice = glossChoice(modelId, reasoning);
  const model = GLOSS_MODELS.find((item) => item.id === choice.model) ?? GLOSS_MODELS[0];
  reasoningSelect.replaceChildren();
  for (const effort of model.efforts) {
    const option = document.createElement("option");
    option.value = effort;
    option.textContent = REASONING_LABELS[effort];
    reasoningSelect.append(option);
  }
  reasoningSelect.value = choice.reasoning_effort;
}

function paintKey() {
  keyState.textContent = savedKey
    ? "A key is saved in this extension. Paste a new one to replace it."
    : "No key saved yet. Highlights will ask you to add one.";
  clear.hidden = !savedKey;
}

brief.addEventListener("click", () => {
  depth = "brief";
  paintDepth();
});
standard.addEventListener("click", () => {
  depth = "standard";
  paintDepth();
});

modelSelect.addEventListener("change", () => {
  fillReasoning(modelSelect.value, reasoningSelect.value);
});

save.addEventListener("click", () => {
  const typed = keyInput.value.trim();
  const apiKey = typed || savedKey;
  const choice = glossChoice(modelSelect.value, reasoningSelect.value);
  void browser()
    .storage.local.set({
      apiKey,
      auto: autoBox.checked,
      depth,
      model: choice.model,
      reasoning: choice.reasoning_effort,
    })
    .then(() => {
      savedKey = apiKey;
      keyInput.value = "";
      paintKey();
      status.textContent = "Saved.";
    })
    .catch(() => {
      status.textContent = "Couldn't save.";
    });
});

clear.addEventListener("click", () => {
  void browser()
    .storage.local.remove(["apiKey"])
    .then(() => {
      savedKey = "";
      keyInput.value = "";
      paintKey();
      status.textContent = "Key removed.";
    })
    .catch(() => {
      status.textContent = "Couldn't remove the key.";
    });
});

fillModels("grok-4.3");
fillReasoning("grok-4.3", "none");

void browser()
  .storage.local.get(["apiKey", "auto", "depth", "model", "reasoning"])
  .then((items) => {
    savedKey = typeof items.apiKey === "string" ? items.apiKey : "";
    autoBox.checked = items.auto !== false;
    depth = items.depth === "brief" ? "brief" : "standard";
    const choice = glossChoice(items.model, items.reasoning);
    fillModels(choice.model);
    fillReasoning(choice.model, choice.reasoning_effort);
    paintDepth();
    paintKey();
  })
  .catch(() => {
    status.textContent = "Couldn't read saved settings.";
  });
