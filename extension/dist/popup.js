"use strict";
(() => {
  // shared/models.ts
  var GLOSS_MODELS = [
    { id: "grok-4.3", label: "Grok 4.3", efforts: ["none", "low", "medium", "high", "xhigh"] },
    { id: "grok-4.5", label: "Grok 4.5", efforts: ["low", "medium", "high"] },
    { id: "grok-4.6", label: "Grok 4.6", efforts: ["low", "medium", "high", "xhigh"] },
    { id: "grok-4.7", label: "Grok 4.7", efforts: ["low", "medium", "high", "xhigh"] }
  ];
  var REASONING_LABELS = {
    none: "Off",
    low: "Low",
    medium: "Medium",
    high: "High",
    xhigh: "Extra high"
  };
  function glossChoice(model, reasoning) {
    const known = GLOSS_MODELS.find((item) => item.id === model) ?? GLOSS_MODELS[0];
    const effort = known.efforts.find((item) => item === reasoning) ?? known.efforts[0];
    return { model: known.id, reasoning_effort: effort };
  }

  // extension/src/browser.ts
  function browser() {
    return globalThis.chrome;
  }

  // extension/src/popup.ts
  var autoBox = document.querySelector("#auto");
  var keyInput = document.querySelector("#key");
  var keyState = document.querySelector("#key-state");
  var status = document.querySelector("#status");
  var brief = document.querySelector("#brief");
  var standard = document.querySelector("#standard");
  var modelSelect = document.querySelector("#model");
  var reasoningSelect = document.querySelector("#reasoning");
  var save = document.querySelector("#save");
  var clear = document.querySelector("#clear");
  var depth = "standard";
  var savedKey = "";
  function paintDepth() {
    brief.classList.toggle("on", depth === "brief");
    standard.classList.toggle("on", depth === "standard");
  }
  function fillModels(modelId) {
    modelSelect.replaceChildren();
    for (const item of GLOSS_MODELS) {
      const option = document.createElement("option");
      option.value = item.id;
      option.textContent = item.label;
      modelSelect.append(option);
    }
    modelSelect.value = glossChoice(modelId, "none").model;
  }
  function fillReasoning(modelId, reasoning) {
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
    keyState.textContent = savedKey ? "A key is saved in this extension. Paste a new one to replace it." : "No key saved yet. Highlights will ask you to add one.";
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
    void browser().storage.local.set({
      apiKey,
      auto: autoBox.checked,
      depth,
      model: choice.model,
      reasoning: choice.reasoning_effort
    }).then(() => {
      savedKey = apiKey;
      keyInput.value = "";
      paintKey();
      status.textContent = "Saved.";
    }).catch(() => {
      status.textContent = "Couldn't save.";
    });
  });
  clear.addEventListener("click", () => {
    void browser().storage.local.remove(["apiKey"]).then(() => {
      savedKey = "";
      keyInput.value = "";
      paintKey();
      status.textContent = "Key removed.";
    }).catch(() => {
      status.textContent = "Couldn't remove the key.";
    });
  });
  fillModels("grok-4.3");
  fillReasoning("grok-4.3", "none");
  void browser().storage.local.get(["apiKey", "auto", "depth", "model", "reasoning"]).then((items) => {
    savedKey = typeof items.apiKey === "string" ? items.apiKey : "";
    autoBox.checked = items.auto !== false;
    depth = items.depth === "brief" ? "brief" : "standard";
    const choice = glossChoice(items.model, items.reasoning);
    fillModels(choice.model);
    fillReasoning(choice.model, choice.reasoning_effort);
    paintDepth();
    paintKey();
  }).catch(() => {
    status.textContent = "Couldn't read saved settings.";
  });
})();
