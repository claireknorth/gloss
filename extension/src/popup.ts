import type { Depth } from "../../shared/types";
import { browser } from "./browser";

const autoBox = document.querySelector<HTMLInputElement>("#auto")!;
const keyInput = document.querySelector<HTMLInputElement>("#key")!;
const keyState = document.querySelector<HTMLElement>("#key-state")!;
const status = document.querySelector<HTMLElement>("#status")!;
const brief = document.querySelector<HTMLButtonElement>("#brief")!;
const standard = document.querySelector<HTMLButtonElement>("#standard")!;
const save = document.querySelector<HTMLButtonElement>("#save")!;
const clear = document.querySelector<HTMLButtonElement>("#clear")!;

let depth: Depth = "standard";
let savedKey = "";

function paintDepth() {
  brief.classList.toggle("on", depth === "brief");
  standard.classList.toggle("on", depth === "standard");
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

save.addEventListener("click", () => {
  const typed = keyInput.value.trim();
  const apiKey = typed || savedKey;
  void browser()
    .storage.local.set({ apiKey, auto: autoBox.checked, depth })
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

void browser()
  .storage.local.get(["apiKey", "auto", "depth"])
  .then((items) => {
    savedKey = typeof items.apiKey === "string" ? items.apiKey : "";
    autoBox.checked = items.auto !== false;
    depth = items.depth === "brief" ? "brief" : "standard";
    paintDepth();
    paintKey();
  })
  .catch(() => {
    status.textContent = "Couldn't read saved settings.";
  });
